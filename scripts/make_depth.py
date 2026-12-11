"""Estimate a depth map for the portrait with Depth Anything V2 (small, ONNX).

The model only *reads* the photo; no pixel of the portrait is changed.
Output: public/images/portrait/depth.png (8-bit, white = near), aligned 1:1 with the original.

  pip install onnxruntime pillow numpy scipy
  python scripts/make_depth.py path/to/depth_anything_v2_vits.onnx
"""
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = "public/images/"
model = sys.argv[1]
img = Image.open(ROOT + "satyabhan-original.png").convert("RGB")
alpha = np.asarray(Image.open(ROOT + "satyabhan-cutout.png").split()[-1]).astype(np.float32) / 255
W, H = img.size
sess = ort.InferenceSession(model)
name = sess.get_inputs()[0].name

def run(im):
    x = np.asarray(im.resize((518, 518), Image.BICUBIC)).astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    d = sess.run(None, {name: x})[0][0]
    return np.asarray(Image.fromarray(d).resize((W, H), Image.BICUBIC))

d = (run(img) + run(img.transpose(Image.FLIP_LEFT_RIGHT))[:, ::-1]) / 2  # flip-averaged, higher = nearer
m = alpha > 0.5
lo, hi = np.percentile(d[m], 1), np.percentile(d[m], 99.5)
d = np.clip((d - lo) / (hi - lo), 0, 1)
# outside the subject: extend the edge depth outward so the mesh never tears at the silhouette
idx = ndimage.distance_transform_edt(~m, return_distances=False, return_indices=True)
d = d[tuple(idx)]
d = ndimage.gaussian_filter(d, 1.2)
Image.fromarray((d * 255).astype(np.uint8)).save(ROOT + "portrait/depth.png")
print("saved", d.shape, d.min(), d.max())
