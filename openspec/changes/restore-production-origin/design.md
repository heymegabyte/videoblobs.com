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
