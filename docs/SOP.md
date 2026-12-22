# SOP — Creating, updating and releasing personalised children's books

**Status:** draft operating standard v1.0 | 2026-12-22

## Immutable product standards

- Approved spread: **1536 × 1024**, ratio **3:2**, no stretching or accidental cropping.
- Individual page: **768 × 1024**, ratio **3:4**, printed at **6 × 8 inches**.
- Body: **15 pt serif, black ink**. Rhyme headings: **15 pt bold serif, black**. This specification is a print measurement, not an arbitrary CSS pixel size. The compositor uses 26.6667 canvas pixels at 128 dpi.
- Preserve approved hand-painted watercolour colour palette, saturation, brush edges, composition, lighting, line thickness, character proportions and generous text-safe white space.
- Character pose must be age-appropriate, historically consistent within the book and should never appear to change skin, hair, body proportions or clothing without approved variant artwork.
- The exact approved text, spelling, punctuation and 20-rhyme order live in `book.json`.

## Before editing any spread

1. Confirm affected page/spread, desired edit, reference illustration, text and acceptance criteria.
2. Check existing file checksum and make a backup of the approved original illustration.
3. Branch from `main`; do not modify approved base artwork for mere personalisation.
4. If editing text, change `book.json` and review every affected line at **15 pt** in both spread and cropped-page previews.
5. If editing illustration, work from layered original art and produce a new version. Preserve all unrelated elements.
6. If enabling more personalisation, provide transparent, pose-specific layers and clean background plates; do not colour-filter baked artwork.
7. Run automated checks plus manual side-by-side comparison at 100% print size.
8. Approve each page, especially gutter, trim, safe areas, poem/title visibility and character consistency.
9. Merge only after sign-off; deploy to staging Coolify, verify `/health` and full PDF export, then production.

## Adding a new personalised title

1. Duplicate the reusable engine and replace `book.json`, source-art manifest and images.
2. Obtain rights/licences for font and all illustrations. Keep editable master assets, approved exported plates and hash inventory.
3. Define spread order including front/back cover, dedication, contents and all story pages.
4. Create **unlettered** clean artwork plates: no embedded child name or editable constellation, preserving watercolor tones.
5. Define per-side safe text placement boxes; provide explicit bounds, no overlap with painted objects and no lines passing through a centre fold.
6. Generate and approve each selectable child variant per illustrated pose, with transparent backgrounds, consistent watercolor edges and position registration.
7. Test 2 genders × 4 hair types × 6 skin tones plus short/long names, apostrophes and Unicode characters.
8. Check PDF page count, page physical size, output raster size, bold/regular typography and ZIP integrity.
9. Review exported final files manually. Rasterisation to PDF must never be mistaken for embedded editable type.
10. Archive the approved proof and deploy.

## Release gate

- [ ] All 13 spreads / 26 pages included, no broken artwork links.
- [ ] Cover, dedication, contents, closing page reviewed.
- [ ] Every poem/title is **15 pt black serif** and comfortably readable; no clipping, collision or white text drawn onto people.
- [ ] Images preserve approved colour/tones and 3:2 dimensions.
- [ ] All requested scene variants have approved, correctly layered character assets.
- [ ] Names personalised everywhere, including artwork text and constellations; no baked old name remains.
- [ ] 26-page PDF is 6×8 inches per page; PNG/JPG ZIPs contain 26 images of 768×1024; spread ZIP has 13 images of 1536×1024.
- [ ] Tested in desktop/mobile browsers, iframe embeds, and on staging Coolify with HTTPS.

**Current art-production limitation:** the source art supplied is flattened, so the character picker is a design preview and is *not* yet scene-level character replacement. Do not advertise a finished 48-variant book until the complete variant library is approved.
