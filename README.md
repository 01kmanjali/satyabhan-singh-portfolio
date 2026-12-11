# Satyabhan Singh — Portfolio

A cinematic, fully animated portfolio for **Satyabhan Singh**, Vice President at **Orent Lighting and Poles**.
Black, purple and pink theme, built with Next.js, three.js (React Three Fiber) and GSAP ScrollTrigger.

![Hero](docs/screenshots/hero-000.jpg)

## The scroll-driven hero

As you scroll, the camera tells a five-scene story:

| Scene | What happens |
| --- | --- |
| 01 Portrait | The full portrait appears with a hologram scan reveal |
| 02 The Suit | The camera dives in on the coat, shirt and tie |
| 03 360° Turn | The camera orbits the portrait with rim lights, echo silhouettes and a particle storm |
| 04 The Face | Slow push in to the face |
| 05 The Leader | Pull back; current role and company appear |

| | |
| --- | --- |
| ![Suit](docs/screenshots/hero-030.jpg) | ![Turn](docs/screenshots/hero-050.jpg) |
| ![Face](docs/screenshots/hero-084.jpg) | ![Mobile](docs/screenshots/mobile.jpg) |

### About the "360°" view

Only one front-facing studio photo exists, so a true 360° turnaround (seeing his back or side) is not possible.
The effect is built like this instead:

1. The background was removed from the photo (`rembg`, ISNet model).
2. A soft depth map was generated from the silhouette, with extra depth at the face.
3. The cut-out is drawn on a 320×320 subdivided plane, and the depth map pushes its vertices forward,
   so the figure has real 3D relief.
4. The camera orbits about ±47° around that relief. Depth-based rim lighting, coloured echo layers and
   scanlines sell the turn without showing the flat edges.

For a real 360° view, shoot a turntable sequence (24 to 36 photos around him) or a short video orbit; it
can be swapped into the same scroll scene.

To use a new photo, run `python scripts/prepare_portrait.py photo.png` (see the script for setup).

## Sections

- **About**: intro with scroll-lit text, skills, stats
- **Experience**: animated timeline of all six roles (2013 to present)
- **Products**: interactive 3D heritage decorative pole plus product categories
- **Contact**: phone, company website, marquee

![Experience](docs/screenshots/experience.jpg)
![Products](docs/screenshots/products.jpg)

## Editing content

All text lives in [`content/profile.ts`](content/profile.ts).
Anything in **[square brackets]** is a placeholder and shows on the page with a pink dashed outline.
Replace these with real, verified details (achievements, email, LinkedIn, project counts) before sharing the site.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

Requires Node.js 20 or later.

## Deploy on Vercel

1. Go to <https://vercel.com/new> and sign in with GitHub.
2. Import this repository. Vercel detects Next.js automatically; keep the defaults.
3. Click **Deploy**. Every push to `main` redeploys.
4. Optional: add a custom domain under Project → Settings → Domains.

## Tech

Next.js 16 (App Router) · React 19 · three.js · @react-three/fiber · @react-three/drei ·
@react-three/postprocessing (bloom, chromatic aberration) · GSAP ScrollTrigger · Lenis smooth scrolling.
