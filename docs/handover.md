# D7 Handover note

**Written by:** remipop

## Live services

- Live site: not deployed or recorded yet.
- Repository: [lewisdenijs/padelreservation](https://github.com/lewisdenijs/padelreservation); the initial implementation is in merged PR #1.
- Vercel project name: `campuscycle-<your course name>`; the course checker reads this name, even though the GitHub repository is named `padelreservation`. Confirm the exact suffix in the course instructions.
- Admin screen: `<live-site>/admin`.
- GitHub owner: lewisdenijs.
- Vercel owner: confirm with the team when the project is created.
- Neon owner: confirm when the production database is connected.
- Vercel Blob owner: confirm when image storage is connected.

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
2. Live court capacity tested in a production database: made-up bookings only should be used.
3. Screen-reader retest on a phone: a full or saved state may need stronger announcements.
4. Real member accounts and private booking history: no confirmed need was found.
5. Payments and live reminders: excluded by course constraints.

Deployment is not confirmed in this handover: there is no production URL or verified production booking recorded. A team member with access to Vercel should import `lewisdenijs/padelreservation`, set the project name above, connect a Neon database and Vercel Blob, deploy, test with made-up booking details, and then record the URL and deployment commit here. After deployment, check `/api/course-check?include=team&code=T17-83DK`; the team transactional status should be `ok` and its newest record should be present. Keep passwords, tokens and database URLs out of this document and the repository.

## How you will know it works

- Court bookings per week, read in `/admin`; if no bookings appear after a test booking, check the booking flow and database connection.
- Court and training page visits, if Vercel Analytics is enabled; if visits fall, verify the home and navigation links.

## Run and deploy safely

- On a laptop: `docs/guides/local-setup.md`.
- A code change goes live through a branch and pull request with preview and AI note.
- Migrations are committed through a pull request and verified by GitHub CI and the production build.
- To go back: use **Revert** on the merged GitHub pull request and merge the revert like any code change.
