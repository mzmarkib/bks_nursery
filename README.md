# Once Upon a Rhyme — Nursery Book Studio

This repository is the deployment entry point for the **Imara's Once Upon a Rhyme** personalisation studio.

## Status
The full tested-source package (HTML/CSS/JavaScript, 13 lossless-watercolour spreads, 20 rhymes, Docker configuration and SOPs) is delivered as **nursery-studio-bundle.zip** in the ChatGPT project handoff. GitHub's connected repository writer cannot ingest sandbox binary ZIP/image files directly, so **the archive must be added to this repository by the owner** before Coolify can build. Do not claim the deployment is live until then.

### One-time installation
1. Download `nursery-studio-bundle.zip` from the conversation handoff.
2. Upload the **unchanged ZIP** to the root of this repository on `main` using GitHub's **Add file → Upload files**. Do not upload secrets or any access tokens.
3. Coolify → New Resource → Public/Private Git Repository → `mzmarkib/bks_nursery`.
4. Build Pack: Dockerfile; Dockerfile path `./Dockerfile`; internal port **80**; health check `/health`.
5. Set the domain/HTTPS, build, preview every spread, verify 26-page PDF and PNG bundle before publication.

The Dockerfile extracts the archive at build time. The package also includes the unbundled editable code, `book.json` data and `docs/SOP.md`. For normal future edits, unpack the ZIP into the repository root, commit individual editable files, and switch to the package's Dockerfile (remove the archive-extract deployment Dockerfile). This makes source files directly editable in GitHub.

## Features and limitations
- 13 spreads = **26 individual pages**, including covers and dedication/contents.
- Custom child name, dedication, cover title and editable constellation name.
- Character picker: 2 genders, 4 hair textures, 6 skin tones. **Scene replacements still require approved pose-specific transparent art**: the original spread art is flattened and the picker currently previews the avatar only.
- 15 pt black serif rhymes, 15 pt bold serif rhyme titles. PDF 6×8 in pages; image exports 768×1024 px; 1536×1024 px spread exports.
- Browser-local personalisation, no API key or database.
- Embed at `https://your-domain/?embed=1`.

## QA and safety
Core PDF/ZIP structure, manifest and page size tests were run. Full browser UI automation was blocked by this execution environment, and manual print-art approval remains mandatory. **Do not launch commercially until all text collisions are reviewed and all character variants are supplied.**

See [SOP](docs/SOP.md) and [Coolify deployment](docs/DEPLOY.md).
