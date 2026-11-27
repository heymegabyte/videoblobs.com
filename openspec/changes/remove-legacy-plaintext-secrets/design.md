# Design

The sanitizer recognizes configuration structure rather than known secret values. It replaces server-side literals with named environment lookups, empties JSON-only build fields that cannot safely interpolate environment variables, and rewires the build/post-deploy consumers to read the corresponding environment variables.

The scan is evaluated by context: Firebase client identifiers, Algolia search-only view keys, and Widevine protocol constants are public/client artifacts rather than server credentials. They remain visible and require a narrow scanner allowlist in a follow-up rather than migration to Infisical.

No current credential is copied from chezmoi into this repository. Values previously committed must be considered exposed and rotated at their providers before production reuse.
