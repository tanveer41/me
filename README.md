# Tanveer Bhatt — Editorial Portfolio

A React + TypeScript + Vite portfolio designed in an Apple-inspired + cinematic editorial style.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

## Build

```bash
npm run build
npm run preview
```

## Notes

- The premium portrait is included locally in `src/assets/tanveer-portrait.webp`.
- Background audio is generated procedurally using the Web Audio API.
- Browsers may block autoplay audio until the visitor interacts. A sound toggle is included.
- No database or backend is required.

Final refinement: portrait only in hero; progressive scroll animations; contact always visible; separate active-section tracking.

## Motion update
Restored entrance, staggered scroll, gradient and hover animations. Reduced-motion preference respected. Contact content stays visible if the observer is unavailable.

## Mobile edition
The desktop layout remains unchanged. At 760px and below, the site uses compact profile tiles, a horizontal scroll-snap project rail with arrow controls, expandable skill groups, a floating quick navigation dock, and a compact portrait and contact section. Audio remains opt-in. Motion respects reduced-motion settings.
