# Satyabhan Singh — Cinematic Executive Portfolio

A personal portfolio for **Satyabhan Singh, Vice President at Orent Lighting and Poles**. It opens with a scroll-driven 3D hero and then tells his career story: about, experience, professional journey, expertise, the lighting categories he works around, and contact.

![Hero, night lighting scene](docs/screenshots/05-hero-night-lighting.jpg)

## The hero: `CinematicPortraitHero`

[`components/hero/cinematic/`](components/hero/cinematic) holds a full-screen hero, pinned and scrubbed by GSAP ScrollTrigger and managed with `@gsap/react` (`useGSAP`). A single timeline tweens a plain state object ([`state.ts`](components/hero/cinematic/state.ts)), and the React Three Fiber frame loop reads that object. So scrolling never re-renders React, and everything plays back in reverse when you scroll up.

| Scroll | What happens |
| --- | --- |
| 0–20% | The full portrait, with a rim light, particles, the name and "VICE PRESIDENT". |
| 20–40% | The camera moves in to the suit. |
| 40–60% | Depth parallax: the camera orbits about 15° around the depth-displaced relief, and the foreground and background layers defocus. |
| 60–80% | A face close-up with a purple key light and a light sweep. |
| 80–100% | The portrait dissolves into a night architectural lighting scene. Decorative poles light up and uplights wash the building facades. |

**Layers ([`PortraitStage.tsx`](components/hero/cinematic/PortraitStage.tsx)), back to front:**

1. **Background:** a studio backdrop shader, plus far bokeh.
2. **Subject:** the background-removed portrait on a 320×320 segment plane. A custom GLSL vertex shader displaces it with a depth map. Normals come from the depth gradient, so the light and rim follow the real relief of his face, lapels and arms.
3. **Foreground:** near bokeh, dust and light shafts.
4. **Environment:** the night street with poles and lit facades ([`Architecture.tsx`](components/hero/cinematic/Architecture.tsx)).

**Assets.** The original photo is used unchanged. `scripts/prepare_portrait.py` makes the cutout. `scripts/make_depth.py` estimates the depth map with Depth Anything V2 (small, ONNX). The model only reads the photo.

There is one photograph, so this is depth-based parallax, not a 360° model. A higher-resolution original would sharpen the face close-up, and photos from several angles would allow genuine rotation.

**Devices.** On phones and portrait tablets, the captions become cards at the bottom and he is framed above them. Phones also use a lighter mesh and fewer particles. With reduced motion, or without WebGL, a static hero is shown instead.

| Portrait | Suit | Depth | Face |
| --- | --- | --- | --- |
| ![](docs/screenshots/01-hero-portrait.jpg) | ![](docs/screenshots/02-hero-suit.jpg) | ![](docs/screenshots/03-hero-depth.jpg) | ![](docs/screenshots/04-hero-face.jpg) |

## Sections

- **Navigation:** Home, About, Experience, Expertise, Industry, Contact and a "Let's Connect" button. It turns into a compact glass bar on scroll and opens a full-screen menu on small screens.
- **About:** "Experience That Builds Relationships." with focus areas and a portrait reveal.
- **Experience:** all six roles, most recent first. A vertical timeline fills as you scroll, the current role is highlighted, and the cards respond to hover. On mobile they become stacked cards.
- **Professional Journey:** "From Business Development to Leadership." A pinned horizontal scroll from Business Development Manager (2013) to Vice President. On small screens it is a vertical list.
- **Expertise:** seven areas, shown as tilt cards.
- **Industry Expertise:** an interactive gallery of nine lighting categories with image transitions. The images are real photographs from Unsplash (free Unsplash License), credited in the gallery and listed below. They show categories, not products made by him.
- **Contact:** "Let's Build Something Meaningful." with name, designation, a click-to-call phone number and the company website.

| About | Journey | Industry |
| --- | --- | --- |
| ![](docs/screenshots/06-about.jpg) | ![](docs/screenshots/07-journey.jpg) | ![](docs/screenshots/08-industry.jpg) |

## Content rules

All text lives in [`content/profile.ts`](content/profile.ts). Only supplied facts are stated: name, roles, companies, dates, phone and website. The site shows no invented achievements, metrics or clients. Company logos are real: Orent's were supplied by the client, and the others come from each company's own website (`public/images/logos/`).

- **Email:** add it to `person.email` and it shows in Contact.
- **LinkedIn:** add the correct profile URL to `person.linkedin` and it shows in Contact.

## Stack

- Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4
- three.js, @react-three/fiber, drei and postprocessing (bloom, vignette)
- GSAP with ScrollTrigger for the scroll timelines, Lenis for smooth scrolling
- Framer Motion for UI transitions, and a small Lottie scroll cue

## Responsiveness and performance

The hero adjusts to the device:

| Device | Hero |
| --- | --- |
| Desktop and landscape tablet | The full scene, foreground bokeh, and a lens shift that keeps him beside the captions. |
| Portrait tablet | Captions become bottom cards, and he is framed above them. |
| Mobile | Lower pixel ratio, a lighter mesh, fewer poles and particles, and a shorter scroll. |

On every device:

- `prefers-reduced-motion` replaces the 3D hero with a static layout and turns off pinning and smooth scrolling.
- The 3D scene is imported dynamically with `ssr: false`.
- The render loop stops when the hero is off-screen.
- Geometries and materials are disposed when the scene unmounts.
- Animation state is shared through a plain object, so the frame loop never causes React re-renders.
- `useGSAP` reverts the timeline, its ScrollTrigger and the pin on unmount.
- Images use `next/image` with fixed aspect boxes, so there is no layout shift.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

To regenerate the portrait cutout and depth map from `public/images/satyabhan-original.png`, run:

```bash
pip install "rembg[cpu]" pillow numpy scipy
python scripts/prepare_portrait.py
```

## Structure

```
app/                 layout, page, global styles, icon
components/hero/cinematic/  CinematicPortraitHero, PortraitStage (WebGL), Architecture, state
components/sections/ About, Experience, Journey, Expertise, Industry, Contact
components/layout/   Nav, Footer, Logo, Preloader, SmoothScroll, Cursor
components/ui/       Reveal, TiltCard, ScrollCue
content/profile.ts   all editable content
lib/                 media hooks, nav links, 3D pole model
public/images/       portrait, depth map, industry photos, logos
```

## Image credits

Industry gallery photographs come from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license). They were cropped to 4:5 with a very light colour grade.

| Category | Photographer | Source |
| --- | --- | --- |
| Decorative Lighting Poles | Ravi K | [Unsplash](https://unsplash.com/photos/DaynHxHkf3k) |
| Octagonal Poles | Mukesh Naik | [Unsplash](https://unsplash.com/photos/PZK-dEVBF9g) |
| High Mast Poles | Everest Louis | [Unsplash](https://unsplash.com/photos/1MFFxKafcu0) |
| Garden Lighting | Stefan Hiienurm | [Unsplash](https://unsplash.com/photos/tfNRLxMuoW8) |
| Landscape Lighting | Manuel Tavarez Lora | [Unsplash](https://unsplash.com/photos/rF_cxyH5H-Y) |
| Post Top Luminaires | Oxa Roxa | [Unsplash](https://unsplash.com/photos/hv13s2lfCJ0) |
| Street Lighting | Mikhail Arefiev | [Unsplash](https://unsplash.com/photos/8QWuXfJhN8k) |
| Architectural Lighting | houquan zhu | [Unsplash](https://unsplash.com/photos/PcbNQ3_sJdE) |
| Outdoor LED Lighting | engin akyurt | [Unsplash](https://unsplash.com/photos/wN88lyVXtO0) |
