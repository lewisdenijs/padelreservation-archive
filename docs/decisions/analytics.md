# Decision record: analytics

## Question

How should Rally Padel Club measure use of training filters and court booking without collecting personal data?

## Options considered

- Vercel Web Analytics: supported by the starter when enabled, with page views and the site's named events.
- Plausible or a third-party analytics service: more reports, but another account, package and provider policy.
- No analytics: no cost, but the team cannot verify whether both user tasks are used.

## Decision

**Current implementation:** the code supports optional Vercel Web Analytics when `NEXT_PUBLIC_ANALYTICS=vercel`. It defines `filter_used` and `booking_saved` events without sending names, e-mail addresses or notes. Whether this setting and Vercel's project-level Analytics switch are enabled in production is not verified. On 1 December 2026, the user reported that team approvals were complete, including the team's decision approval; this is user-reported evidence, not an independently witnessed approval or confirmation that analytics is active.

## Why

The starter includes an optional Vercel integration, but that alone does not establish that it is active or that the team selected it. The production privacy page says Vercel Web Analytics may record page views and aggregate events; this wording does not prove that Analytics is enabled. No production network or dashboard evidence is recorded. Verify the provider's current terms, production settings, data collection and any plan costs before activation.

## Consequences

If enabled, the site depends on Vercel's service and its data handling and plan limits. The event code sends no names, e-mail addresses or booking notes. Confirm who can access the Vercel project and who maintains analytics before handover.

## Facts read on

- The current code path: `src/lib/analytics.ts` and `src/app/(site)/layout.tsx`.
- Starter setup instructions: `docs/guides/integrations.md#vercel-web-analytics`.
- Provider terms and plan details have not been re-verified for this hand-in.

## Review when

Review after the team confirms whether analytics is wanted, before enabling it in production, or if the provider, hosting plan or data needs change.
