import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { bookTraining } from '../../src/app/(site)/workshops/[slug]/trainingActions'
import {
  MAX_TRAINING_PARTICIPANTS,
  TRAINING_CAPACITY_MESSAGE,
  TRAINING_GROUP_SIZE_MESSAGE,
  TRAINING_PARTICIPANT_COUNT_MESSAGE,
  trainingCapacity,
} from '../../src/lib/trainingCapacity'
import { getTestPayload, resetCollections } from '../setup/payload'
import { refuseUnlessThrowAwayTestDatabase } from '../setup/safety'

refuseUnlessThrowAwayTestDatabase()

const clean = ['trainingBookings', 'workshops']
const sessionDate = '2026-12-08T17:30:00.000Z'

describe('training booking capacity', () => {
  let payload: Payload
  let workshopId: number

  beforeAll(async () => {
    payload = await getTestPayload()
  })

  beforeEach(async () => {
    await resetCollections(clean)
    workshopId = (await payload.create({
      collection: 'workshops',
      data: {
        title: 'Padel basics',
        slug: 'padel-basics',
        level: 'beginner',
        day: 'Tuesday',
        startTime: '18:30',
        endTime: '20:00',
        price: 18,
        groupSize: MAX_TRAINING_PARTICIPANTS,
        summary: 'A test training.',
      },
    })).id
  })

  afterAll(() => resetCollections(clean))

  async function book(participants: number) {
    return payload.create({
      collection: 'trainingBookings',
      data: {
        workshop: workshopId,
        name: `Player ${participants}`,
        email: 'player@example.test',
        participants,
        sessionDate,
      },
      overrideAccess: true,
    })
  }

  it('lets separate bookings use exactly four places, but refuses a fifth', async () => {
    await book(2)
    await book(2)

    await expect(book(1)).rejects.toThrow(TRAINING_CAPACITY_MESSAGE)
  })

  it('refuses workshop settings and individual booking requests above four', async () => {
    await expect(payload.update({
      collection: 'workshops',
      id: workshopId,
      data: { groupSize: 5 },
    })).rejects.toThrow(TRAINING_GROUP_SIZE_MESSAGE)

    await expect(book(5)).rejects.toThrow(TRAINING_PARTICIPANT_COUNT_MESSAGE)
  })

  it('refuses a booking that would take a partially filled session above four', async () => {
    await book(3)

    await expect(book(2)).rejects.toThrow(TRAINING_CAPACITY_MESSAGE)
  })

  it('refuses a single request for more than four participants in the server action', async () => {
    const formData = new FormData()
    formData.set('workshop', 'padel-basics')
    formData.set('name', 'Player')
    formData.set('email', 'player@example.test')
    formData.set('participants', '5')
    formData.set('sessionDate', sessionDate)

    await expect(bookTraining(null, formData)).resolves.toEqual({
      ok: false,
      message: TRAINING_PARTICIPANT_COUNT_MESSAGE,
    })
  })

  it('caps legacy workshop sizes at four for the page and booking options', () => {
    expect(trainingCapacity(12)).toBe(MAX_TRAINING_PARTICIPANTS)
  })
})
