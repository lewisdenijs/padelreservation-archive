'use server'

import { APIError } from 'payload'
import { getPayload } from 'payload'
import {
  MAX_TRAINING_PARTICIPANTS,
  TRAINING_CAPACITY_MESSAGE,
  TRAINING_PARTICIPANT_COUNT_MESSAGE,
  trainingCapacity,
} from '@/lib/trainingCapacity'
import config from '@/payload.config'

export type TrainingBookingResult = {
  ok: boolean
  message: string
}

export async function bookTraining(_previous: TrainingBookingResult | null, formData: FormData): Promise<TrainingBookingResult> {
  const workshopSlug = String(formData.get('workshop') ?? '')
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const participants = Number(formData.get('participants'))
  const sessionDate = String(formData.get('sessionDate') ?? '')

  if (!workshopSlug || !name || !email || !sessionDate) {
    return { ok: false, message: 'Please check the training, date, name, e-mail and number of participants.' }
  }
  if (!Number.isInteger(participants) || participants < 1 || participants > MAX_TRAINING_PARTICIPANTS) {
    return { ok: false, message: TRAINING_PARTICIPANT_COUNT_MESSAGE }
  }

  const payload = await getPayload({ config })
  const workshop = (await payload.find({
    collection: 'workshops',
    where: { slug: { equals: workshopSlug } },
    limit: 1,
  })).docs[0]

  if (!workshop) return { ok: false, message: 'This training is no longer available.' }

  const date = new Date(sessionDate)
  if (Number.isNaN(date.getTime()) || date <= new Date()) {
    return { ok: false, message: 'Choose a future session date and time.' }
  }

  const wantedDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(String(workshop.day))
  const actualDay = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Brussels', weekday: 'long' }).format(date)
  const actualTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Brussels',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)

  if (wantedDay < 0 || actualDay !== String(workshop.day) || actualTime !== String(workshop.startTime)) {
    return { ok: false, message: `This training is only available on ${workshop.day} at ${workshop.startTime}.` }
  }

  const existing = await payload.find({
    collection: 'trainingBookings',
    where: {
      and: [
        { workshop: { equals: workshop.id } },
        { sessionDate: { equals: date.toISOString() } },
      ],
    },
    pagination: false,
    overrideAccess: true,
  })
  const alreadyBooked = existing.docs.reduce((sum, booking) => sum + Number(booking.participants || 0), 0)
  if (alreadyBooked + participants > trainingCapacity(Number(workshop.groupSize))) {
    return { ok: false, message: TRAINING_CAPACITY_MESSAGE }
  }

  try {
    await payload.create({
      collection: 'trainingBookings',
      data: {
        workshop: workshop.id,
        name,
        email,
        participants,
        sessionDate: date.toISOString(),
      },
      overrideAccess: true,
    })
  } catch (error) {
    if (error instanceof APIError && error.message === TRAINING_CAPACITY_MESSAGE) {
      return { ok: false, message: TRAINING_CAPACITY_MESSAGE }
    }
    throw error
  }

  return { ok: true, message: `Your place on ${workshop.title} is booked for ${participants} participant${participants === 1 ? '' : 's'}.` }
}
