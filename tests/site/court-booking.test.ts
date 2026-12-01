import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { renderToStaticMarkup } from 'react-dom/server'
import { addCalendarDays, brusselsDateAt, brusselsInstant } from '../../src/tasks/book-slot/courtAvailability'
import ClinicPage from '../../src/app/(site)/clinics/[slug]/page'
import { getTestPayload, resetCollections } from '../setup/payload'
import { refuseUnlessThrowAwayTestDatabase } from '../setup/safety'

refuseUnlessThrowAwayTestDatabase()

const clean = ['bookings', 'timeSlots', 'clinics', 'workshops']

async function nextDateFor(day: string): Promise<string> {
  let date = addCalendarDays(brusselsDateAt(new Date()), 1)
  while (new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Brussels', weekday: 'long' }).format(brusselsInstant(date, '12:00')) !== day) {
    date = addCalendarDays(date, 1)
  }
  return date
}

describe('server-side padel court availability', () => {
  let payload: Payload
  let courtId: number

  beforeAll(async () => {
    payload = await getTestPayload()
  })

  beforeEach(async () => {
    await resetCollections(clean)
    courtId = (await payload.create({
      collection: 'clinics',
      data: {
        name: 'Indoor Court 1',
        slug: 'indoor-court-1',
        day: 'Monday',
        startTime: '08:00',
        endTime: '22:00',
        summary: 'A test court.',
      },
    })).id
  })

  afterAll(() => resetCollections(clean))

  async function slot(date: string, time: string) {
    return payload.create({
      collection: 'timeSlots',
      data: { clinic: courtId, startsAt: brusselsInstant(date, time).toISOString(), places: 1 },
    })
  }

  it('refuses a second booking that overlaps a saved 90-minute reservation', async () => {
    const date = await nextDateFor('Wednesday')
    const first = await slot(date, '10:00')
    const overlapping = await slot(date, '11:00')
    await payload.create({
      collection: 'bookings',
      data: { timeSlot: first.id, name: 'First Player', email: 'first@example.test', duration: '90' },
      overrideAccess: true,
    })

    await expect(payload.create({
      collection: 'bookings',
      data: { timeSlot: overlapping.id, name: 'Second Player', email: 'second@example.test', duration: '60' },
      overrideAccess: true,
    })).rejects.toThrow('This court is already booked for part of that time.')
  })

  it('refuses a reservation that overlaps the assigned weekly training', async () => {
    const date = await nextDateFor('Tuesday')
    await payload.create({
      collection: 'workshops',
      data: {
        title: 'Padel basics',
        slug: 'padel-basics',
        level: 'beginner',
        day: 'Tuesday',
        startTime: '18:30',
        endTime: '20:00',
        price: 18,
        groupSize: 4,
        summary: 'A test training.',
      },
      overrideAccess: true,
    })
    const overlapping = await slot(date, '18:00')

    await expect(payload.create({
      collection: 'bookings',
      data: { timeSlot: overlapping.id, name: 'Player', email: 'player@example.test', duration: '60' },
      overrideAccess: true,
    })).rejects.toThrow('This court is used for training then.')
  })

  it('does not apply the training block to another court', async () => {
    const otherCourtId = (await payload.create({
      collection: 'clinics',
      data: {
        name: 'Outdoor Court 1',
        slug: 'outdoor-court-1',
        day: 'Monday',
        startTime: '08:00',
        endTime: '22:00',
        summary: 'Another test court.',
      },
    })).id
    const date = await nextDateFor('Tuesday')
    const otherSlot = await payload.create({
      collection: 'timeSlots',
      data: { clinic: otherCourtId, startsAt: brusselsInstant(date, '18:00').toISOString(), places: 1 },
    })
    await payload.create({
      collection: 'workshops',
      data: {
        title: 'Padel basics',
        slug: 'padel-basics',
        level: 'beginner',
        day: 'Tuesday',
        startTime: '18:30',
        endTime: '20:00',
        price: 18,
        groupSize: 4,
        summary: 'A test training.',
      },
      overrideAccess: true,
    })

    await expect(payload.create({
      collection: 'bookings',
      data: { timeSlot: otherSlot.id, name: 'Player', email: 'player@example.test', duration: '60' },
      overrideAccess: true,
      depth: 0,
    })).resolves.toMatchObject({ timeSlot: otherSlot.id })
  })

  it('creates visible start times for a selected weekday that was not seeded', async () => {
    const date = await nextDateFor('Sunday')
    const html = renderToStaticMarkup(await ClinicPage({
      params: Promise.resolve({ slug: 'indoor-court-1' }),
      searchParams: Promise.resolve({ date }),
    }))

    expect(html).toContain(`value="${date}"`)
    expect(html.match(/name="timeSlot"/g)).toHaveLength(27)
    expect((await payload.count({ collection: 'timeSlots', where: { clinic: { equals: courtId } } })).totalDocs).toBe(27)
  })

  it('keeps the assigned training unavailable after choosing its weekday', async () => {
    const date = await nextDateFor('Tuesday')
    await payload.create({
      collection: 'workshops',
      data: {
        title: 'Padel basics',
        slug: 'padel-basics',
        level: 'beginner',
        day: 'Tuesday',
        startTime: '18:30',
        endTime: '20:00',
        price: 18,
        groupSize: 4,
        summary: 'A test training.',
      },
      overrideAccess: true,
    })

    const html = renderToStaticMarkup(await ClinicPage({
      params: Promise.resolve({ slug: 'indoor-court-1' }),
      searchParams: Promise.resolve({ date }),
    }))

    expect(html).toContain(`value="${date}"`)
    expect(html).toContain('>Training<')
  })
})
