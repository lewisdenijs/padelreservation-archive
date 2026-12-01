# D3 Content and structure

**Written by:** remipop

## Content inventory

| Content | User question | Source | Kept up to date by | Pages | Status |
| --- | --- | --- | --- | --- | --- |
| Court name, environment and description | Which court should I book? | Rally Padel Club's fictional court plan | remipop, Content model and data | Court list and court page | checked |
| Court hours and date-specific availability | Which duration and start time can I reserve? | Shared daily court hours, generated TimeSlot and Booking records, and training schedule conflicts | thomas-aeck, Transactional task | Court page | Current pages use shared daily hours; per-court hours in Clinics records are not reflected in availability and need team review |
| Training schedule, level, price and group size | Which training fits my level and schedule? | Team-produced coaching plan | TimonClicque, Informational task | Training list and detail | checked |
| Training topics | What skill does this session develop? | Team-defined topic model | remipop, Content model and data | Training list and topic detail | checked |
| Court options and prices | What is included or available at this court? | Rally Padel Club's fictional options list | remipop, Content model and data | Court detail | checked |
| Public contact and location | Where and how do I ask for help? | Fictional club location details | Iben-Room, Research and testing | Contact and footer | checked |

## Content model

| Collection or global | Important fields |
| --- | --- |
| Workshops (trainings) | title, slug, level, day, start/end/latest-end time, price, group size (maximum 4), summary, description, image, topics |
| Topics | name, slug, description |
| Clinics (padel courts) | name, slug, day, start/end time, summary. The public pages currently use shared daily hours instead of these per-court hours; confirm whether to wire up or remove the unused fields. |
| Time slots | court, start date/time and places; the court page creates 30-minute start times for the selected date |
| Bookings | time slot, name, e-mail, duration (60 or 90 minutes), optional note, optional member and request ID. Availability is checked by overlapping booking intervals, not by sharing places in one slot. |
| Training bookings | training, name, e-mail, participant count (maximum 4), session date; the result appears on the training page |
| Repairs (court options) | name, price and optional description; the court page currently lists these records without a court-specific relationship |
| Media | image file and alternative text |
| Site facts | club location, pricing rule and public contact details |
| Pages | title, slug, introduction and rich-text body |

```mermaid
erDiagram
  TOPIC }o--o{ WORKSHOP : categorizes
  MEDIA o|--o{ WORKSHOP : illustrates
  CLINIC ||--o{ TIME_SLOT : offers
  TIME_SLOT ||--o{ BOOKING : receives
  WORKSHOP ||--o{ TRAINING_BOOKING : receives
  MEMBER o|--o{ BOOKING : optionally_makes

  TOPIC {
    string name
    string slug
    text description
  }
  WORKSHOP {
    string title
    string slug
    string level
    string day
    string startTime
    string endTime
    string latestEnd
    number price
    number groupSize
  }
  CLINIC {
    string name
    string slug
    string day
    string startTime
    string endTime
    string summary
  }
  TIME_SLOT {
    datetime startsAt
    number places
  }
  BOOKING {
    string name
    string email
    string duration
    string note
  }
  TRAINING_BOOKING {
    string name
    string email
    number participants
    date sessionDate
  }
  MEMBER {
    string email
  }
  REPAIR {
    string name
    number price
    text description
  }
  MEDIA {
    string alt
  }
```

The diagram reflects the Payload collections. A court has many date-specific time slots; a booking
belongs to one time slot and records its duration. A training can have many training bookings.
Topics and workshops are many-to-many. A booking may optionally belong to a member when the members'
area is enabled. The image relationship is optional; a media item can be reused by workshops. Repair
records are listed on court pages but are not related to individual courts or bookings.

## Sitemap

| Page | Address | Job | Leads to |
| --- | --- | --- | --- |
| Home | `/` | Explain both main tasks | Clinics and courts |
| Trainings | `/workshops` | Filter trainings | Training detail |
| Training detail | `/workshops/<slug>` | Explain and request a place on a training; show the result inline | Topic detail |
| Topics | `/topics/<slug>` | Show trainings sharing a skill | Training details |
| Courts | `/clinics` | Introduce court booking | Court detail |
| Court detail | `/clinics/<slug>` | Choose a date, duration and available start time | `/clinics/<slug>/booked` after a saved booking |
| About | `/about` (when published in Pages) | Explain Rally Padel Club | Contact |
| Contact | `/contact` | Give contact details and map | External map |

Non-counting pages: `/clinics/<slug>/booked`, `/privacy` and `/not-found`.

## Navigation labels

Home, Trainings, Book a court, About, Contact.

## Task steps

**Task 1 — book a court:** Home → Book a court → choose court and date → select a 60- or 90-minute duration and an available start time → enter made-up name and e-mail details and an optional note → submit → confirmation. A start time is unavailable when the chosen duration overlaps a booking or a scheduled training.

**Task 2 — find and book a training:** Home → Trainings → apply a topic or level filter → open a training → review its schedule, level, price and topics → choose a future session and participant count → enter a name and e-mail → submit and read the result on the same page. A session accepts at most four participants. The training form currently lacks the made-up-data notice shown on the court form; confirm or correct this before handover.
