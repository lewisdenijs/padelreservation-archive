# D2 Requirements

**Written by:** Iben-Room

| Id | Requirement | Serves | Check | Result |
| --- | --- | --- | --- | --- |
| R1 | A player can reserve one place on a court slot that still has capacity and sees a confirmation that the booking is saved. | The player needs a reliable playing time. Evidence: usability test. | On `/clinics`, open Panoramic Court 1, choose an available 30-minute slot, enter made-up details and submit. The confirmation says the booking is saved and `/admin` shows one booking. | passed: 1 December 2026 |
| R2 | A court slot with no places left cannot be booked and the page makes full slots visibly unavailable. | The club needs to prevent overbooking. Evidence: same test. | Fill one slot to capacity, reload the court page and try to submit the full slot. It is labelled Full and cannot be booked. | passed: 1 December 2026 |
| R3 | A player can find trainings by topic and level. | A participant needs to compare suitable sessions. Evidence: comparable padel sites. | Start at `/`, open Trainings, choose a topic or level and submit the filter. The list contains only matching trainings and the URL can be shared. | passed: 1 December 2026 |
| R4 | A player can open a training and understand when it happens, its level, price and topics. | A participant needs enough information before choosing a session. | Open `/workshops` and choose any training. The page shows its day, start, price, level and linked topics. | passed: 1 December 2026 |
| R5 | A user can complete both user tasks by keyboard alone and always sees visible focus and labels. | Every player or doubles team can use the site. | In Chrome keyboard-only mode, complete training filtering and court booking. Every control has a visible label and focused controls show a ring. | passed: 1 December 2026 |
| R6 | The main pages remain usable at 390 px and at laptop width. | Users may access the club from a phone or laptop. | Open home, clinic list, court page and contact at 390 px and 1100 px. Text and controls remain readable with no sideways overflow. | passed: 1 December 2026 |
| R7 | The site clearly identifies made-up information and never requests real personal data. | Visitors and the organisation need a safe practice project. | Inspect booking and privacy pages. Copy says to use made-up details and no real name or e-mail is requested by the practice itself. | passed: 30 November 2026 |
