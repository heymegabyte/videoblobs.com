## ADDED Requirements

### Requirement: Video Blobs reaches its intended HTTPS origin

Production SHALL serve the verified Video Blobs application through full
certificate verification while preserving independent icon routes.

#### Scenario: Edge verification after origin repair

- **WHEN** the apex origin repair is activated
- **THEN** homepage and privacy return the expected HTML
- **AND** the existing icon Worker still returns the expected icon media type
- **AND** sitemap, feed, API and authentication behavior are verified against
  their approved production contracts
