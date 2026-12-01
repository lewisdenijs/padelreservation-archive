# D3 Content and structure

**Written by:** remipop

## Content inventory

| Content | User question | Source | Kept up to date by | Pages | Status |
| --- | --- | --- | --- | --- | --- |
| Court name, day and times | Where and when can we play? | Rally Padel Club fictional court plan | remipop, Content model and data | Court list and court page | checked |
| Remaining places per slot | Is a court time still available? | TimeSlot and Booking records | thomas-aeck, Transactional task | Court page | checked |
| Training day, level, price and description | Which training fits my level and schedule? | Team-produced coaching plan | TimonClicque, Informational task | Training list and detail | checked |
| Training topics | What skill does this session develop? | Team-defined topic model | remipop, Content model and data | Training list and topic pages | checked |
| Public contact and location | Where and how do I ask for help? | Fictional club location details | Iben-Room, Research and testing | Contact and footer | checked |

## Content model

| Collection | Fields |
| --- | --- |
| Trainings | title, slug, level, day, start time, end time, price, group size, summary, description, image |
| Topics | name, slug, description |
| Courts (Clinics) | name, slug, day, start and end time, summary; five indoor and five outdoor |
| Time slots | room, start time, capacity |
| Bookings | name, e-mail, slot, note |
| Court extras | name, price, description |

Relations: Courts have many time slots (one-to-many); one booking belongs to one time slot (one-to-many); Trainings and Topics are many-to-many.

**Many-to-many from both sides:** Trainings and Topics. `/workshops` shows training cards and topic filters; `/topics/<slug>` lists trainings for that topic. Each training page links back to its topic pages.

**Drawing:** `![Rally Padel Club content model](content-model.png)` will be replaced by an uploaded team diagram before hand-in.

## Sitemap

| Page | Address | Job | Leads to |
| --- | --- | --- | --- |
| Home | `/` | Explain both main tasks | Clinics and courts |
| Trainings | `/workshops` | Filter trainings | Training detail |
| Training detail | `/workshops/<slug>` | Explain one training | Topic pages |
| Topics | `/topics/<slug>` | Show trainings sharing a skill | Training details |
| Courts | `/clinics` | Introduce court booking | Court detail |
| Court detail | `/clinics/<slug>` | Show availability and booking form | Booking confirmation |
| About | `/about` | Explain Rally Padel Club | Contact |
| Contact | `/contact` | Give contact details and map | External map |

Non-counting pages: `/clinics/<slug>/booked`, `/privacy` and `/not-found`.

## Navigation labels

Home, Trainings, Book a court, About, Contact.

## Task steps

**Task 1 — book a court:** Home → Book a court → choose court → choose an available slot → enter made-up name and e-mail → submit → confirmation. A full slot is unavailable and cannot be selected.

**Task 2 — find a training:** Home → Trainings → apply topic or level filter → open a training → review schedule, price and linked topic.
