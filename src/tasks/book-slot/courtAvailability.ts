import { SITE_TIME_ZONE } from '@/lib/format'
import { CAMPUS_CYCLE } from '@/content/campus-cycle'

export const COURT_DURATIONS = ['60', '90'] as const
export type CourtDuration = (typeof COURT_DURATIONS)[number]
export type CourtInterval = { start: Date; end: Date }
export type TrainingSchedule = {
  slug: string
  day: string
  startTime: string
  endTime?: string | null
  latestEnd?: string | null
}

export const COURT_OPEN_TIME = CAMPUS_CYCLE.clinicDefaults.startTime
export const COURT_CLOSE_TIME = CAMPUS_CYCLE.clinicDefaults.endTime
export const TRAINING_DEFAULT_MINUTES = 90

const trainingCourts = new Map<string, string>(CAMPUS_CYCLE.workshops.map((workshop) => [workshop.slug, workshop.courtSlug]))

function dateParts(date: string): [number, number, number] | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const [year, month, day] = date.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return null
  return [year, month, day]
}

export function isBrusselsDate(date: string): boolean {
  return dateParts(date) !== null
}

export function brusselsDateAt(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

export function addCalendarDays(date: string, days: number): string {
  const parts = dateParts(date)
  if (!parts) throw new Error(`Invalid Brussels calendar date: ${date}`)
  const value = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days))
  return value.toISOString().slice(0, 10)
}

function brusselsParts(instant: Date): { year: number; month: number; day: number; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute') }
}

/** Turns a Brussels wall-clock time into UTC without assuming a fixed daylight-saving offset. */
export function brusselsInstant(date: string, time: string): Date {
  const parts = dateParts(date)
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  if (!parts || !match) throw new Error(`Invalid Brussels date or time: ${date} ${time}`)
  const wanted = Date.UTC(parts[0], parts[1] - 1, parts[2], Number(match[1]), Number(match[2]))
  let guess = wanted
  for (let attempt = 0; attempt < 4; attempt++) {
    const actual = brusselsParts(new Date(guess))
    const represented = Date.UTC(actual.year, actual.month - 1, actual.day, actual.hour, actual.minute)
    const difference = wanted - represented
    if (difference === 0) break
    guess += difference
  }
  return new Date(guess)
}

export function courtStartTimes(
  openTime: string = COURT_OPEN_TIME,
  closeTime: string = COURT_CLOSE_TIME,
): string[] {
  const result: string[] = []
  const firstMinute = Number(openTime.slice(0, 2)) * 60 + Number(openTime.slice(3))
  const lastMinute = Number(closeTime.slice(0, 2)) * 60 + Number(closeTime.slice(3))
  for (let minute = firstMinute; minute <= lastMinute - 60; minute += CAMPUS_CYCLE.clinicDefaults.slotMinutes) {
    result.push(`${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`)
  }
  return result
}

export function intervalFor(start: Date, duration: CourtDuration): CourtInterval {
  return { start, end: new Date(start.getTime() + Number(duration) * 60_000) }
}

export function intervalsOverlap(first: CourtInterval, second: CourtInterval): boolean {
  return first.start < second.end && second.start < first.end
}

export function isWithinCourtHours(
  start: Date,
  duration: CourtDuration,
  openTime: string = COURT_OPEN_TIME,
  closeTime: string = COURT_CLOSE_TIME,
): boolean {
  const localStart = brusselsParts(start)
  const localEnd = brusselsParts(new Date(start.getTime() + Number(duration) * 60_000))
  const startMinutes = localStart.hour * 60 + localStart.minute
  const endMinutes = localEnd.hour * 60 + localEnd.minute
  const firstMinute = Number(openTime.slice(0, 2)) * 60 + Number(openTime.slice(3))
  const lastMinute = Number(closeTime.slice(0, 2)) * 60 + Number(closeTime.slice(3))
  return start.getUTCSeconds() === 0 && start.getUTCMilliseconds() === 0 &&
    startMinutes >= firstMinute && (startMinutes - firstMinute) % CAMPUS_CYCLE.clinicDefaults.slotMinutes === 0 &&
    endMinutes <= lastMinute &&
    localStart.year === localEnd.year && localStart.month === localEnd.month && localStart.day === localEnd.day
}

export function brusselsDayBounds(date: string): { start: Date; end: Date } {
  const nextDate = addCalendarDays(date, 1)
  return { start: brusselsInstant(date, '00:00'), end: brusselsInstant(nextDate, '00:00') }
}

function trainingInterval(date: string, training: TrainingSchedule): CourtInterval | null {
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: SITE_TIME_ZONE, weekday: 'long' })
    .format(brusselsInstant(date, '12:00'))
  if (training.day !== weekday || !trainingCourts.has(training.slug)) return null

  const start = brusselsInstant(date, training.startTime)
  const endTime = training.endTime || training.latestEnd
  if (!endTime) return { start, end: new Date(start.getTime() + TRAINING_DEFAULT_MINUTES * 60_000) }

  let end = brusselsInstant(date, endTime)
  if (end <= start) end = new Date(end.getTime() + 24 * 60 * 60_000)
  return { start, end }
}

export function trainingConflicts(
  clinicSlug: string,
  date: string,
  start: Date,
  duration: CourtDuration,
  trainings: TrainingSchedule[],
): boolean {
  const courtInterval = intervalFor(start, duration)
  return trainings.some((training) => {
    if (trainingCourts.get(training.slug) !== clinicSlug) return false
    const lesson = trainingInterval(date, training)
    return lesson ? intervalsOverlap(courtInterval, lesson) : false
  })
}
