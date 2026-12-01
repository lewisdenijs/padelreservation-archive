import type { CollectionBeforeChangeHook } from 'payload'
import { APIError } from 'payload'
import { lockTimeSlot } from '@/lib/slotLock'
import {
  MAX_TRAINING_PARTICIPANTS,
  TRAINING_CAPACITY_MESSAGE,
  TRAINING_GROUP_SIZE_MESSAGE,
  TRAINING_PARTICIPANT_COUNT_MESSAGE,
  trainingCapacity,
} from '@/lib/trainingCapacity'

export const checkTrainingGroupSize: CollectionBeforeChangeHook = async ({ data, originalDoc }) => {
  const value = data.groupSize ?? originalDoc?.groupSize
  if (value === undefined || value === null) return data
  const groupSize = Number(value)
  if (!Number.isInteger(groupSize) || groupSize < 1 || groupSize > MAX_TRAINING_PARTICIPANTS) {
    throw new APIError(TRAINING_GROUP_SIZE_MESSAGE, 400)
  }
  return data
}

function relationshipId(value: unknown): number | string | undefined {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = value.id
    if (typeof id === 'number' || typeof id === 'string') return id
  }
  return undefined
}

export const checkTrainingBookingCapacity: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  const workshopId = relationshipId(data.workshop ?? originalDoc?.workshop)
  const selectedDate = data.sessionDate ?? originalDoc?.sessionDate
  if (!workshopId || !selectedDate) return data

  const sessionDate = selectedDate instanceof Date ? selectedDate : new Date(String(selectedDate))
  if (Number.isNaN(sessionDate.getTime())) {
    throw new APIError('Choose a valid training session.', 400)
  }

  const participants = Number(data.participants ?? originalDoc?.participants)
  if (!Number.isInteger(participants) || participants < 1 || participants > MAX_TRAINING_PARTICIPANTS) {
    throw new APIError(TRAINING_PARTICIPANT_COUNT_MESSAGE, 400)
  }

  // Locking the workshop makes concurrent bookings for the same training wait before counting places.
  await lockTimeSlot(req, workshopId, 'workshops')
  const workshop = await req.payload.findByID({
    collection: 'workshops',
    id: workshopId,
    depth: 0,
    req,
    overrideAccess: true,
    disableErrors: true,
  })
  if (!workshop) throw new APIError('This training is no longer available.', 400)

  const existing = await req.payload.find({
    collection: 'trainingBookings',
    where: {
      and: [
        { workshop: { equals: workshopId } },
        { sessionDate: { equals: sessionDate.toISOString() } },
      ],
    },
    depth: 0,
    limit: 1000,
    pagination: false,
    req,
    overrideAccess: true,
  })
  const alreadyBooked = existing.docs.reduce((sum, booking) => {
    if (operation === 'update' && booking.id === originalDoc?.id) return sum
    return sum + Number(booking.participants || 0)
  }, 0)

  if (alreadyBooked + participants > trainingCapacity(Number(workshop.groupSize))) {
    throw new APIError(TRAINING_CAPACITY_MESSAGE, 400)
  }
  return data
}
