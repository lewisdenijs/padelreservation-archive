// The facts of the example site. When you turn the starter into your own project, this file and the
// seed are where the example content lives.
//
// Rally Padel Club is a fictional padel venue. Every fact here supports the club's pages,
// data model and learning exercises, so the site and project tell one consistent story.
//
// The seed (src/seed/seed.ts) copies these facts into the database ONCE per database: after its first
// complete run it notes in the database that the example was added, and every later run, on each
// deploy too, adds nothing. From then on the records live in the database, editors change them in
// /admin, and this file is no longer read for them. Nothing you delete or change in /admin comes back
// after a deploy.
//
// To replace the example with your own content:
// - before your first deploy: change the facts here and the page texts in src/seed/seed.ts;
// - after it: edit the records in /admin (changing this file then changes nothing on the site);
// - each workshop needs a line in SUMMARIES, its text in DESCRIPTIONS and a photo <slug>.jpg listed
//   in IMAGES (all in src/seed/seed.ts);
// - to start from an empty site instead, set ADD_EXAMPLE_CONTENT to false in src/seed/seed.ts before
//   your first deploy; after it, delete the example records in /admin (they do not come back).
//
// `as const` makes every value here fixed: TypeScript then knows, for example, that the puncture
// workshop's day is exactly 'Tuesday', not just "some text", and warns about a typo anywhere it is used.

// The site's name: in the header, the footer and every browser tab ("<Page> · Rally Padel Club", from
// SITE_TITLE below). Change it here, once.
export const SITE_NAME = 'Rally Padel Club'

// The browser tab's title. The home page shows the name alone; every other page gives only its own part
// (such as "Workshops") and Next.js adds " · " and the name after it, so a tab or a bookmark says both
// what the page is and which site it belongs to. Used by src/app/(site)/layout.tsx.
export const SITE_TITLE = { default: SITE_NAME, template: `%s · ${SITE_NAME}` }

export const CAMPUS_CYCLE = {
  // The place, the e-mail address and the pricing rule (below) go into the Site facts global
  // (src/globals/SiteFacts.ts): every page that shows them reads them from there.
  place: 'Clubhouse 12, Watersportlaan, Gent',
  email: 'bookings@rallypadel.example',
  workshops: [
    {
      title: 'Padel basics',
      slug: 'padel-basics',
      level: 'beginner',
      day: 'Tuesday',
      startTime: '18:30',
      endTime: '20:00',
      courtSlug: 'indoor-court-1',
      price: 18,
      topics: ['technique', 'beginners'],
    },
    {
      title: 'Doubles tactics',
      slug: 'doubles-tactics',
      level: 'beginner',
      day: 'Saturday',
      startTime: '10:00',
      courtSlug: 'indoor-court-2',
      price: 22,
      topics: ['tactics', 'doubles'],
    },
    {
      title: 'Advanced volley',
      slug: 'advanced-volley',
      level: 'intermediate',
      day: 'Saturday',
      startTime: '13:00',
      latestEnd: '15:00',
      courtSlug: 'indoor-court-3',
      price: 28,
      topics: ['technique', 'advanced'],
    },
    {
      title: 'Match-play',
      slug: 'match-play',
      level: 'intermediate',
      day: 'Thursday',
      startTime: '19:00',
      courtSlug: 'indoor-court-4',
      price: 24,
      topics: ['matches', 'doubles'],
    },
  ],
  // Several clinics share topics, so the model demonstrates a public many-to-many relation.
  topics: [
    {
      name: 'Technique',
      slug: 'technique',
      description: 'Improve your volleys, bandejas, defensive shots and consistency.',
    },
    {
      name: 'Doubles',
      slug: 'doubles',
      description: 'Learn court positioning and communication for doubles play.',
    },
    {
      name: 'Beginners',
      slug: 'beginners',
      description: 'Friendly foundations for players discovering padel.',
    },
    {
      name: 'Tactics',
      slug: 'tactics',
      description: 'Choose smarter shots, patterns and returns under pressure.',
    },
    {
      name: 'Advanced',
      slug: 'advanced',
      description: 'Fast-paced drills for experienced and competitive players.',
    },
    {
      name: 'Matches',
      slug: 'matches',
      description: 'Play points and matches with focused coaching.',
    },
  ],
  // The club's optional court extras and coaching prices.
  repairs: [
    {
      name: 'Court booking',
      price: 18,
    },
    {
      name: 'Additional equipment',
      price: 5,
    },
    {
      name: 'Private coaching',
      price: 40,
    },
  ],
  groupSize: 4,
  pricingRule: 'A court host and standard equipment are included. Players bring their own padel racket and trainers.',
  // The court pages use these hours and generate their start times for each selected date.
  clinicDefaults: {
    startTime: '08:00',
    endTime: '22:00',
    slotMinutes: 30,
    placesPerSlot: 1,
  },
} as const

// Shown on the booking form, in the booking confirmation and on the privacy page. One copy here, so
// the three places can never say it differently. (The browser checks keep their own copy on purpose,
// in tests/e2e/helpers.ts, so a change here shows up there.)
export const MADE_UP_DATA_NOTICE = 'This is a practice project: use made-up details; no one will contact you.'

// What the booking confirmation page shows after a booking was saved.
export const BOOKING_CONFIRMATION = `Your padel court is saved. ${MADE_UP_DATA_NOTICE}`

// The kinds of value above, for code that wants to name them, for example `(w: CampusCycleWorkshop)`.
export type CampusCycleWorkshop = (typeof CAMPUS_CYCLE.workshops)[number]
