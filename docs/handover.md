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
| Content | remipop, Content model and data | remipop and designated editors in `/admin` | Never in production |
| Access | Iben-Room, Research and testing | remipop with editors | Never in production |
| Updates | remipop, Releases and repository | remipop | Never in production |
| Monitoring | thomas-aeck, Transactional task | remipop and the team | Never in production |
| Backup and restore | remipop, Releases and repository | remipop | Never in production |
| Ownership | remipop, Releases and repository | remipop | Never in production |

- Editors change pages and records in `/admin`; remipop creates editor accounts and handles migrations.
- A new editor account is created by an existing editor in `/admin`.
- A new collection, route or migration needs a developer.

## Left out, in priority order

1. Public Vercel Analytics verification: until enabled, dashboard evidence is unavailable.
2. Live court capacity tested in a production database: one made-up booking attempt was rate-limited and saved no test booking. Use made-up details only.
3. Screen-reader retest on a phone: a full or saved state may need stronger announcements.
4. Real member accounts and private booking history: no confirmed need was found.
5. Payments and live reminders: excluded by course constraints.

Production checks on 1 December 2026 confirmed that the home page and `/clinics/indoor-court-5` load. `/api/course-check?include=team&code=T17-83DK` returned `team.transactional.status: "ok"` and newest record `{ id: "2", createdAt: "2026-12-01T11:21:57.498Z" }`. A made-up booking attempt for Wednesday 2 December at 16:00 for 60 minutes was rejected with “Too many bookings from this device. Try again in an hour”; that attempt saved no booking, and the rate limit was not bypassed. The exact Vercel project name and deployment commit have not been verified. See D6 for the limited responsive and accessibility evidence and the manual checks still needed. Keep passwords, tokens and database URLs out of this document and the repository.

## How you will know it works

- Court bookings per week, read in `/admin`; if no bookings appear after a test booking, check the booking flow and database connection.
- Court and training page visits, if Vercel Analytics is enabled; if visits fall, verify the home and navigation links.

## Run and deploy safely

- On a laptop: `docs/guides/local-setup.md`.
- A code change goes live through a branch and pull request with preview and AI note.
- Migrations are committed through a pull request and verified by GitHub CI and the production build.
- To go back: use **Revert** on the merged GitHub pull request and merge the revert like any code change.
