# Once Upon a Rhyme — Nursery Book Studio

A dependency-free, embeddable HTML personalisation and print export frontend, intended for Coolify/Nginx hosting. **Artwork is never altered in-place.** Book scenes and names are combined in a separate canvas compositor.

## Current implementation

- All 26 individual book pages (13 spreads: cover, dedication/contents, 11 illustrated story spreads).
- 20 editable-name nursery rhymes from `book.json`, 15 pt black Georgia serif title/body; titles bold.
- Custom name, dedication, cover title, constellation-name controls; local save; responsive live spread/page reader.
- Six skin tones, boy/girl choice, curly/wavy/straight/coily hair in character selection preview.
- One PDF of all pages at **6 × 8 inches**, or separate page PNG/JPEG ZIPs, or 13 spread PNG ZIPs.
- Preview canvas 1536 × 1024; individual exported pages 768 × 1024; PDF 432 × 576 points each.
- No external CDN dependencies or server-side personal data storage. Embedded with an iframe.

### Important limitation: pose-specific artwork

The supplied book art is **flattened**. Gender, hair and skin selections are accurately represented in the selection preview only. Existing illustrated child poses **do not change in exported pages yet**: replacing them without redrawing would damage the hand-painted watercolours. This is a required art-production phase, not an export bug. See `docs/ART_ASSETS.md` for the replacement-asset workflow. The original name constellation and cover title are also baked into the source art; fallback overlay is provided for non-default names and may require commissioned clean background plates for production-grade quality.

## Run locally

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

Or Docker:

```bash
docker compose build
docker compose run --rm -p 8080:80 nursery-book-studio
# Open http://localhost:8080/health
```

## Deploy with Coolify

1. Use the source repository `mzmarkib/bks_nursery`, including all committed binary artwork in `assets/spreads/`. No ZIP file is required.
2. In Coolify, select the Git repository and `main` branch with the **Docker Compose** build pack and `/compose.yaml`.
3. Select the `nursery-book-studio` service, internal port **80**. The Dockerfile verifies artwork SHA-256 hashes at build time.
4. Set domain and enable HTTPS. Health path `/health` should report 200 OK.
5. Build, open app, validate all 13 spreads and export a 26-page PDF before making site public.

The Compose service exposes port 80 internally for Coolify's proxy. For local Docker testing, publish a port explicitly (e.g. `docker compose run --rm -p 8080:80 nursery-book-studio`). No archive or unzip step is needed.

## Embed

```html
<iframe src="https://YOUR-COOLIFY-DOMAIN/?embed=1" title="Personalise your book" loading="lazy" style="width:100%;height:850px;border:0" allow="downloads"></iframe>
```

UI settings are local to the visitor's browser; this is a public unsigned, client-side studio. Protect the domain if it is intended only for customers who have paid.

## Quality gate

Run the browser tests (`tests/smoke.py`), review all 26 pages for overlap and approve print proofs. See `docs/SOP.md`.
