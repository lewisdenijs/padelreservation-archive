import { describe, expect, it } from 'vitest'
import {
  addCalendarDays,
  brusselsDateAt,
  brusselsDayBounds,
  brusselsInstant,
  courtStartTimes,
  intervalFor,
  intervalsOverlap,
  isWithinCourtHours,
  trainingConflicts,
  type TrainingSchedule,
} from '../../src/tasks/book-slot/courtAvailability'

const trainings: TrainingSchedule[] = [
  { slug: 'padel-basics', day: 'Tuesday', startTime: '18:30', endTime: '20:00' },
  { slug: 'doubles-tactics', day: 'Saturday', startTime: '10:00' },
  { slug: 'advanced-volley', day: 'Saturday', startTime: '13:00', latestEnd: '15:00' },
]

describe('court dates and local time', () => {
  it('offers every weekday with 30-minute start times from 08:00 through 21:00', () => {
    let date = '2026-12-07'
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    for (const expected of weekdays) {
      expect(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Brussels', weekday: 'long' }).format(brusselsInstant(date, '12:00'))).toBe(expected)
      date = addCalendarDays(date, 1)
    }

    expect(courtStartTimes()).toHaveLength(27)
    expect(courtStartTimes()[0]).toBe('08:00')
    expect(courtStartTimes().at(-1)).toBe('21:00')
  })

  it('converts Brussels opening times and day bounds through both daylight-saving changes', () => {
    const springStart = brusselsInstant('2026-03-29', '08:00')
    const autumnStart = brusselsInstant('2026-10-25', '08:00')
    expect(springStart.toISOString()).toBe('2026-03-29T06:00:00.000Z')
    expect(autumnStart.toISOString()).toBe('2026-10-25T07:00:00.000Z')
    expect(brusselsDateAt(springStart)).toBe('2026-03-29')
    expect((brusselsDayBounds('2026-03-29').end.getTime() - brusselsDayBounds('2026-03-29').start.getTime()) / 3_600_000).toBe(23)
    expect((brusselsDayBounds('2026-10-25').end.getTime() - brusselsDayBounds('2026-10-25').start.getTime()) / 3_600_000).toBe(25)
  })
})

describe('training and reservation intervals', () => {
  it('blocks only the assigned court and only when the full reservation overlaps a training', () => {
    const tuesday18 = brusselsInstant('2026-12-08', '18:00')
    const tuesday1730 = brusselsInstant('2026-12-08', '17:30')
    expect(trainingConflicts('indoor-court-1', '2026-12-08', tuesday18, '60', trainings)).toBe(true)
    expect(trainingConflicts('indoor-court-1', '2026-12-08', tuesday1730, '60', trainings)).toBe(false)
    expect(trainingConflicts('outdoor-court-1', '2026-12-08', tuesday18, '90', trainings)).toBe(false)
  })

  it('uses the scheduled end or the 90-minute default for training without an end time', () => {
    expect(trainingConflicts('indoor-court-2', '2026-12-12', brusselsInstant('2026-12-12', '11:00'), '60', trainings)).toBe(true)
    expect(trainingConflicts('indoor-court-2', '2026-12-12', brusselsInstant('2026-12-12', '11:30'), '60', trainings)).toBe(false)
    expect(trainingConflicts('indoor-court-3', '2026-12-12', brusselsInstant('2026-12-12', '14:30'), '60', trainings)).toBe(true)
    expect(trainingConflicts('indoor-court-3', '2026-12-12', brusselsInstant('2026-12-12', '15:00'), '60', trainings)).toBe(false)
  })

  it('treats a 90-minute reservation as unavailable across the entire interval and respects closing time', () => {
    const existing = intervalFor(brusselsInstant('2026-12-07', '10:00'), '90')
    expect(intervalsOverlap(existing, intervalFor(brusselsInstant('2026-12-07', '11:00'), '60'))).toBe(true)
    expect(intervalsOverlap(existing, intervalFor(brusselsInstant('2026-12-07', '11:30'), '60'))).toBe(false)
    expect(isWithinCourtHours(brusselsInstant('2026-12-07', '21:00'), '60')).toBe(true)
    expect(isWithinCourtHours(brusselsInstant('2026-12-07', '21:00'), '90')).toBe(false)
    expect(isWithinCourtHours(brusselsInstant('2026-12-07', '20:30'), '90')).toBe(true)
  })

  it('uses per-court opening and closing times instead of shared defaults', () => {
    const starts = courtStartTimes('09:30', '18:30')
    expect(starts[0]).toBe('09:30')
    expect(starts.at(-1)).toBe('17:30')
    expect(isWithinCourtHours(brusselsInstant('2026-12-07', '09:00'), '60', '09:30', '18:30')).toBe(false)
    expect(isWithinCourtHours(brusselsInstant('2026-12-07', '17:30'), '60', '09:30', '18:30')).toBe(true)
  })
})
