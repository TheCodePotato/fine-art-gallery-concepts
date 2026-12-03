# Fine Art Gallery Concepts

Two bespoke, gallery-first web design concepts built for a contemporary painter — **zero frameworks, zero build step, uncropped artwork presentation**, an inline full-screen collector inquiry drawer, and a mobile-friendly 3-step studio uploader.

**[Live Interactive Showcase →](https://thecodepotato.github.io/fine-art-gallery-concepts/)**

| Preview | Direct Link |
| :--- | :--- |
| **Interactive Switcher (Desktop & Phone 375px)** | [thecodepotato.github.io/fine-art-gallery-concepts/](https://thecodepotato.github.io/fine-art-gallery-concepts/) |
| **01 · Architectural Bleed** | [Open Live Concept →](https://thecodepotato.github.io/fine-art-gallery-concepts/concepts/architectural-bleed/) |
| **02 · In-Situ Wall** | [Open Live Concept →](https://thecodepotato.github.io/fine-art-gallery-concepts/concepts/insitu-gallery/) |
| **3-Step Studio Uploader Demo** | [Open `/admin` Demo →](https://thecodepotato.github.io/fine-art-gallery-concepts/admin/) |

---

## 01 · Architectural Bleed

An immersive contemporary viewing room. The homepage opens with a cycling full-bleed showcase where each painting blends softly into an ambient wash of its own colors, paired with a translucent frosted-glass caption bar (`backdrop-filter: blur`). Clicking any painting opens it uncropped in full-screen.

<p align="center">
  <img src="docs/screenshots/architectural-bleed-home.jpg" alt="Architectural Bleed — Cycling full-bleed hero with frosted-glass caption overlay" width="100%" />
</p>

<p align="center">
  <img src="docs/screenshots/architectural-bleed-gallery.jpg" alt="Architectural Bleed — Gallery view with balanced asymmetric plates and frosted-glass overlays" width="100%" />
</p>

**Highlights:**
- **Zero-margin-box presentation**: Every canvas sits directly on the page without contrasting mat boxes or letterbox borders, preserving its exact natural aspect ratio (`object-fit: contain`).
- **Cycling ambient hero**: Smoothly crossfades matching blurred-pigment backdrops behind each work, pausing on hover/focus and respecting `prefers-reduced-motion`.
- **Monumental obsidian closing chamber**: Full-bleed dark editorial colophon with discreet studio route tucked out of public navigation.

---

## 02 · In-Situ Wall

Turns the entire viewport into one continuous sunlit Mediterranean limestone wall. Paintings hang directly on the wall inside a crisp flush dark museum float-frame with multi-layered directional daylight shadows and silkscreened wall placards beside each canvas.

<p align="center">
  <img src="docs/screenshots/insitu-wall-home.jpg" alt="In-Situ Wall — Sunlit Mediterranean limestone entrance wall with centered framed painting" width="100%" />
</p>

<p align="center">
  <img src="docs/screenshots/insitu-wall-gallery.jpg" alt="In-Situ Wall — Alternating direct-on-wall hangings with silkscreened museum labels" width="100%" />
</p>

**Highlights:**
- **Continuous plaster wall**: No box-in-box alcoves or card borders — the painting, flush `6px` float-frame, and cast shadow interact directly with the wall ground.
- **Editorial optical typography**: Pairs `Fraunces` optical display serif with `Plus Jakarta Sans` and a warm limestone floor-tone colophon footer.
- **Responsive gallery walk**: Alternating left/right hangs on desktop collapse cleanly into a centered single-column walk at `375px` mobile.

---

## Shared Features

### Quiet Collector Inquiries (Inline Lightbox Drawer)
Gallery walls stay 100% pure — no prices, badges, or store clutter. Tapping any painting opens an accessible, keyboard-navigable full-screen lightbox (`ArrowLeft` / `ArrowRight` / `Escape` / focus trap) with a calm slide-over **Collector Inquiry** drawer pre-filled with the painting's thumbnail, title, medium, and dimensions.

<p align="center">
  <img src="docs/screenshots/lightbox-inquiry.jpg" alt="Full-screen painting lightbox with inline collector inquiry drawer open beside the artwork" width="100%" />
</p>

### 3-Step Studio Uploader (`/admin`)
Designed for a non-technical artist posting from a phone or laptop: `1. Pick a photo → 2. Add title → 3. Publish`. Uses client-side `<canvas>` resizing (`max 1400px` longest edge) to optimize large camera photos automatically and sync live across both concepts via a clean storage adapter (`shared/gallery-store.js`) ready to swap to Supabase Auth + Storage or Google Drive sync.

<p align="center">
  <img src="docs/screenshots/studio-uploader.jpg" alt="3-Step Private Studio Uploader for adding, reordering, and managing paintings" width="100%" />
</p>

---

## Architecture & Tech Stack

- **Pure HTML5, CSS3 & Vanilla ES6+** — zero npm dependencies, zero bundler, instant static deployment on GitHub Pages or Cloudflare Pages.
- **Shared Core (`shared/`)**:
  - `gallery-store.js` — JSON catalog loader, `localStorage` live demo persistence, client-side image compression, and reactive subscriber pattern.
  - `lightbox.js` — Accessible modal viewer with touch swipe, keyboard navigation, focus trapping, and inline collector inquiry drawer (in safe demo mode on this public repo).
  - `admin.js` — Shared drag-and-drop uploader, reorder/delete controls, and JSON backup export.
- **Balanced Dynamic Sizing**: Repeating asymmetric spans paired with a shared `max-height` envelope ensure future user-uploaded paintings of mixed aspect ratios (landscape, square, portrait) always harmonize automatically.

### Run Locally

```bash
git clone https://github.com/TheCodePotato/fine-art-gallery-concepts.git
cd fine-art-gallery-concepts
python -m http.server 8080
```

Then open `http://localhost:8080/`.

---

## Credits & License

- **Web Design & Front-End Engineering**: [Nikita (@TheCodePotato)](https://github.com/TheCodePotato) — Code released under the [MIT License](LICENSE).
- **Artwork**: Featured oil & acrylic paintings are original works by contemporary artist **Sami Baaklini** (`samibaaklini.com`), showcased here as a web design case study. All artwork rights remain reserved by the artist.
