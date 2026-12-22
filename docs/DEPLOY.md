# Coolify deployment and embedding

## Deploy directly from Git

The repository includes ordinary editable source files and the original WebP artwork under `assets/spreads/`. No ZIP upload is required. During the image build, the Dockerfile verifies every artwork file against `artwork.sha256`.

- Coolify resource: existing Git repository, branch `main`, Docker Compose build pack, compose location `/compose.yaml`.
- Service: `nursery-book-studio`, internal port **80**; health endpoint `GET /health`, HTTP 200.
- Set domain and HTTPS through the Coolify proxy. No fixed host port, database, API key or persistent storage is required.
- Start on a staging domain; validate the build, all 13 spreads, full exports and visual proofs before public release.
- Run `docker compose build` then `docker compose run --rm -p 8080:80 nursery-book-studio` for a standalone local Docker test.

## Embedding on another website

```html
<iframe src="https://books.example.com/?embed=1" title="Personalise your nursery rhyme book" style="width:100%;height:850px;border:0" allow="downloads" loading="lazy"></iframe>
```

The HTML personaliser saves names and selections only in the customer's local browser. No personalisation data is transmitted to the server by this app. The embed intentionally uses an iframe to avoid CSS collisions with Shopify, WordPress or other sites. Secure paid-only access outside the application if commercial fulfilment requires it.

## Troubleshooting

Broken background art: confirm all 14 artwork URLs under `/assets/spreads/` are uploaded and return 200. PDF download blocked: allow downloads for the iframe or open the full-page studio. Docker health unhealthy: confirm internal port 80 and `/health`. Cover names and character variants don't look perfect: follow `ART_ASSETS.md` to source clean/unlettered art plates and matching pose layers.
