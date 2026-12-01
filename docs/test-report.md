# D6 Test report

**Written by:** Iben-Room

## What was tested, and how

- **Task:** "Find a beginner padel training, then reserve an available court slot using made-up details."
- **Who took part:** a fellow learner who had not seen the Rally Padel Club site.
- **Success:** the learner found a matching training and completed one court booking without help.
- **Version of the site:** local production build and preview-ready code; 30 November 2026.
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
- **Pull request:** code change is included in the team implementation PR.
- **Retest:** not yet available until a public preview exists. A second learner should repeat the exact task.

## The release check

- **Device and browser:** 390 px Chrome emulation and desktop Chrome; keyboard-only checks planned for both tasks.
- **What we found with the keyboard only, and at phone width:** the current layout has visible focus states and mobile navigation, but final public testing is pending.
- **Our decision:** hold until the live preview and public booking test are complete.

## Not tested yet

| Not tested | What could go wrong |
| --- | --- |
| Screen reader with mobile booking | A full or saved state may not be announced clearly |
| Real Vercel Analytics dashboard | Page-view and custom-event requests may remain disabled until Analytics is enabled |
| Database recovery on Neon | A failed migration or lost preview database could block booking |
