# Tasks

## 1. Establish the actual entry point

- [x] 1.1 Record homepage, privacy, blog and icon results separately. Compare the application route table with the intended visitor journey.

  On 2026-12-31 at 17:09 UTC `/`, `/privacy` and `/api/health` returned 526. The blog and icon returned 200. The `www` host redirected with 301. `projects/videoblobs/src/app/app-routing.module.ts` identifies the welcome view, lists and video detail route. The entry point failed before any list could be inspected.

- [ ] 1.2 Wait for verified origin recovery and confirm the active application revision and redirects with the owner.

- [ ] 1.3 Require independent evidence from the served revision that all test visits and reloads prevent autoplay, play and finish counts, analytics, Firestore and queued writes. If unproven, keep production blocked. Use only disposable offline fixtures and leave production checks open.

## 2. Review the visitor experience

- [ ] 2.1 Once 1.2 and 1.3 pass, open a real listing on a phone and desktop. Record visible title, list, selection and detail URL. Confirm the media controls are usable without initiating playback.
- [ ] 2.2 Use Back, open the saved URL in a fresh context, reload and return through visible navigation.
- [ ] 2.3 Check unavailable content and the privacy link. Document recovery, screenshots and a prioritized follow-up only when supported by evidence.
