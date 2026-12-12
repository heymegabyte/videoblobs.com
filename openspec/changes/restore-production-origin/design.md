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

The existing-domain editor exposes DNS records and Verify. It does not
expose an in-place Advanced Setup selector. The apex already publishes
the matching Firebase ownership TXT record. The Firebase Hosting API
documents certificate preferences and DNS challenges for existing
domains. The local Google CLI requires reauthentication to read that
resource, so challenge availability remains unverified. The secondary
vblobs Hosting site returns HTTP 400 on its default homepage and provides
no viable fallback. The default video-blobs site returns 404 for its
documented RSS and sitemap index. The published cutover probe checks
those feeds, the icon and homepage, and strict direct apex TLS without
following redirects or printing response content.

The public blog and icon routes have separate Worker coverage. Check their
continued availability alongside the origin repair. The public www root
and direct Firebase www listener both redirect to the apex. Assert the
exact destination without following it, then verify the apex independently.
