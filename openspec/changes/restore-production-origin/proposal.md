# Restore Video Blobs production origin

**Architect:** Codex

**Architect Role:** assigned

The public apex returns Cloudflare 526 for the homepage, privacy and
sitemap routes. The existing Worker asset route still serves the favicon.
The repository's Firebase project is video-blobs. Its default web.app
and firebaseapp.com hosts independently serve the Video Blobs homepage
over valid TLS.
