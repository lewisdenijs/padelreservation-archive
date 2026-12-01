// One clinic's page, /clinics/<slug>: example task 2, "book a clinic slot". It shows the clinic, its
// prices, and the booking form with the times still open on the selected date and their availability.
// The checks and the save are in src/tasks/book-slot/ (see its README.md).
//
// Bookings are private: this page reads only each booking's time and duration, never its name or
// e-mail address.
import { randomUUID } from 'node:crypto'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { BookingForm } from '@/components/site/BookingForm'
import { CourtDatePicker } from '@/components/site/CourtDatePicker'
import { Notice } from '@/components/site/Notice'
import { PageTitle } from '@/components/site/PageTitle'
import { ParentLink } from '@/components/site/ParentLink'
import { formatPrice, formatSlotTime, imageFrom } from '@/lib/format'
import { membersAreaOn, signedInMember } from '@/lib/membersArea'
import config from '@/payload.config'
import {
  addCalendarDays,
  brusselsDateAt,
  brusselsDayBounds,
  brusselsInstant,
  COURT_CLOSE_TIME,
  COURT_DURATIONS,
  COURT_OPEN_TIME,
  courtStartTimes,
  intervalFor,
  intervalsOverlap,
  isBrusselsDate,
  isWithinCourtHours,
  trainingConflicts,
  type CourtDuration,
  type TrainingSchedule,
} from '@/tasks/book-slot/courtAvailability'

export const dynamic = 'force-dynamic'

// The clinic's picture, from the media library (the seed uploads it). To use another one, upload it
// in /admin and put its file name here.
const CLINIC_IMAGE = 'clinic-tools'

type Props = { params: Promise<{ slug: string }>; searchParams?: Promise<{ date?: string | string[] }> }

type BookedInterval = { start: Date; duration: CourtDuration }

async function findTimeSlot(payload: Awaited<ReturnType<typeof getPayload>>, clinicId: number, startsAt: string) {
  return (await payload.find({
    collection: 'timeSlots',
    where: { and: [{ clinic: { equals: clinicId } }, { startsAt: { equals: startsAt } }] },
    depth: 0,
    limit: 1,
    joins: false,
  })).docs[0]
}

// cache(): the page and its browser-tab title ask for the same record once per visit.
const findClinic = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const found = await payload.find({ collection: 'clinics', where: { slug: { equals: slug } }, depth: 0, limit: 1, joins: false })
  return found.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const clinic = await findClinic((await params).slug)
  if (!clinic) return {}
  return { title: clinic.name, description: clinic.summary }
}

