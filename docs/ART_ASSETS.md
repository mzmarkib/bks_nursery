# Art assets and character variants — required production work

Currently supplied spread artwork is **flattened**, with character colour and hair baked into the same pixels as the surroundings. Changing these pixels with generic filters would damage approved washes, delicate linework and nearby objects.

## Required assets per spread

- `background.webp` — the original approved scene but with the personalisable child and baked names removed and the watercolour background organically reconstructed.
- `characters/<role>/<pose>/<gender>/<hair>/<skin>.png` — transparent full-size RGBA layers or sprites with explicit width, height, x/y registration and z-order.
- A machine-readable record listing required pose ID, variant category, design approval, file hash, registration coordinates and foreground occlusion masks.
- `cover-clean.webp` and `camp-sky-clean.webp` — no previously rendered Imara title or fixed constellation, so new names can appear naturally without erasing stars or destroying gradients.

Offer 2 gender presentations, 4 hair textures and 6 skin tones where production art exists. Each character must match the approved book's face, age, outfit, palette and posture. Missing combinations must remain unavailable or explicitly marked pending rather than substituted silently.

## Requirements for replacement art

No automatic palette shifts, no alternate art style, no widening of eyes, no shrunken characters, no crop changes, no loss of rhyme-safe white space, no invented props, no change to exact composition. Visually compare new assets against the original book at full size and as 6×8 inch pages.

The present application shows an **approximation of character selection only**. It does not apply those variants inside flattened illustrated scenes. This is a known limitation requiring illustrator-produced layers, not a missing checkbox.
