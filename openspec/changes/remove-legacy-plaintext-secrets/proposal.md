# Remove legacy plaintext credentials

## Outcome

Remove server-side provider credentials from tracked VideoBlobs source and generated artifacts. Runtime and build tooling read credentials from environment variables, while public Firebase/mobile identifiers and protocol constants remain classified separately.

## Scope

- Server function provider credentials and key pools.
- Legacy Cordova Twitter/Fabric build variables.
- Tinify and Cloudflare post-deploy credentials.
- A repeatable value-agnostic sanitizer and redacted secret scan.

Provider-side rotation and migration of active workloads to Infisical remain separate cutover work.
