# Design

**Architect:** codex

**Architect Role:** assigned

**Owner:** Codex owns this change through verification. Existing operators retain release authority.

## Context

The application routes the homepage through the welcome view. The directory includes latest, popular and trending views. A video block uses the localized video detail route. A successful transport response may serve an application shell without the listing or expected metadata.

## Goals / Non-Goals

Read-only visitor acceptance after strict origin repair. Existing transport, authentication and routing owners retain authority.

## Decisions

- Before browser navigation, have the release owner independently establish from the exact served code and configuration that the test cannot autoplay media, increment play or finish counts, emit tracking events, update Firestore or queue offline writes. Require this proof for initial navigation, reloads, recovery and fresh contexts. Current player markup requests autoplay and `features/video/services/video.service.ts` calls `addPlay` before the media loads. An untouched Play button does not establish safety.
- If that proof is missing, stop before navigation. Only exercise the routes with isolated fixture data, disabled network and disposable storage. Discard the context offline. Mark production blocked and retain the owner and next check. A fixture cannot establish production success.
- Use the visible title of an existing entry as the reference. Check the detail title, navigation state and usable media controls without starting playback. Keep localization and encoded slugs intact.
- Use browser Back from the detail page and check the same list and selected category. Open the saved link separately and verify the visitor can navigate back to the directory without a remembered session.
- Treat [error 526](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-526/) as a transport failure. Preserve the existing [domain verification](https://firebase.google.com/docs/hosting/custom-domain) requirements and independent routes.

## Risks / Trade-offs

Do not count a cached search snippet, default hosting shell, generic fallback page or unrelated static asset as a successful viewing journey. Keep missing and restricted media separate from network outages.

## Verification and rollback

Run from the approved production homepage only after confirmed origin recovery and independent verification of the read-only path. Capture phone and desktop states with private data excluded. Record redirect destinations, served revision and visible results. Report any failure to the responsible owner. This proposal changes no production settings.
