# Decision record: integration

## Question

How should visitors find the fictional Rally Padel Club and receive a usable alternative to an embedded map?

## Options considered

- OpenStreetMap embed: a free public map with a direct external alternative.
- Google Maps embed: familiar but dependent on provider terms and possible API limits.
- Text address only: simplest, free and private, but less useful for route planning.

## Decision

Use an OpenStreetMap embed on the Contact page plus a direct OpenStreetMap link.

## Why

It is free for the course, needs no API key and gives an accessible text alternative. The team selected a fictional Ghent-area location consistent with the course context.

## Consequences

OpenStreetMap receives a visitor's internet address while the map loads. There is a maintenance and service-availability dependency. A future owner can replace the embed or remove it. The privacy page names this integration.

## Facts read on

- OpenStreetMap embedding page, https://www.openstreetmap.org/help, read 30 November 2026.
- Starter integration recipe in `docs/guides/recipes.md`, read 30 November 2026.

## Review when

Review if the organisation registers a real address, sees privacy concerns or needs directions with live travel information.
