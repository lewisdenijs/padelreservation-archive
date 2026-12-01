# D3 Content and structure

**Written by:** remipop

## Content inventory

| Content | User question | Source | Kept up to date by | Pages | Status |
| --- | --- | --- | --- | --- | --- |
| Court name, type and opening hours | Which court should I book, and when is it open? | Rally Padel Club's fictional court plan | remipop, Content model and data | Court list and court page | checked |
| Date-specific court availability | Is this court time still available? | Generated TimeSlot and Booking records, plus training schedule conflicts | thomas-aeck, Transactional task | Court page | checked |
| Training schedule, level, price and group size | Which training fits my level and schedule? | Team-produced coaching plan | TimonClicque, Informational task | Training list and detail | checked |
| Training topics | What skill does this session develop? | Team-defined topic model | remipop, Content model and data | Training list and topic detail | checked |
| Public contact and location | Where and how do I ask for help? | Fictional club location details | Iben-Room, Research and testing | Contact and footer | checked |

## Content model

| Collection or global | Important fields |
| --- | --- |
| Workshops (trainings) | title, slug, level, day, start/end time, price, group size (maximum 4), summary, description, image, topics |
| Topics | name, slug, description |
| Clinics (padel courts) | name, slug, day, opening hours, summary |
| Time slots | court, start date/time, places |
| Bookings | time slot, name, e-mail, duration (60 or 90 minutes), note; optional member and request ID |
| Training bookings | training, name, e-mail, participant count (maximum 4), session date |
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
    number price
    number groupSize
  }
  CLINIC {
    string name
    string slug
    string day
    string startTime
    string endTime
  }
  TIME_SLOT {
    datetime startsAt
    number places
  }
  BOOKING {
    string name
    string email
    string duration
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
  MEDIA {
    string alt
  }
```

The diagram reflects the Payload collections. A court has many date-specific time slots; a time slot
can have many booking records; a training can have many training bookings. Topics and workshops are
many-to-many. A booking may optionally belong to a member when the members' area is enabled. The
image relationship is optional; a media item can be reused by workshops.

## Sitemap

| Page | Address | Job | Leads to |
| --- | --- | --- | --- |
| Home | `/` | Explain both main tasks | Clinics and courts |
| Trainings | `/workshops` | Filter trainings | Training detail |
| Training detail | `/workshops/<slug>` | Explain and book a training | Topic detail and booking confirmation |
| Topics | `/topics/<slug>` | Show trainings sharing a skill | Training details |
| Courts | `/clinics` | Introduce court booking | Court detail |
| Court detail | `/clinics/<slug>` | Choose a date, duration and available court time | Booking confirmation |
| About | `/about` (when published in Pages) | Explain Rally Padel Club | Contact |
| Contact | `/contact` | Give contact details and map | External map |

Non-counting pages: `/clinics/<slug>/booked`, `/privacy` and `/not-found`.

## Navigation labels

Home, Trainings, Book a court, About, Contact.

## Task steps

**Task 1 — book a court:** Home → Book a court → choose court and date → select duration and an available time → enter made-up details → submit → confirmation. Unavailable times cannot be selected.

**Task 2 — find and book a training:** Home → Trainings → apply a topic or level filter → open a training → review its schedule and price → reserve places using made-up details. A session accepts at most four participants.
