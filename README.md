# River Journey — Canoe Prototype
**Educational platform prototype for dyslexic learners, age 8–13**

---

## Files Delivered

| File | Purpose |
|---|---|
| `index.html` | Main prototype (requires image files — see below) |
| `style.css` | All styles — parallax, overlays, canoe, typography |
| `script.js` | Animation engine — parallax, stops, easing |
| `demo.html` | **Self-contained demo — works without any images** |

---

## Quickest Way to See It Working

**Just open `demo.html` in your browser.**

No images, no server, no setup required. It uses procedurally drawn gradient layers and an SVG canoe illustration. The full animation, 3 stop overlays, and progress dots all work exactly as specified.

---

## Using Real Images (for `index.html`)

Place these image files in the **same folder** as `index.html`:

| Filename | Content | Suggested size |
|---|---|---|
| `bg1.jpg` | Sky + distant mountains (painterly) | 2560 × 720 px |
| `mid1.jpg` | Mid-ground trees / riverbanks (transparent-bottom ideal) | 2560 × 600 px |
| `river.jpg` | Water surface / foreground river | 2560 × 560 px |
| `canoe.png` | Canoe bow from first-person view (PNG with transparency) | 800 × 400 px |

**Image tips for the target aesthetic:**
- Use watercolour or painterly photographs / illustrations
- Keep colours soft: muted greens, teal blues, warm wood tones
- `canoe.png` should have a transparent background so only the canoe shape is visible
- All images tile/loop horizontally — make sure left and right edges can connect smoothly

---

## How the Animation Works

```
Virtual distance:  0 ──────────── 700 ──────── 1600 ──────── 2700 ──── 3000
                   │               │             │              │         │
                 Start          Stop 1         Stop 2         Stop 3    End
```

1. Journey begins with a gentle **ease-in** (1.2 s)
2. Three parallax layers scroll at different speeds:
   - Background (sky) → 18 px/s
   - Mid-ground (trees) → 38 px/s
   - Foreground (river) → 80 px/s
3. At each stop threshold the canoe **eases to a halt**, the overlay fades in
4. Clicking the button **eases back to full speed**
5. Stop 3's button links to an external URL (edit in HTML)

---

## Customisation

### Change stop text
Edit the `<div class="stop-card">` blocks inside each `.stop-overlay` in `index.html` / `demo.html`.

### Change stop positions
In `script.js` (or the inline script in `demo.html`):
```js
stops: [700, 1600, 2700],  // virtual distance units (0–3000)
```

### Change speeds
```js
speed: { bg: 18, mid: 38, river: 80 },  // pixels per second
```

### Change the external link (Stop 3)
Find `href="https://example.com/lesson-complete"` in the Stop 3 overlay and replace.

### Easing duration
```js
easeDuration: 1200,  // milliseconds for slow-down / speed-up
```

---

## Accessibility Features

- **Atkinson Hyperlegible** font throughout (designed for low-vision readers)
- No flashing, strobing, or sudden movements
- `prefers-reduced-motion` media query disables all CSS animations for users who need it
- Stop overlays use `role="dialog"` and `aria-labelledby` for screen readers
- Progress dots have `aria-label` attributes
- Keyboard-navigable buttons with visible focus rings
- High contrast text on semi-transparent dark cards (WCAG AA compliant)

---

## Browser Support

Tested in: Chrome 120+, Firefox 121+, Safari 17+, Edge 120+
Optimised for: Desktop at 1280 px width or above
