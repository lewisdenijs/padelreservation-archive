// The seed: puts the Rally Padel Club content into a new site's database, so the site has real
// workshops, topics, prices, pages and images to show from its very first day.
//
// It adds the example content ONCE PER DATABASE. After a run that finished without an error, it notes
// that in the database (one row in a small table of its own: src/seed/exampleFlag.ts). Every later run
// reads that note first and adds nothing (src/seed/run.ts):
// - each production build (scripts/build.mjs) then prints "SEED: skipped (the example content was
//   added before; your editors' changes are kept)";
// - `npm run seed` on your own computer does the same.
// So whatever editors change or delete in /admin stays that way: nothing comes back after a deploy.
// A preview database is a copy of production, note included, so it is never seeded again either.
//
// `npm run seed -- --again` adds back only the example records that are missing (it looks for each
// one: pages, topics and workshops by slug, repairs by name, images by file name). It never overwrites
// a record that exists, because an editor may have changed it, and the note stays.
//
// The first editor account (from FIRST_ADMIN_EMAIL and FIRST_ADMIN_PASSWORD) is a separate step that
// runs first, on every run: it is created only when no editor exists yet (src/seed/run.ts).
//
// It creates the ten courts and one made-up course-check booking. The court page creates each day's
// time slots when that date is opened, so a fixed seed date never limits which weekdays can be booked.
//
// To replace the example with your own content:
// - before your first deploy: change the facts in src/content/campus-cycle.ts and the page texts
//   below; after it, edit the records in /admin instead (the seed does not run again);
// - each workshop needs a line in SUMMARIES, its text in DESCRIPTIONS and a photo <slug>.jpg listed
//   in IMAGES (the photo itself goes in src/seed/images, with its source in SOURCES.md there);
// - to start from an empty site, set ADD_EXAMPLE_CONTENT to false before your first deploy: the first
//   editor is still created. After it, delete the example records in /admin (they do not come back).
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CollectionSlug, Payload, Where } from 'payload'
import {
  CAMPUS_CYCLE,
  MADE_UP_DATA_NOTICE,
  type CampusCycleWorkshop,
} from '../content/campus-cycle'
import { addCalendarDays, brusselsDateAt, brusselsInstant } from '../tasks/book-slot/courtAvailability'
import { PlainError } from '../lib/plainError'
import { richText } from './richText'

// true: a new site starts with the Rally Padel Club content. Set it to false before your first deploy to
// start from an empty site (only the first editor is created) and add your own content in /admin. After
// your first deploy, changing it changes nothing: delete the example records in /admin instead (they
// do not come back).
export const ADD_EXAMPLE_CONTENT = true

// The photos live next to this file, in src/seed/images (their sources and licences: SOURCES.md there).
const IMAGES_FOLDER = fileURLToPath(new URL('./images/', import.meta.url))

// Each workshop's photo is named after its slug. The alt text describes the photo for people who cannot
// see it (a screen reader reads it out), so it says what is in the picture, not just "a photo".
const IMAGES = [
  {
    filename: 'padel-basics.jpg',
    alt: 'Modern indoor padel court with blue turf and glass walls',
  },
  {
    filename: 'doubles-tactics.jpg',
    alt: 'Padel player positioning for a doubles rally',
  },
  {
    filename: 'advanced-volley.jpg',
    alt: 'Padel racket and ball beside the court net',
  },
  {
    filename: 'match-play.jpg',
    alt: 'Padel player practising a volley on an indoor blue court',
  },
  // The home page's picture.
  {
    filename: 'workshop-tools.jpg',
    alt: 'Modern indoor padel courts with glass walls',
  },
  // The clinic page's picture: the clinic itself is not in the seed, but its photo is ready for it.
  {
    filename: 'clinic-tools.jpg',
    alt: 'A professional blue padel court seen through glass walls',
  },
] as const

