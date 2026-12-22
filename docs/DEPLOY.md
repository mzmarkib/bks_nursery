# Coolify deployment and embedding

1. Upload `nursery-studio-bundle.zip` to this repository root. It is required for a successful build.
2. Select the repo in Coolify; Dockerfile path `./Dockerfile`, internal port `80`.
3. Configure the HTTPS domain, health endpoint `/health`, deploy to staging.
4. Open all 13 spreads, change a name, and export 26-page PDF and 26-PNG ZIP.
5. Have an illustrator review pages with dense artwork before any production deployment.

Embed:
```html
<iframe src="https://YOUR-DOMAIN/?embed=1" title="Personalise your book" loading="lazy" allow="downloads" style="border:0;width:100%;height:850px"></iframe>
```

No secret/access token is required in this app. GitHub edits are made via the already connected GitHub App. Names and choices are browser-local.
