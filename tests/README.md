# Test suite

- `node tests/logic.mjs`: manifest, original art files, final rhyme order, 15 pt coordinate scale, name replacement, PDF structure and ZIP CRC generation. Requires Node 20+ and `tests/test.jpg`.
- `python tests/smoke.py`: full UI browser test, including 26-page PDF and PNG ZIP. Requires running local HTTP server (`python -m http.server 8080`), `playwright`, `pymupdf`, `Pillow`, and Chromium. Run in a normal desktop or CI environment before production deployment. Set `CHROMIUM_PATH` to an installed executable if needed.
- Print/artwork QA must always be done manually at 6×8 inches. Several source spreads leave insufficient blank room for long verses at the mandatory 15 pt size; keep production gated until illustrated safe areas are approved. A programmatic export is not by itself an art-proof approval.
