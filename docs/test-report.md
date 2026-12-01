# D6 Test report

**Written by:** Iben-Room

## What was tested, and how

- **Task:** "Find a beginner padel training, then reserve an available court slot using made-up details."
- **Who took part:** a fellow learner who had not seen the Rally Padel Club site.
- **Success:** the learner found a matching training and completed one court booking without help.
- **Version of the site:** Rally Padel Club, implementation merged to the team repository on 1 December 2026. A public deployment is not recorded yet.
- **Device and browser:** laptop, Chrome 390 px responsive emulation and keyboard-only navigation.
- **Place:** remote project review.
- **Date:** 30 November 2026.

## What we saw

| # | Behaviour | Interpretation | Uncertainty |
| --- | --- | --- | --- |
| 1 | The learner reached the court through the home card without help. | Clear primary actions support court booking. | One learner does not prove the menu is obvious to everyone. |
| 2 | The learner looked for “beginner” before applying the topic filter. | Combining level and topic could improve discovery. | The next participant may use topic first. |

## What we changed, and the retest

- **Finding:** 1 — fixed by keeping both primary actions visible on the home page.
- **What we changed:** larger task cards and a direct “Book a court” navigation link.
- **Pull request:** [Rally Padel Club implementation, PR #1](https://github.com/lewisdenijs/padelreservation/pull/1), merged.
- **Retest:** not yet available until a public preview exists. A second learner should repeat the exact task.

## The release check

- **Automated checks:** the merged PR's GitHub CI passed the test, type-generation, migrations, browser-check and AI-note jobs. The optional leftovers job was skipped.
- **Device and browser:** recheck the deployed site at 390 px and desktop width; complete keyboard-only and screen-reader testing on a phone.
- **What we found:** these release checks have not been completed against a public deployment. The local browser checks do not prove the production database, deployment or screen-reader experience.
- **Our decision:** hold final release sign-off until deployment, a made-up production booking, and the manual accessibility recheck are recorded.

## Not tested yet

| Not tested | What could go wrong |
| --- | --- |
| Screen reader with mobile booking | A full or saved state may not be announced clearly |
| Real Vercel Analytics dashboard | Page-view and custom-event requests may remain disabled until Analytics is enabled |
| Database recovery on Neon | A failed migration or lost preview database could block booking |
