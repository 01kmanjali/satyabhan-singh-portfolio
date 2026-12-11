# Satyabhan Singh — Cinematic Executive Portfolio

A personal portfolio for **Satyabhan Singh, Vice President at Orent Lighting and Poles**. It opens with a scroll-driven 3D hero and then tells his career story: about, experience, professional journey, expertise, the lighting categories he works around, and contact.

![Hero, night lighting scene](docs/screenshots/05-hero-night-lighting.jpg)

## The hero: five scroll scenes

The hero section is pinned. Scroll progress drives one WebGL scene (three.js through React Three Fiber) with a GSAP ScrollTrigger timeline on top.

| Scene | What happens |
| --- | --- |
| 1. Portrait | Full portrait with a rim light and particles. Name, "VICE PRESIDENT" and an animated scroll cue. |
| 2. Suit | The camera moves in on the suit, with layered depth. |
| 3. Depth | Depth-map displacement separates him from the background, and the camera makes a small orbit. |
| 4. Face | Close-up on the face, a purple light sweep, then name and designation. |
| 5. Night lighting | He dissolves into a night street of decorative poles and uplit building facades. "Building Relationships. Creating Opportunities. Leading Growth." with an "Explore My Journey" button. |

**About the portrait.** The original photo is the only source of truth. `scripts/prepare_portrait.py` cuts it out and estimates a depth map. The page then displaces a plane with that depth map, so the camera can move around him a little. It is not a 360° model: one photograph can't honestly make one, and his face and features are never generated or changed.

| Portrait | Suit | Depth | Face |
| --- | --- | --- | --- |
| ![](docs/screenshots/01-hero-portrait.jpg) | ![](docs/screenshots/02-hero-suit.jpg) | ![](docs/screenshots/03-hero-depth.jpg) | ![](docs/screenshots/04-hero-face.jpg) |

## Sections

- **Navigation:** Home, About, Experience, Expertise, Industry, Contact and a "Let's Connect" button. It turns into a compact glass bar on scroll and opens a full-screen menu on small screens.
- **About:** "Experience That Builds Relationships." with focus areas and a portrait reveal.
- **Experience:** all six roles, most recent first. A vertical timeline fills as you scroll, the current role is highlighted, and the cards respond to hover. On mobile they become stacked cards.
- **Professional Journey:** "From Business Development to Leadership." A pinned horizontal scroll from Business Development Manager (2013) to Vice President. On small screens it is a vertical list.
- **Expertise:** seven areas, shown as tilt cards.
- **Industry Expertise:** an interactive gallery of nine lighting categories with image transitions. The images are illustrative 3D renders made for this site. They show categories, not products made by him.
- **Contact:** "Let's Build Something Meaningful." with name, designation, a click-to-call phone number and the company website.

| About | Journey | Industry |
| --- | --- | --- |
| ![](docs/screenshots/06-about.jpg) | ![](docs/screenshots/07-journey.jpg) | ![](docs/screenshots/08-industry.jpg) |

## Content rules

All text lives in [`content/profile.ts`](content/profile.ts). Only supplied facts are stated: name, roles, companies, dates, phone and website. The site shows no invented achievements, metrics, clients or company logos.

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
| Desktop (1024px and up) | The full scene, foreground bokeh and portrait echoes. |
| Tablet | Fewer particles, no echoes, and captions move to the bottom. |
| Mobile | Lower pixel ratio, fewer poles and particles, a shorter scroll and a simpler zoom. |

On every device:

- `prefers-reduced-motion` replaces the 3D hero with a static layout and turns off pinning and smooth scrolling.
- The 3D scene is imported dynamically with `ssr: false`.
- The render loop stops when the hero is off-screen.
- Geometries and materials are disposed when the scene unmounts.
- Animation state is shared through a plain object, so the frame loop never causes React re-renders.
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
components/hero/     Hero (scroll timeline, captions) and HeroScene (WebGL)
components/sections/ About, Experience, Journey, Expertise, Industry, Contact
components/layout/   Nav, Footer, Logo, Preloader, SmoothScroll, Cursor
components/ui/       Reveal, TiltCard, ScrollCue
content/profile.ts   all editable content
lib/                 shared hero state, media hooks, nav links, 3D pole model
public/images/       portrait, depth map, industry renders
```
