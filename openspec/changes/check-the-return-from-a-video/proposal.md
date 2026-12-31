# Return from a saved video to the same list

**Architect:** codex

**Architect Role:** assigned

**Owner:** Codex owns this change through verification. Existing operators retain release authority.

## Why

A working blog or icon can coexist with an unavailable video directory. The public homepage and privacy page returned HTTP 526 while the independent blog and icon responses succeeded. An origin fix needs a separate check that a visitor can find a video and return to the list.

## What Changes

Define the visitor check for the restored site. First require independent proof that the served path suppresses playback, counters, analytics and writes, including offline queues. Otherwise keep production blocked and use isolated fixtures. Once verified, use one real list entry, a second browser context and a saved address. Record what a reader can see and which production revision served it.

## Capabilities

### New Capabilities

- `video-return` covers opening a video from a list and returning from the saved video address.

## Impact

The existing [origin repair](../restore-production-origin/proposal.md) owns transport and recovery. This check cannot authorize an origin change, weaken TLS, publish content or change a viewer account.
