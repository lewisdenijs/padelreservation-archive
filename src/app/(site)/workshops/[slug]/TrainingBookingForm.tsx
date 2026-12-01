'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { MADE_UP_DATA_NOTICE } from '@/content/campus-cycle'
import { Notice } from '@/components/site/Notice'
import { trainingCapacity } from '@/lib/trainingCapacity'
import { bookTraining } from './trainingActions'

type Props = {
  workshopSlug: string
  workshopTitle: string
  day: string
  startTime: string
  endTime?: string | null
  latestEnd?: string | null
  groupSize: number
}

function dayIndex(day: string): number {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(day)
}

export function TrainingBookingForm({ workshopSlug, workshopTitle, day, startTime, endTime, latestEnd, groupSize }: Props) {
  const [result, action] = useActionState(bookTraining, null)
  const participantLimit = trainingCapacity(groupSize)

  const sessions: string[] = []
  const wantedDay = dayIndex(day)
  const today = new Date()
  for (let i = 0; i < 8; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    if (date.getDay() !== wantedDay) continue
    const [hours, minutes] = startTime.split(':').map(Number)
    date.setHours(hours, minutes, 0, 0)
    if (date <= new Date()) continue
    sessions.push(date.toISOString())
  }

  return (
    <section aria-labelledby="training-booking" className="framed grid gap-5 p-5 offset-purple sm:p-8">
      <h2 id="training-booking" className="text-2xl">Book this training</h2>
      {result?.ok ? (
        <div role="status" className="rounded-frame bg-success-wash p-4 font-semibold text-ink">
          {result.message}
        </div>
      ) : (
        <form action={action} className="grid gap-5">
          <input type="hidden" name="workshop" value={workshopSlug} />
          {result && <p role="alert" className="rounded-frame bg-error-wash p-4">{result.message}</p>}
          <Notice>
            <p>{MADE_UP_DATA_NOTICE}</p>
          </Notice>

          {sessions.length > 0 ? (
            <div className="grid gap-2">
              <Label htmlFor="sessionDate">Available session</Label>
              <NativeSelect id="sessionDate" name="sessionDate" required>
                {sessions.map((session) => (
                  <NativeSelectOption key={session} value={session}>
                    {new Intl.DateTimeFormat('en-GB', {
                      timeZone: 'Europe/Brussels',
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit',
                      hourCycle: 'h23',
                    }).format(new Date(session))}
                    {endTime ? ` - ${endTime}` : latestEnd ? ` - ends by ${latestEnd}` : ''}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          ) : (
            <p className="rounded-frame bg-warning-wash p-4">No upcoming sessions are available for this training.</p>
          )}

          <div className="grid gap-2">
            <Label htmlFor="name">Your name</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">E-mail address</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="participants">Number of participants</Label>
            <NativeSelect id="participants" name="participants" required>
              {Array.from({ length: participantLimit }, (_, index) => index + 1).map((number) => (
                <NativeSelectOption key={number} value={String(number)}>{number}</NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          {sessions.length > 0 && <Button type="submit">Book {workshopTitle}</Button>}
        </form>
      )}
    </section>
  )
}
