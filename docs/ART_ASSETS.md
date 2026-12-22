# Approved art-layer contract — nursery book personalisation

The supplied book is made from flattened 1536 × 1024 watercolour spreads. A skin/hair/gender picker alone cannot safely recolour or replace figures in those images.

## Required production assets

For each spread provide a clean approved background plate without the replaceable child, plus independently compositable transparent layers for every illustrated pose. Each layer must have the same watercolour outline weight, lighting, palette, age, proportions, clothing and z-order as the approved original. Record its full-resolution x/y coordinates, source reference, file hash and visual approval.

Create a clean **unlettered** cover title area and a clean constellation sky plate. Render names onto these plates; do not cover baked-in name artwork using an opaque rectangle.

Include **2 genders × 4 hair types × 6 skin tones** for each necessary pose (or document exactly which combinations are available). Missing variants must never silently display an incorrect child's appearance.

## Release verification

Check all pages at 768 × 1024 / 6 × 8 in, every rhyme at **15 pt black serif**, bold 15 pt rhyme headings, no overlap or clipping, correct 3:2 spread geometry, matched colours and linework, and correct crop at the gutter. Preserve the approved imagery until visual sign-off for each replacement asset.

**Current status:** the project implements the character-picker preview only. Scene-level re-rendering is blocked on approved transparent art layers. This is a deliberate fidelity limitation.
