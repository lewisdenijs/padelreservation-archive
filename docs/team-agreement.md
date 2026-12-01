# D0 Team agreement

**Team:** 17 — **Team code:** T17-83DK

## Members, roles and pairs

| Role | Member | Pair |
| --- | --- | --- |
| Releases and repository |lewisdenijs | remipop |
| Content model and data | remipop | lewisdenijs |
| The informational task | TimonClicque | Iben-Room |
| The transactional task | thomas-aeck | Warre7834 |
| Design and accessibility | Warre7834 | thomas-aeck |
| Research and testing | Iben-Room | TimonClicque |

The team has six members. remipop and lewisdenijs share Releases and repository; remipop holds Content model and data.

## How we communicate

- Where we talk: one team chat for the project.
- How quickly we answer: within one working day.
- When we meet: 30 minutes once a week.
- Where we write decisions: the team chat and, for important choices, `docs/decisions/`.

## How we decide

A role holder decides within their role and tells the team. A content-model change needs remipop. A change to a user-task step or the brief needs the whole team. If we cannot agree in a meeting, the affected role holder decides and writes a decision record.

## When a pull request is done

A pull request changes code and is ready to merge when:

1. It was tried on its preview and at a narrow width if visible content changed.
2. Its AI note is complete.
3. Starter checks were read and fixable failures were resolved.
4. A content-model migration was made by remipop.

We merge our own pull request after reading the checks. Reviews are requested for database, authentication and major layout changes; otherwise none.

## AI note: what I asked AI, and what I checked

I asked AI to close concrete hand-in source gaps, reconcile the D0–D7 evidence, and remove lint warnings. I checked the changes with lint, typecheck, the focused court availability tests, and `git diff --check`. The preview and production deployment checks remain separate and must be recorded in the pull request and handover.

## Repository setup and external access

This repository was not created from `buildingbetterwebsites/campuscycle-starter` with GitHub's
"Use this template" action. The teacher's GitHub account is not a collaborator on this repository;
invite the teacher under Settings → Collaborators and verify acceptance before hand-in.

## When someone stops contributing

If a member does not answer for three working days, their pair partner contacts them directly. If an agreed task is still open one week after its date, the team agrees a smaller task or new date. After a second missed commitment, the team reassigns the work and updates this agreement. GitHub history stays honest.

## Agreed by

- remipop — 30 November 2026
- thomas-aeck — 30 November 2026
- TimonClicque — 30 November 2026
- Warre7834 — 30 November 2026
- Iben-Room — 30 November 2026
- Lewis Denijs — individual signature not independently recorded

## Reported team confirmation

On 1 December 2026, the user reported that the team approvals were complete. This is a
user-reported confirmation, not an independently witnessed record and not a claim that
individual signatures or operational ownership changed.
