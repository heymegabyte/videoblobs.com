# Origin repair design

**Architect:** Codex

**Architect Role:** assigned

Confirm the exact Cloudflare apex DNS record and any origin rule. Confirm
that Firebase recognizes the apex on the intended Hosting site and that
its origin certificate validates for the requested server name. Restore
the intended certificate or hostname binding under strict TLS. Preserve
the existing Cloudflare icon routes and leave the apex record unchanged
until the origin and rollback target have been identified.

The default Firebase host has an untargeted homepage and privacy shell.
Its sitemap and /api/health return 404. Verify real application API paths,
auth callbacks, feed and sitemap behavior before considering any fallback
or origin change. The available Cloudflare connector rejected its API
credentials. DNS and origin configuration remain unverified.

## Authenticated provider readback

The Cloudflare dashboard shows two proxied apex A records, 151.101.1.195
and 151.101.65.195. Direct HTTPS validation with the configured apex
server name failed at both addresses. Firebase Hosting site video-blobs
shows the apex as Needs setup and www as Connected. The apex setup
panel specifies A record 199.36.158.100. Direct HTTPS at that candidate
already validates for www, but still fails hostname verification for
the apex.

Prefer Firebase's DNS-based certificate provisioning before changing
traffic. Confirm an in-place Advanced Setup path for this existing
custom domain. If only Quick Setup is available, coordinate its
DNS-only interval because the apex favicon Worker currently serves
traffic. Keep strict TLS and the existing apex route until the
certificate passes a direct hostname verification. Preserve the old
record set and proxy state as the rollback baseline. Do not remove the
custom domain to start a new setup flow without approval.

Firebase custom-domain procedure:
https://firebase.google.com/docs/hosting/custom-domain
