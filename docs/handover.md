# D7 Handover note

**Written by:** remipop

## Live services

- Live site: <https://team17-one.vercel.app/> (public reachability checked 1 December 2026).
- Repository: [lewisdenijs/padelreservation](https://github.com/lewisdenijs/padelreservation); the initial implementation is in merged PR #1.
- Vercel project name: not verified.
- Admin screen: <https://team17-one.vercel.app/admin> (login not tested).
- GitHub owner: lewisdenijs.
- Vercel owner: confirm with the team.
- Neon owner: confirm with the team.
- Vercel Blob owner: confirm with the team.

## Responsibility owners

| Responsibility | Owner (role) | Who can log in | Last tested |
| --- | --- | --- | --- |
| Content | remipop, Content model and data (role listed in D0) | Production editor accounts not confirmed | Never in production |
| Access | Not recorded; confirm with the team | Production account access not confirmed | Never in production |
| Updates | Releases and repository — remipop and Lewis Denijs (`lewisdenijs`; see D0) | Production repository access not confirmed | Never in production |
| Monitoring | Not recorded; confirm with the team | Production account access not confirmed | Never in production |
| Backup and restore | Not recorded; confirm with the team | Production account access not confirmed | Never in production |
| Ownership | Not recorded; confirm with the team | Vercel, Neon and Blob owners not confirmed | Never in production |

- Editors change pages and records in `/admin`; confirm who has production editor access and who can create accounts.
- A new collection, route or migration needs a developer.

## Left out, in priority order

1. Vercel Analytics production settings and dashboard status: not verified.
2. Live court capacity tested in a production database: one made-up booking attempt was rate-limited and saved no test booking. Use made-up details only.
3. Screen-reader retest on a phone: a full or saved state may need stronger announcements.
4. Real member accounts and private booking history: no confirmed need was found.
5. Payments and live reminders: excluded by course constraints.

Production checks on 1 December 2026 confirmed that the home page and `/clinics/outdoor-court-5` load. `/api/course-check?include=team&code=T17-83DK` returned `team.transactional.status: "ok"` and newest record `{ id: "2", createdAt: "2026-12-01T11:21:57.498Z" }`. On 1 December, a made-up booking request for Wednesday 2 December at 16:00 for 60 minutes was rejected with “Too many bookings from this device. Try again in an hour”; that attempt saved no booking, and the rate limit was not bypassed. The exact Vercel project name and deployment commit have not been verified. See D6 for the limited responsive and accessibility evidence and the manual checks still needed. The training booking form's missing made-up-data notice also needs review. Keep passwords, tokens and database URLs out of this document and the repository.

## How you will know it works

- Court bookings per week, read in `/admin`; if no bookings appear after a test booking, check the booking flow and database connection.
- Court and training page visits, if Vercel Analytics is enabled; if visits fall, verify the home and navigation links.

## Run and deploy safely

- On a laptop: `docs/guides/local-setup.md`.
- A code change goes live through a branch and pull request with preview and AI note.
- Migrations are committed through a pull request and verified by GitHub CI and the production build.
- To go back: use **Revert** on the merged GitHub pull request and merge the revert like any code change.
