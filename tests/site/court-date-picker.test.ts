// @vitest-environment happy-dom
import { act, createElement as h } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CourtDatePicker } from '../../src/components/site/CourtDatePicker'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('court date picker', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  it('loads the newly selected date immediately and keeps a submit button as fallback', () => {
    const requestSubmit = vi.fn()
    act(() => root.render(h(CourtDatePicker, {
      clinic: 'indoor-court-1',
      today: '2026-12-01',
      selectedDate: '2026-12-02',
    })))

    const form = container.querySelector('form')
    const dateInput = container.querySelector<HTMLInputElement>('#booking-date')
    expect(form?.method).toBe('get')
    expect(form?.action).toContain('/clinics/indoor-court-1')
    expect(dateInput).not.toBeNull()
    if (!form || !dateInput) throw new Error('The date picker form did not render.')
    Object.defineProperty(form, 'requestSubmit', { value: requestSubmit })

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
      setValue?.call(dateInput, '2026-12-04')
      dateInput.dispatchEvent(new Event('input', { bubbles: true }))
      dateInput.dispatchEvent(new Event('change', { bubbles: true }))
    })

    expect(requestSubmit).toHaveBeenCalledOnce()
    expect(container.querySelector('button[type="submit"]')?.textContent).toBe('Show available times')
  })
})