export default async function ClinicPage({ params, searchParams }: Props) {
  const clinic = await findClinic((await params).slug)
  // No clinic with this slug: the "not found" page, which explains and offers a way on.
  if (!clinic) notFound()
  const payload = await getPayload({ config })

  const today = brusselsDateAt(new Date())
  const requestedDate = (await searchParams)?.date
  const dateValue = Array.isArray(requestedDate) ? '' : requestedDate ?? ''
  const selectedDate = isBrusselsDate(dateValue) && dateValue >= today ? dateValue : addCalendarDays(today, 1)
  const { start: dateStart, end: dateEnd } = brusselsDayBounds(selectedDate)
  const existingSlots = await payload.find({
    collection: 'timeSlots',
    where: {
      and: [
        { clinic: { equals: clinic.id } },
        { startsAt: { greater_than_equal: dateStart.toISOString() } },
        { startsAt: { less_than: dateEnd.toISOString() } },
      ],
    },
    sort: 'startsAt',
    depth: 0,
    limit: 1000,
    joins: false,
  })
  const slotByStart = new Map(existingSlots.docs.map((slot) => [new Date(slot.startsAt).getTime(), slot]))
  const now = new Date()
  const openingTime = clinic.startTime || COURT_OPEN_TIME
  const closingTime = clinic.endTime || COURT_CLOSE_TIME
  const slotDocs = []
  for (const time of courtStartTimes(openingTime, closingTime)) {
    const startsAt = brusselsInstant(selectedDate, time)
    if (startsAt <= now) continue
    const key = startsAt.getTime()
    let slot = slotByStart.get(key)
    if (!slot) {
      try {
        slot = await payload.create({
          collection: 'timeSlots',
          data: { clinic: clinic.id, startsAt: startsAt.toISOString(), places: 1 },
          overrideAccess: true,
        })
      } catch (error) {
        // The unique court-and-start index makes two page loads share one slot.
        slot = await findTimeSlot(payload, clinic.id, startsAt.toISOString())
        if (!slot) throw error
      }
      slotByStart.set(key, slot)
    }
    slotDocs.push({ ...slot, start: startsAt, time })
  }

  const allSlotsById = new Map(existingSlots.docs.map((slot) => [slot.id, new Date(slot.startsAt)]))
  for (const slot of slotDocs) allSlotsById.set(slot.id, slot.start)
  const allSlotIds = [...allSlotsById.keys()]
  const bookings = allSlotIds.length === 0 ? { docs: [] } : await payload.find({
    collection: 'bookings',
    where: { timeSlot: { in: allSlotIds } },
    select: { timeSlot: true, duration: true },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const bookedIntervals: BookedInterval[] = bookings.docs.flatMap((booking) => {
    const slotId = typeof booking.timeSlot === 'object' && booking.timeSlot !== null ? booking.timeSlot.id : booking.timeSlot
    const start = allSlotsById.get(slotId)
    if (!start) return []
    return [{ start, duration: booking.duration === '90' ? '90' : '60' }]
  })
  const trainingRecords = (await payload.find({
    collection: 'workshops',
    select: { slug: true, day: true, startTime: true, endTime: true, latestEnd: true },
    depth: 0,
    limit: 100,
    pagination: false,
  })).docs
  const trainings: TrainingSchedule[] = trainingRecords.flatMap((workshop) =>
    workshop.slug && workshop.day && workshop.startTime
      ? [{ slug: workshop.slug, day: workshop.day, startTime: workshop.startTime, endTime: workshop.endTime, latestEnd: workshop.latestEnd }]
      : [],
  )
  const slots = slotDocs.map((slot) => {
    const availableDurations = COURT_DURATIONS.filter((duration) => {
      if (!isWithinCourtHours(slot.start, duration, openingTime, closingTime)) return false
      if (trainingConflicts(clinic.slug, selectedDate, slot.start, duration, trainings)) return false
      const requested = intervalFor(slot.start, duration)
      return bookedIntervals.every((booking) => !intervalsOverlap(requested, intervalFor(booking.start, booking.duration)))
    })
    const trainingDurations = COURT_DURATIONS.filter((duration) =>
      trainingConflicts(clinic.slug, selectedDate, slot.start, duration, trainings),
    )
    const bookedDurations = COURT_DURATIONS.filter((duration) => {
      const requested = intervalFor(slot.start, duration)
      return bookedIntervals.some((booking) => intervalsOverlap(requested, intervalFor(booking.start, booking.duration)))
    })
    return {
      id: slot.id,
      label: formatSlotTime(slot.start),
      placesLeft: availableDurations.length > 0 ? 1 : 0,
      availableDurations,
      trainingDurations,
      bookedDurations,
    }
  })

  // The price list: every repair record, in the order editors added them.
  const repairs = (await payload.find({ collection: 'repairs', sort: 'createdAt', depth: 0, limit: 50 })).docs
  const picture = (await payload.find({ collection: 'media', where: { filename: { contains: CLINIC_IMAGE } }, limit: 1 })).docs[0]
  // The place, from the Site facts global (src/globals/SiteFacts.ts).
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0 })

  // The optional members' area (src/lib/membersArea.ts): who is logged in, so the form can say that
  // this booking will be saved to their account and fill in their name and e-mail address. While the
  // area is off this asks for nothing at all - not the request's headers, and not the members
  // collection - and the form below is exactly the one everyone else sees.
  const member = membersAreaOn() ? await signedInMember(payload, await headers()) : null

  return (
    <article className="pb-6">
      <ParentLink href="/clinics" label="Padel courts" current={clinic.name} />
      <PageTitle
        title={clinic.name}
        intro="Choose an available time and reserve the court for your doubles match."
        image={imageFrom(picture)}
        className="mt-3 sm:mt-4"
      />

      <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        {/* First in the page (a phone shows it first), on the right on wide screens. */}
        <section aria-labelledby="facts" className="framed grid gap-4 p-6 offset-coral lg:col-start-2 lg:row-start-1">
          <h2 id="facts" className="text-xl">At a glance</h2>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            <dt className="text-ink-soft">When</dt>
            <dd className="font-semibold">{`Every day, ${openingTime}–${closingTime}`}</dd>
            {facts.place && (
              <>
                <dt className="text-ink-soft">Place</dt>
                <dd className="min-w-0 font-semibold [overflow-wrap:anywhere]">{facts.place}</dd>
              </>
            )}
          </dl>
        </section>

        <div className="grid content-start gap-block lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="about" className="grid gap-3">
            <h2 id="about" className="text-2xl">About the court</h2>
            <p className="max-w-(--container-reading)">{clinic.summary}</p>
            {/* W5: show the clinic's "What to bring" list here, the same way this page shows its prices below. */}
          </section>

          {repairs.length > 0 && (
            <section aria-labelledby="prices" className="grid gap-3">
              <h2 id="prices" className="text-2xl">Court options</h2>
              {/* Each repair's name and price come from its own record, so a price changed in /admin is
                  right here at once. A description shows only when the record has one. */}
              <ul className="grid max-w-(--container-reading) divide-y divide-line border-y border-line">
                {repairs.map((repair) => (
                  <li key={repair.id} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="grid">
                      <span className="font-semibold">{repair.name}</span>
                      {repair.description && <span className="text-ink-soft">{repair.description}</span>}
                    </span>
                    <span className="font-semibold whitespace-nowrap">{formatPrice(repair.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="book" className="framed grid gap-5 p-5 offset-coral sm:p-8">
            <h2 id="book" className="text-2xl">Book a time slot</h2>
            <CourtDatePicker clinic={clinic.slug} today={today} selectedDate={selectedDate} />
            {slots.length === 0 ? (
              <Notice tone="warning" label="No times yet">
                <p>No court times remain on this date. Choose another date to see its availability.</p>
              </Notice>
            ) : (
              // The time slots are shown inside the form, by SlotPicker (src/components/site/SlotPicker.tsx).
              // requestId: a new random code for each form, so the same form sent twice saves one booking.
              // repairs: only what the form needs (W6's repair choice) goes to the browser.
              <BookingForm
                clinic={clinic.slug}
                slots={slots}
                requestId={randomUUID()}
                repairs={repairs.map(({ id, name, price }) => ({ id, name, price }))}
                member={member && { name: member.name ?? '', email: member.email }}
              />
            )}
          </section>
        </div>
      </div>
    </article>
  )
}
