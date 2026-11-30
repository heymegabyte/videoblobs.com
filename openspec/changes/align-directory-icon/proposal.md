# Align the Video Blobs app icons

Owner, Codex current session.

Reuse the existing brand SVG, byte-identical to the directory artwork, across supported favicon, touch, and install icon routes. Match browser and app backgrounds to the transparent directory symbol.

The asset-only Worker builds from the application source files and serves the exact icon routes. Deploy with `node deploy/brand-icons/build.mjs` followed by `wrangler deploy --config deploy/brand-icons/wrangler.json`. Production application routing and TLS stay with the existing origin.
