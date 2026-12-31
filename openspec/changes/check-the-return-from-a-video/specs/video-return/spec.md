## ADDED Requirements

### Requirement: A visitor can return from video details
The verified production site SHALL let a visitor follow a listing to matching video details, reopen its address and return to the directory.

#### Scenario: Unverified side effects
- **WHEN** independent review of the served revision cannot rule out autoplay, play or finish counts, tracking or immediate or deferred data writes
- **THEN** production navigation and reloads stay blocked and isolated fixture results cannot close the production check

#### Scenario: Preserve a visitor’s place
- **WHEN** a visitor follows an existing item from a selected list and uses browser Back
- **THEN** the same list and selection are available without rerouting to an unrelated view

#### Scenario: Open a saved address
- **WHEN** a visitor opens the video address in a fresh session and reloads it
- **THEN** the same public title and expected controls appear and a visible path leads back to the directory

#### Scenario: Handle unavailable content
- **WHEN** the requested item is missing or restricted
- **THEN** the visitor sees an accurate explanation and a usable way back without receiving another item under the same title

#### Scenario: Distinguish delivery failures
- **WHEN** a route returns a TLS error, isolated asset or generic shell
- **THEN** the visitor journey stays unverified and the evidence identifies the first unavailable step
