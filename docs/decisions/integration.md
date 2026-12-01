# Decision record: integration

## Question

How should users find the fictional Rally Padel Club and get a route-planning alternative to an embedded map?

## Options considered

- OpenStreetMap embed: the current implementation provides a map with a direct external link; provider terms and privacy implications need checking.
- Google Maps embed: familiar but dependent on provider terms and possible API limits.
- Text address only: simplest, free and private, but less useful for route planning.

## Decision

**Current implementation:** the Contact page contains an OpenStreetMap embed and a direct link to the map. The embed uses fixed coordinates in Ghent. On 1 December 2026, the user reported that team approvals were complete for the project decisions. This is user-reported evidence, not an independently witnessed approval; provider terms and the fictional location still need no change unless team review identifies one.

## Why

The current page provides a separate map link as an alternative to the embed. The exact location is hard-coded in the page, while the public address comes from Site facts; confirm that the coordinates match the intended fictional location.

## Consequences

When the map loads, the user's browser requests map content from OpenStreetMap. The production privacy page says OpenStreetMap receives the user's internet address; confirm the provider's current terms and that wording with the team. The integration can be replaced or removed in `src/app/(site)/contact/page.tsx`.

## Facts read on

- Current implementation: `src/app/(site)/contact/page.tsx`.
- Starter guidance: `docs/guides/integrations.md` and `docs/guides/recipes.md`.
- Provider terms have not been re-verified for this hand-in; the production privacy page was checked on 1 December 2026.

## Review when

Review after confirming the fictional location, before using a real address, if privacy concerns arise, or if the provider or map behavior changes.
