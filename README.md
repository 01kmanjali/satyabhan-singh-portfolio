# Orent Lighting and Poles — Satyabhan Singh

A cinematic, fully animated corporate site for **Orent Lighting and Poles**, led by **Satyabhan Singh** (Vice President).
Dark luxury editorial design in `#08060D`, `#190D2B`, `#7435B8`, `#F05BCB`, `#F6B8E5` and white.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · three.js · React Three Fiber · Drei · postprocessing ·
GSAP + ScrollTrigger · Framer Motion · Lenis · Lottie.

![Hero](docs/screenshots/hero-000.jpg)

| | |
| --- | --- |
| ![Suit](docs/screenshots/hero-030.jpg) | ![Perspective](docs/screenshots/hero-050.jpg) |
| ![Face](docs/screenshots/hero-074.jpg) | ![Light](docs/screenshots/hero-100.jpg) |

## The 5-scene hero

| Scene | What happens |
| --- | --- |
| 1 Portrait | Full portrait with a hologram reveal, purple/pink rim light, floating particles, name and designation |
| 2 The suit | Camera glides in to the coat, shirt and tie |
| 3 Perspective | Subtle perspective rotation with foreground, subject and background depth layers |
| 4 The person | Push in to the face; name and a short introduction |
| 5 The light | The portrait dissolves into light and the camera lands on a boulevard of decorative poles that switch on one by one; brand and CTAs appear |

### Honest note on "3D"
There is one front-facing photo, so a true 360° view is impossible. The background was removed, a depth map gives the
cut-out real relief on a dense mesh, and the camera moves around that relief (depth-map parallax). The rotation is kept
subtle so the illusion holds. A turntable photo set (24–36 angles) or a 3D scan can replace it later.

To use a new photo: `python scripts/prepare_portrait.py photo.png`.

## Sections
- **Navbar**: transparent, turns to glass on scroll, hides on scroll down, active-section dot, accessible mobile menu.
- **About**: profile, company introduction, vision, highlights (all derived from the supplied career history), 6-role timeline.
- **Products**: decorative poles, street lighting, garden, architectural, customized; 3D tilt cards and an "Explore product" dialog.
- **Projects & applications**: pinned horizontal gallery with image masks, plus a before/after (unlit vs lit) slider.
- **Manufacturing & quality**: material, finish, durability, customization (guidance only, no invented capabilities or stats).
- **Contact**: validated enquiry form that opens a pre-filled WhatsApp message, phone, WhatsApp CTA, website.

## Content rules
All copy is in [`content/site.ts`](content/site.ts). No certifications, clients, projects, locations or statistics are invented.
**Product and application images are illustrative 3D renders** made for this site (labelled on the page); replace them with real
photography when available. `email`, `address` and `socials` are empty, so they are hidden; fill them in to show them.

## Accessibility & performance
Skip link, keyboard-operable menu, dialog and slider, visible focus, labelled form errors. `prefers-reduced-motion` gets a static
hero and no smooth scroll. Mobile gets a lighter hero (fewer particles, no echo layers, lower DPR, shorter scroll). 3D is lazy-loaded
with `next/dynamic` and the WebGL loop pauses when the hero is off screen. Images use `next/image`.

## Run
```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Deploy on Vercel
1. Go to <https://vercel.com/new> and import this repository.
2. Keep the detected Next.js defaults and click **Deploy**.
3. Optional: add the company domain under Project → Settings → Domains.
