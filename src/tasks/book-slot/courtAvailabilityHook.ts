import type { CollectionBeforeChangeHook } from 'payload'
import { APIError } from 'payload'
import { lockTimeSlot } from '@/lib/slotLock'
import { brusselsDateAt, brusselsDayBounds, COURT_CLOSE_TIME, COURT_OPEN_TIME, intervalFor, intervalsOverlap, isWithinCourtHours, trainingConflicts, type CourtDuration, type TrainingSchedule } from './courtAvailability'

export const COURT_BOOKED_MESSAGE = 'This court is already booked for part of that time. Choose another time.'
export const COURT_TRAINING_MESSAGE = 'This court is used for training then. Choose another time.'
export const COURT_HOURS_MESSAGE = `Choose a start time that fits the court hours, ${COURT_OPEN_TIME}–${COURT_CLOSE_TIME}.`

function idOf(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isInteger(value)) return value
  if (typeof value === 'object' && value !== null && 'id' in value && typeof value.id === 'number') return value.id
  return undefined
}

function durationOf(value: unknown): CourtDuration {
  return value === '90' ? '90' : '60'
}

export const checkCourtAvailability: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  const timeSlotId = idOf(data.timeSlot ?? originalDoc?.timeSlot)
  if (!timeSlotId) return data

  const slot = await req.payload.findByID({
    collection: 'timeSlots',
    id: timeSlotId,
    depth: 0,
    req,
    overrideAccess: true,
    disableErrors: true,
  })
  if (!slot) return data

  const clinicId = idOf(slot.clinic)
  if (!clinicId) return data
  const clinic = await req.payload.findByID({
    collection: 'clinics',
    id: clinicId,
    depth: 0,
    req,
    overrideAccess: true,
    disableErrors: true,
  })
  if (!clinic || !/^(indoor|outdoor)-court-\d+$/.test(clinic.slug ?? '')) return data

  const start = new Date(slot.startsAt)
  const duration = durationOf(data.duration ?? originalDoc?.duration)
  const openingTime = clinic.startTime || COURT_OPEN_TIME
  const closingTime = clinic.endTime || COURT_CLOSE_TIME
  if (!isWithinCourtHours(start, duration, openingTime, closingTime)) {
    throw new APIError(`Choose a start time that fits the court hours, ${openingTime}–${closingTime}.`, 400)
  }

  // Every booking on this court uses the same lock, so overlapping start times cannot race.
  await lockTimeSlot(req, clinicId, 'clinics')

  const date = brusselsDateAt(start)
  const { start: dayStart, end: dayEnd } = brusselsDayBounds(date)
  const daySlots = await req.payload.find({
    collection: 'timeSlots',
    where: {
      and: [
        { clinic: { equals: clinicId } },
        { startsAt: { greater_than_equal: dayStart.toISOString() } },
        { startsAt: { less_than: dayEnd.toISOString() } },
      ],
    },
    depth: 0,
    limit: 1000,
    pagination: false,
    req,
    overrideAccess: true,
  })
  const slotStarts = new Map(daySlots.docs.map((daySlot) => [daySlot.id, new Date(daySlot.startsAt)]))
  const slotIds = daySlots.docs.map((daySlot) => daySlot.id)
  const bookings = slotIds.length === 0 ? { docs: [] } : await req.payload.find({
    collection: 'bookings',
    where: { timeSlot: { in: slotIds } },
    select: { timeSlot: true, duration: true },
    depth: 0,
    limit: 1000,
    pagination: false,
    req,
    overrideAccess: true,
  })

  const wanted = intervalFor(start, duration)
  for (const booking of bookings.docs) {
    if (operation === 'update' && booking.id === originalDoc?.id) continue
    const bookedSlotId = idOf(booking.timeSlot)
    const bookedStart = bookedSlotId ? slotStarts.get(bookedSlotId) : undefined
    if (bookedStart && intervalsOverlap(wanted, intervalFor(bookedStart, durationOf(booking.duration)))) {
      throw new APIError(COURT_BOOKED_MESSAGE, 400)
    }
  }

  const workshops = await req.payload.find({
    collection: 'workshops',
    select: { slug: true, day: true, startTime: true, endTime: true, latestEnd: true },
    depth: 0,
    limit: 100,
    pagination: false,
    req,
    overrideAccess: true,
  })
  const schedule = workshops.docs.flatMap((workshop): TrainingSchedule[] =>
    workshop.slug && workshop.day && workshop.startTime
      ? [{ slug: workshop.slug, day: workshop.day, startTime: workshop.startTime, endTime: workshop.endTime, latestEnd: workshop.latestEnd }]
      : [],
  )
  if (trainingConflicts(clinic.slug, date, start, duration, schedule)) {
    throw new APIError(COURT_TRAINING_MESSAGE, 400)
  }
  return data
}
