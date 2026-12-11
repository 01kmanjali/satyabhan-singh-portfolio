"""Regenerate the hero assets from a new studio photo.

    pip install "rembg[cpu]" pillow numpy
    python scripts/prepare_portrait.py path/to/photo.png

Writes public/images/satyabhan-cutout.png (background removed) and
public/images/satyabhan-depth.png (a soft depth map used for 3D relief).
FACE_X / FACE_Y are the face centre in pixels on a 640x640 image; adjust
them for a different photo.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session

FACE_X, FACE_Y = 340, 190

src = Image.open(sys.argv[1]).convert("RGB").resize((640, 640))
cut = remove(src, session=new_session("isnet-general-use"))
cut.save("public/images/satyabhan-cutout.png")

a = np.array(cut)[:, :, 3].astype(np.float32) / 255
d = a.copy()
for r in (40, 20, 8):  # inflate the silhouette into a rounded relief
    blur = Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    d = 0.5 * d + 0.5 * np.array(blur).astype(np.float32) / 255
d *= a
yy, xx = np.mgrid[0:640, 0:640]
face = np.exp(-(((xx - FACE_X) / 70) ** 2 + ((yy - FACE_Y) / 95) ** 2))
d = np.clip(0.75 * d + 0.35 * face * a, 0, 1)
Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)).save("public/images/satyabhan-depth.png")
print("done")
