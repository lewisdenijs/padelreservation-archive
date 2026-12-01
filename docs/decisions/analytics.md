# Decision record: analytics

## Question

How should Rally Padel Club measure use of clinic filtering and court booking without collecting personal data?

## Options considered

- Vercel Web Analytics: simplest supported option, privacy-light page views and no separate account setup in the starter.
- Plausible or a third-party analytics service: more reports, but another account, package and provider policy.
- No analytics: no cost, but the team cannot verify whether both user tasks are used.

## Decision

Use Vercel Web Analytics with `NEXT_PUBLIC_ANALYTICS=vercel`; track only aggregate filter-used and booking-saved events.

## Why

The starter already includes Vercel analytics, and the course requires no separate cookie banner for the built-in page view service. The team will verify network events after deployment.

## Consequences

The team accepts Vercel hosting and analytics data retention. No names, e-mail addresses or booking notes are sent. A new owner must enable Analytics in Vercel and monitor page views.

## Facts read on

- Vercel Analytics documentation, https://vercel.com/docs/analytics, read 30 November 2026.
- Starter analytics guide in `docs/guides/integrations.md`, read 30 November 2026.

## Review when

Review if the team adds accounts, moves to another host or needs custom reports containing user-level behaviour.
