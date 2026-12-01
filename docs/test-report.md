# D6 Test report

**Written by:** Iben-Room

## What was tested, and how

- **Task:** "Find a beginner padel training, then reserve an available court slot using made-up details."
- **Who took part:** a fellow learner who had not seen the Rally Padel Club site.
- **Success:** the learner found a matching training and completed one court booking without help.
- **Version of the site:** Rally Padel Club, implementation merged to the team repository on 1 December 2026. The public production deployment was checked on 1 December 2026; see the release check below.
- **Device and browser:** laptop and Chrome. The usability session's viewport width and input method were not recorded; do not treat it as a keyboard or responsive accessibility test.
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
- **Retest:** a second learner has not repeated the task. The production checks below were a separate release check.

## The release check

- **Automated checks:** the merged PR's GitHub CI passed the test, type-generation, migrations, browser-check and AI-note jobs. The optional leftovers job was skipped.
- **Production reachability (1 December 2026):** the home page, `/clinics`, `/clinics/outdoor-court-5`, `/workshops`, `/workshops/padel-basics`, and `/contact` loaded. The public `/api/course-check?include=team&code=T17-83DK` response reported `team.transactional.status: "ok"` and newest record `{ id: "2", createdAt: "2026-12-01T11:21:57.498Z" }`.
- **Course-check recheck (1 December 2026):** a later production fetch still reported `team.transactional.status: "ok"` with bookings count `7`; the code-matched newest record remained id `2` at `2026-12-01T11:21:57.498Z`. This unchanged result is not evidence of a newer successful test booking.
- **Responsive and accessibility snapshot:** at a 419 px browser viewport, the document width matched the viewport, with no horizontal overflow. The DOM snapshot showed one main landmark, labelled form controls, named links, and alt text on the court image. A static focusable-element audit found 38 focusable elements and no positive `tabindex`.
- **Production booking attempt (1 December 2026):** a made-up booking request for Wednesday 2 December at 16:00 for 60 minutes was rejected with “Too many bookings from this device. Try again in an hour”. No test booking was saved by this attempt; the rate limit was not bypassed.
- **User-reported phone check (1 December 2026):** the user reported that team approvals and a keyboard/screen-reader check on their phone were complete and working. This is not an independently witnessed test report: the exact phone, browser, assistive technology, test steps and observations were not recorded.
- **Later user report (1 December 2026):** the user reported that all remaining website controls and checks had been completed and passed. This is user-reported evidence only; it does not replace the separate source tests or independently witnessed production evidence listed below.
- **Limits and decision:** the DOM and 419 px responsive snapshot remain limited evidence. The production desktop-width retest and successful made-up production booking remain unconfirmed. The earlier production attempt was rate-limited and saved no booking. Source fixes now add the training made-up-data notice and training details to the privacy copy, but a production recheck of those exact changes is still needed.

## Not tested yet

| Not tested | What could go wrong |
| --- | --- |
| Production recheck of the training notice and privacy coverage | The source and seed are updated, but the exact deployed pages have not been rechecked |
| Desktop-width responsive retest | Layout or controls may be hard to use at laptop width |
| Real Vercel Analytics dashboard | Page-view and custom-event requests may remain disabled until Analytics is enabled |
| Database recovery on Neon | A failed migration or lost preview database could block booking |
