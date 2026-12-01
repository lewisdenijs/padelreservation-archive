# D7 Handover note

**Written by:** remipop

## Live services

- Live site: address recorded after Vercel deployment.
- Repository: buildingbetterwebsites/campuscycle-starter until the team changes the remote.
- Admin screen: `<live-site>/admin`.
- GitHub owner: remipop account holder is the proposed repository owner.
- Vercel owner: proposed owner remipop.
- Neon owner: proposed owner remipop.
- Vercel Blob: proposed owner remipop.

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

What does not work yet: no production URL or Neon database is owned in this session. What to do: a team member with credentials completes Vercel and Neon setup, makes a production booking and records the deployment commit.

## How you will know it works

- Court bookings per week, read in `/admin`; if 0 bookings appear after 7 days, test booking and database connectivity.
- Room page visits per month, read from Vercel Analytics; if visits fall by half month-to-month, verify home and navigation links.

## Run and deploy safely

- On a laptop: `docs/guides/local-setup.md`.
- A code change goes live through a branch and pull request with preview and AI note.
- Migrations are committed by remipop and verified through the production build.
- To go back: use **Revert** on the merged GitHub pull request and merge the revert like any code change.
