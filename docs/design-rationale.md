# D4 Design rationale

**Written by:** Warre7834

The court selection offers five indoor and five outdoor padel courts. Cards are grouped by environment on `/clinics`, so weather and playing preference are clear before a user opens a court.

## Sketches

The first sketch placed the room booking form below a long room description. The final layout keeps availability and the form together, so users see capacity while choosing. At phone width cards become one column; at laptop width the main cards are two columns.

## Palette and type

| Colour | Use |
| --- | --- |
| Ink `#10233f` | Headings, text and frames |
| Ink soft `#526176` | Secondary text |
| Mint `#7dd3c7` | Workshops and success |
| Purple `#7771cf` | Workshop accents |
| Coral `#ef8e78` | Room and call-to-action accents |
| Canvas `#ffffff` | Page background |

Text `#10233f` on `#ffffff`: 14.8:1. Ink soft `#526176` on `#ffffff`: 6.2:1. These ratios were measured with WebAIM Contrast Checker on 30 November 2026.

Hanken Grotesk is used for headings and body text. It is open, readable and bundled locally. The visual system uses high-contrast navy, clear cards and restrained coral/mint accents.

## Layout at phone and laptop width

| Page | 390 px | 1100 px |
| --- | --- | --- |
| Home | One-column cards and wrapped navigation | Two-column task cards and wider content |
| Trainings | Filters and cards in a single column | Filter form above a wider card grid |
| Court | Slot controls stack in one column | Court details and booking remain clear in one reading flow |
| Contact | Facts and map stack | Reading width remains limited for comfortable text |

## Principles

- Visibility of system status: available places and Full states remain visible on the room page.
- Error prevention: full slots cannot be submitted and invalid fields show next to the control.
- Fitts's Law: large, full-width slot and submit targets are easy to use on phones.
- Signifiers: controls look like controls; Full is written, not communicated by colour alone.
- Cognitive principles: the home page separates training discovery and court booking.

## Forms and feedback

**Room booking**

- Empty: visible labels and an optional note.
- Pending: submit text says “Saving your booking…” and the button is disabled.
- Invalid: field-level messages remain while the typed values stay.
- Full: a full slot is refused and another slot can be chosen.
- Failed: the page says the booking was not saved and allows a retry.
- Repeated: duplicate submission saves one booking.
- Saved: honest confirmation that the booking is saved.

**Training filter**

- Empty: all trainings are listed.
- Pending: the browser submits the GET form.
- Invalid: unsupported filter values are safely ignored.
- Saved: filtered URL and matching list.
