'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type CourtDatePickerProps = {
  clinic: string
  today: string
  selectedDate: string
}

export function CourtDatePicker({ clinic, today, selectedDate }: CourtDatePickerProps) {
  return (
    <form method="get" action={`/clinics/${encodeURIComponent(clinic)}`} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <div className="grid gap-2">
        <Label htmlFor="booking-date">Choose a date</Label>
        <Input
          id="booking-date"
          name="date"
          type="date"
          min={today}
          defaultValue={selectedDate}
          required
          aria-describedby="booking-date-help"
          onChange={(event) => {
            if (event.currentTarget.value) event.currentTarget.form?.requestSubmit()
          }}
        />
        <p id="booking-date-help" className="text-sm text-ink-soft">
          Available times update when you choose a date. If they do not, use the button.
        </p>
      </div>
      <Button type="submit" variant="secondary">Show available times</Button>
    </form>
  )
}
