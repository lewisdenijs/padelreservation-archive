# D4 Design rationale

**Written by:** Warre7834

The court selection offers five indoor and five outdoor padel courts. Cards are grouped by environment on `/clinics`, so weather and playing preference are clear before a user opens a court. Court records hold their own start and end times. The public court list and court pages now use each record's hours with the 08:00–22:00 defaults as a fallback.

## Sketches

The first sketch placed the court booking form below a long court description. The final layout keeps availability and the form together, so users see duration-specific availability while choosing. Court times are shown in 30-minute steps; users choose a one-hour or 90-minute duration. Responsive classes stack the page on smaller screens and add columns at wider breakpoints. A production snapshot at 419 px is recorded in D6; a desktop-width retest remains open.

## Palette and type

The palette comes from the design tokens in `src/app/(site)/globals.css`: ink `#102b21`, ink soft `#5f7169`, canvas `#ffffff`, mint `#b7dc52`, purple `#327761`, coral `#22a17a`, and yellow `#e6ae55`. The current accent tokens are green-toned; the earlier navy, purple and coral values in this document no longer matched the site. Hanken Grotesk is used for headings and body text and is bundled locally. Contrast ratios have not been remeasured for the current palette; record a fresh check before claiming accessibility sign-off.

## Layout at phone and laptop width

| Page | Smaller screens | Wider screens |
| --- | --- | --- |
| Home | Content and task cards stack; navigation can wrap | Task cards and content use more horizontal space |
| Trainings | Filters and cards stack | Workshop cards use a wider grid |
| Court | Court facts, availability and form stack | Court facts sit beside the booking section |
| Contact | Facts and map stack | Reading width remains limited for comfortable text |

## The principles we applied

- Visibility of system status: each court start time shows whether it is available for the selected duration, already booked, or blocked by training.
- Error prevention: unavailable court starts cannot be submitted, and invalid fields show next to the control.
- Fitts's Law: large, full-width slot and submit targets are easy to use on phones.
- Signifiers: unavailable court starts are labelled “Training”, “Already booked” or “Not available for this duration”, not indicated by colour alone.
- Cognitive principles: the home page separates training discovery and court booking.

## What makes it our own

The site uses a fictional Rally Padel Club identity, green-tinted design tokens, a court-and-training task split, and one shared practice-project notice across booking surfaces.

## Forms and feedback

**Court booking**

- Empty: visible labels and an optional note.
- Pending: submit text says “Saving your booking…” and the button is disabled.
- Invalid: field-level messages remain while the typed values stay.
- Unavailable: an overlapping booking or training blocks that duration; the server checks availability again on submission.
- Failed: the page says the booking was not saved and allows a retry.
- Repeated: resubmitting the same form saves one booking.
- Saved: honest confirmation that the booking is saved.

**Training filter and booking**

- Empty: all trainings are listed.
- Pending: the browser submits the GET form.
- Invalid: unsupported filter values are safely ignored.
- Saved: filtered URL and matching list.
- Training booking: a future session and participant count can be submitted on the training page; its result appears there. The form now shows the shared made-up-data notice.
