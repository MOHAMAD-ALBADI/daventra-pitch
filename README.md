# DAVENTRA — Pitch Presentation

A ten-slide, bilingual (English / العربية) interactive presentation. NBO FinTech Hackathon 2026, Oman.

**Live:** https://mohamad-albadi.github.io/daventra-pitch/ · Arabic: `?lang=ar` · one slide: `#7`

| Key | Action |
|---|---|
| `→` `Space` `PageDown` | Next |
| `←` `PageUp` | Back |
| `L` | English / Arabic |
| `G` | Slide index |
| `E` | Expanded view on slides 7 and 8 |
| `D` | Open the live product |
| `V` | Play or pause the recording |
| `F` / `M` / `B` | Fullscreen / reduce motion / blank screen |

## Build

```
npm ci
npm run test:data   # checks every financial figure
npm run build       # writes dist/index.html, a single file that works offline
```

Pushing to `main` rebuilds and publishes to GitHub Pages.

Figures marked as proposed or projected are assumptions, not results or signed contracts.
