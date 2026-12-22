# Nursery Book SOP

## Unchanging standards
- Art: approved original watercolour illustrations, outlines, palette and poses. Keep unmodified base artwork.
- Spread: 1536×1024 px, 3:2. Single page: 768×1024 px, 3:4.
- PDF page size: 6×8 inches (432×576 pt).
- **All rhyme text is 15 pt black serif; rhyme titles 15 pt bold serif. Never shrink to fit.**
- Order: cover, dedication/contents, then 11 story spreads (20 rhymes), 26 individual pages.
- Keep custom names/text in the manifest, not embedded into background artwork.

## Change procedure
1. Open a scoped issue, specify art reference, rhyme/page numbers and acceptance criteria.
2. Back up approved source. Work in a feature branch.
3. Modify only the requested material. Do not change tones/palettes/poses as collateral edits.
4. For editable names, use unlettered background plates and a separate overlay.
5. For boy/girl, hair and 6 skin tones, procure pose-specific transparent, matching-watercolour art/masks for **all** appearances. Never claim a selection is reflected in scene artwork until it truly is.
6. Render and inspect every one of 26 pages; reject clipped text, overlapping illustrations, changed style, missing margins or gutter losses.
7. Verify 15 pt type, 26-page PDF MediaBox 432×576, PNG dimensions 768×1024, file counts, embed mode and name variants.
8. Run automated + browser tests, then staging Coolify /health and exports. Obtain visual approval before production deploy.

## New books
Create fresh approved spread plates, a separate JSON manifest for all verses, clean editable cover/title plates, precise text-safe regions, pose-specific character variants, and a full print/export regression suite. Retain archived approvals and licensing.