// These photo credits appear on the about page.
const CC0 = { licence: 'CC0 (public domain)', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' }
const PHOTO_CREDITS = [
  {
    title: 'Padel court',
    page: 'https://www.pexels.com/photo/38155778/',
    photographer: 'Pexels contributor',
    ...CC0,
  },
  {
    title: 'Padel player',
    page: 'https://www.pexels.com/photo/35248286/',
    photographer: 'Anhelina Vasylyk',
    ...CC0,
  },
  {
    title: 'Padel racket and ball',
    page: 'https://www.pexels.com/photo/31012869/',
    photographer: 'Marcia Salido',
    ...CC0,
  },
]

// What each workshop teaches, in one sentence: shown in lists and at the top of the workshop's page.
// Not its level: the level is a field, and the lists show it next to this sentence from there.
const SUMMARIES: Record<CampusCycleWorkshop['slug'], string> = {
  'padel-basics': 'Learn the basic padel strokes, positioning and court rules.',
  'doubles-tactics': 'Improve communication, net position and doubles tactics.',
  'advanced-volley': 'Refine fast volleys, bandejas and attacking play.',
  'match-play': 'Practise smarter shots and match situations with a coach.',
}

// What you learn and do in each workshop, in a few sentences: the workshop's description. Prose only:
// no day, time, place, group size, price or level, and not the pricing rule. Those are fields of the
// workshop or of the Site facts global, and the workshop's page shows them from there. Typed here as
// well, a copy would stay behind, out of date, when an editor changed the field in /admin.
const DESCRIPTIONS: Record<CampusCycleWorkshop['slug'], string[]> = {
  'padel-basics': [
    'Learn grip, ready position, forehands, backhands and safe glass play.',
    'Finish with simple doubles drills and a guided match.',
  ],
  'doubles-tactics': [
    'Work on partner communication, net court and return patterns.',
    'The group plays tactical points with individual coaching.',
  ],
  'advanced-volley': [
    'Practice compact volleys, bandejas and controlled overheads.',
    'Use match-style drills to improve speed and decision-making.',
  ],
  'match-play': [
    'Rotate through points covering serve, return and set play.',
    'Finish with a short match and individual tactical feedback.',
  ],
}

function workshopDescription(workshop: CampusCycleWorkshop) {
  return richText(DESCRIPTIONS[workshop.slug].map((paragraph) => ({ paragraph })))
}

export const PAGES = [
  {
    title: 'Rally Padel Club',
    slug: 'home',
    // No word about the clinic here: it is not in the seed, and until you add it the home page says
    // "The repair clinic opens soon".
    intro:
      'Rally Padel Club brings players together with modern courts, expert coaching and match play for every level.',
    // No body: everything else on the home page comes from its own record: the workshops, the clinic,
    // and the pricing rule from the Site facts global.
  },
  {
    title: 'About Rally Padel Club',
    slug: 'about',
    intro: 'Who we are, how our trainings work and where to find us.',
    body: richText([
      {
        paragraph:
          'Rally Padel Club is a fictional padel venue with indoor and panoramic courts. Experienced coaches lead trainings and match-play sessions.',
      },
      { heading: 'The trainings' },
      // No numbers here: each workshop's own page shows its facts from its record.
      {
        paragraph:
          "Training sessions are focused and in small groups. Each training page gives its day, price and group size.",
      },
      { heading: 'Where to find us' },
      // A link, not the address: the Contact page shows the place from the Site facts global.
      { paragraph: ['See the ', { text: 'Contact page', url: '/contact' }, '.'] },
      { heading: 'Photo credits' },
      { paragraph: 'The photos on this site come from Pexels:' },
      {
        list: PHOTO_CREDITS.map((credit) => [
          { text: credit.title, url: credit.page },
          ` by ${credit.photographer}, licence `,
          { text: credit.licence, url: credit.licenceUrl },
        ]),
      },
      { paragraph: 'Each photo was resized from the original and is shared under its own licence, as listed.' },
    ]),
  },
  {
    title: 'Contact',
    slug: 'contact',
    intro: 'Questions about a training or court? Send us an e-mail.',
    // Prose only: the Contact page shows the e-mail address and the place from the Site facts global.
    body: richText([
      { paragraph: 'There is no contact form on this site: send an e-mail instead.' },
      {
        paragraph:
          'This site is a practice project, so the e-mail address above is not a real one: it ends in .example, a name set aside for examples, and nothing sent to it arrives anywhere.',
      },
    ]),
  },
  // When you add a field to the booking form or switch on analytics, change this page in /admin too:
  // the seed never changes a page that exists.
  {
    title: 'Privacy',
    slug: 'privacy',
    intro: 'What this site keeps about you, why, who can see it and for how long.',
    body: richText([
      { heading: 'What the booking form saves' },
      {
        paragraph:
          'When you book a padel court or a training, the site saves a made-up name and a made-up e-mail address. For a court booking it also saves the time slot and optional note; for a training it also saves the session and number of participants.',
      },
      { heading: 'Who can see it' },
      {
        paragraph:
          "Only the site's editors, who log in to /admin. If you have an account on this site, you can also see your own bookings after you log in.",
      },
      { heading: 'How long it is kept' },
      { paragraph: 'Until an editor deletes it.' },
      { heading: 'Stopping spam' },
      {
        paragraph:
          'When you send a form, the site keeps a scrambled code made from your internet (IP) address, for one hour, to stop anyone who sends forms too often. The address itself is not stored.',
      },
      { heading: 'Cookies' },
      {
        paragraph:
          'This site sets cookies only for people who log in, such as an editor in /admin: one to keep them logged in, and one that remembers the look they chose for /admin.',
      },
      { heading: 'Analytics and map' },
      {
        paragraph:
          'Vercel Web Analytics may record page views and aggregate events for site improvement. OpenStreetMap receives the internet address of a visitor when the map is loaded.',
      },
      { heading: 'A practice project' },
      { paragraph: MADE_UP_DATA_NOTICE },
    ]),
  },
]

// On Vercel, uploaded images must go to a Vercel Blob store: the build machine's own disk is thrown away
// after the build. Without the store's token there is nowhere to keep them.
export const NO_BLOB_STORE_MESSAGE =
  'Images cannot be stored: this Vercel project has no Blob store connected. In Vercel: Storage → Create Storage → Blob (Public), connect it to Production only, with its read-write token (Settings → Environment Variables then lists BLOB_READ_WRITE_TOKEN), then Redeploy.'

export type SeedResult = { created: number; skipped: number }

// The id of a record the seed found or created a moment ago. A missing one is a mistake in this file
// (for example a topic slug with a typo), so stop with a clear message instead of saving a broken link.
function idOf(ids: Map<string, number>, key: string): number {
  const id = ids.get(key)
  if (id === undefined)
    throw new PlainError(
      `The seed has no record called "${key}": check src/content/campus-cycle.ts.`,
    )
  return id
}

function imageOf(ids: Map<string, number>, workshop: CampusCycleWorkshop): number {
  const id = ids.get(`${workshop.slug}.jpg`)
  if (id === undefined) {
    throw new PlainError(
      `The workshop "${workshop.slug}" has no photo. Every workshop needs a photo named <slug>.jpg, listed in IMAGES in src/seed/seed.ts: add ${workshop.slug}.jpg to src/seed/images and to IMAGES.`,
    )
  }
  return id
}

// Is `stored` the file `wanted`, perhaps under a number Payload added? When a file with the same name
// is already in the upload folder, Payload saves the new one as repair-a-puncture-1.jpg (then -2, …),
// and that is still the puncture photo.
function sameImage(stored: string | null | undefined, wanted: string): boolean {
  if (!stored) return false
  const { name, ext } = path.parse(wanted)
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${escape(name)}(-\\d+)?${escape(ext)}$`, 'i').test(stored)
}

/**
 * Adds the Rally Padel Club content that is missing, and leaves everything that exists alone.
 * Returns how many records it created and how many it found already there.
 *
 * `env` is where it looks for VERCEL and BLOB_READ_WRITE_TOKEN (normally process.env; a test can pass
 * its own).
 */
export async function seed(
  payload: Payload,
  { env = process.env }: { env?: Record<string, string | undefined> } = {},
): Promise<SeedResult> {
  const result: SeedResult = { created: 0, skipped: 0 }

  // overrideAccess: true - the seed is the site's own code, run by the build or by you, not a request
  // from a user. The access rules (only editors may create content) are for requests; here there is no
  // logged-in editor to check, so the seed is allowed to create content directly.
  async function findOne(collection: CollectionSlug, where: Where) {
    const found = await payload.find({
      collection,
      where,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    return found.docs[0] as { id: number | string } | undefined
  }

  // Creates a record only when `existing` is missing. Returns its id either way, so the next records
  // can link to it (a workshop to its topics and its image).
  async function keepOrCreate(
    existing: { id: number | string } | undefined,
    create: () => Promise<{ id: number }>,
  ) {
    if (existing) {
      result.skipped += 1
      return Number(existing.id)
    }
    const record = await create()
    result.created += 1
    return record.id
  }

  // 1. Which images are there already? Found by their base name (see sameImage).
  const existingImages = new Map<string, { id: number | string }>()
  for (const image of IMAGES) {
    const { name } = path.parse(image.filename)
    const candidates = await payload.find({
      collection: 'media',
      where: { filename: { contains: name } },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    })
    const found = candidates.docs.find((media) => sameImage(media.filename, image.filename))
    if (found) existingImages.set(image.filename, found)
  }

  // Before creating anything: on Vercel, an image can only be stored in a Blob store. Stop now, with
  // nothing created, so the next deploy (with the store connected) starts cleanly.
  const uploadsImages = existingImages.size < IMAGES.length
  if (uploadsImages && env.VERCEL && !env.BLOB_READ_WRITE_TOKEN)
    throw new PlainError(NO_BLOB_STORE_MESSAGE)

  // 2. The images first: the workshops link to them.
  const imageIds = new Map<string, number>()
  for (const image of IMAGES) {
    const id = await keepOrCreate(existingImages.get(image.filename), () =>
      payload.create({
        collection: 'media',
        data: { alt: image.alt },
        filePath: path.join(IMAGES_FOLDER, image.filename),
        overrideAccess: true,
      }),
    )
    imageIds.set(image.filename, id)
  }

  // 3. The topics: the workshops link to them too.
  const topicIds = new Map<string, number>()
  for (const topic of CAMPUS_CYCLE.topics) {
    const id = await keepOrCreate(await findOne('topics', { slug: { equals: topic.slug } }), () =>
      payload.create({ collection: 'topics', data: { ...topic }, overrideAccess: true }),
    )
    topicIds.set(topic.slug, id)
  }

  // 4. The workshops, each with its topics (the many-to-many) and its image.
  for (const workshop of CAMPUS_CYCLE.workshops) {
    await keepOrCreate(await findOne('workshops', { slug: { equals: workshop.slug } }), () =>
      payload.create({
        collection: 'workshops',
        data: {
          title: workshop.title,
          slug: workshop.slug,
          level: workshop.level,
          day: workshop.day,
          startTime: workshop.startTime,
          // Only when the facts give one: the other workshops have no end time.
          ...('endTime' in workshop ? { endTime: workshop.endTime } : {}),
          // Only the gear workshop has a latest end ("ends by 15:00"): a limit, not an end time.
          ...('latestEnd' in workshop ? { latestEnd: workshop.latestEnd } : {}),
          price: workshop.price,
          groupSize: CAMPUS_CYCLE.groupSize,
          summary: SUMMARIES[workshop.slug],
          description: workshopDescription(workshop),
          image: imageOf(imageIds, workshop),
          topics: workshop.topics.map((slug) => idOf(topicIds, slug)),
        },
        overrideAccess: true,
      }),
    )
  }

  // 5. The club's court extras and coaching prices.
  for (const repair of CAMPUS_CYCLE.repairs) {
    await keepOrCreate(await findOne('repairs', { name: { equals: repair.name } }), () =>
      payload.create({ collection: 'repairs', data: { ...repair }, overrideAccess: true }),
    )
  }

  // 6. Create five indoor courts and five outdoor courts.
  const courts = [
    { name: 'Indoor Court 1', slug: 'indoor-court-1', environment: 'Indoor', summary: 'Climate-controlled indoor court with competition turf and panoramic glass walls.' },
    { name: 'Indoor Court 2', slug: 'indoor-court-2', environment: 'Indoor', summary: 'Indoor court with professional lighting, a non-slip surface and clear playing lines.' },
    { name: 'Indoor Court 3', slug: 'indoor-court-3', environment: 'Indoor', summary: 'Indoor panoramic court suited to doubles training and match play.' },
    { name: 'Indoor Court 4', slug: 'indoor-court-4', environment: 'Indoor', summary: 'Quiet indoor court with competition glass, acoustic treatment and full lighting.' },
    { name: 'Indoor Court 5', slug: 'indoor-court-5', environment: 'Indoor', summary: 'Premium indoor court with upgraded turf and panoramic viewing.' },
    { name: 'Outdoor Court 1', slug: 'outdoor-court-1', environment: 'Outdoor', summary: 'Outdoor panoramic court with weather-resistant turf and LED lighting.' },
    { name: 'Outdoor Court 2', slug: 'outdoor-court-2', environment: 'Outdoor', summary: 'Outdoor competition court with strong wind protection and clear glass walls.' },
    { name: 'Outdoor Court 3', slug: 'outdoor-court-3', environment: 'Outdoor', summary: 'Open-air padel court designed for relaxed doubles and social matches.' },
    { name: 'Outdoor Court 4', slug: 'outdoor-court-4', environment: 'Outdoor', summary: 'Outdoor court with artificial turf, evening lighting and a sheltered clubhouse nearby.' },
    { name: 'Outdoor Court 5', slug: 'outdoor-court-5', environment: 'Outdoor', summary: 'Panoramic outdoor court with competition markings and protected seating.' },
  ] as const

  const courtIds = new Map<string, number>()
  for (const court of courts) {
    const courtId = await keepOrCreate(
      await findOne('clinics', { slug: { equals: court.slug } }),
      () =>
        payload.create({
          collection: 'clinics',
          data: {
            name: court.name,
            slug: court.slug,
            day: 'Monday',
            startTime: CAMPUS_CYCLE.clinicDefaults.startTime,
            endTime: CAMPUS_CYCLE.clinicDefaults.endTime,
            summary: court.summary,
          },
          overrideAccess: true,
        }),
    )
    courtIds.set(court.slug, courtId)
  }

  const firstCourtId = courtIds.get('indoor-court-1')
  const sampleStart = brusselsInstant(addCalendarDays(brusselsDateAt(new Date()), 1), '08:00').toISOString()
  const firstSlot = firstCourtId
    ? await keepOrCreate(
          await findOne('timeSlots', {
            and: [{ clinic: { equals: firstCourtId } }, { startsAt: { equals: sampleStart } }],
          }),
          () =>
            payload.create({
              collection: 'timeSlots',
              data: { clinic: firstCourtId, startsAt: sampleStart, places: CAMPUS_CYCLE.clinicDefaults.placesPerSlot },
              overrideAccess: true,
            }),
        )
    : null

  if (firstSlot) {
    await keepOrCreate(
      await findOne('bookings', { name: { equals: 'Padel T17-83DK' } }),
      () =>
        payload.create({
          collection: 'bookings',
          data: {
            timeSlot: firstSlot,
            name: 'Padel T17-83DK',
                    email: 'team-booking@rallypadel.example',
            note: 'Fictitious team hand-in booking',
            duration: '60',
            requestId: 'team-padel-hand-in-t17-83dk',
          },
          overrideAccess: true,
        }),
    )
  }

  // 7. The pages.
  for (const page of PAGES) {
    await keepOrCreate(await findOne('pages', { slug: { equals: page.slug } }), () =>
      payload.create({ collection: 'pages', data: page, overrideAccess: true }),
    )
  }

  // 7. The Site facts: the facts several pages show, kept in one place. A global always "exists" (it
  // reads as empty until it is first saved), so an empty pricing rule means it was never filled in.
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0, overrideAccess: true })
  if (facts.pricingRule) {
    result.skipped += 1
  } else {
    await payload.updateGlobal({
      slug: 'site-facts',
      data: { pricingRule: CAMPUS_CYCLE.pricingRule, place: CAMPUS_CYCLE.place, email: CAMPUS_CYCLE.email },
      overrideAccess: true,
    })
    result.created += 1
  }

  return result
}
