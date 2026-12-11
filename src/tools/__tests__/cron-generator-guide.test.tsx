import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CronGeneratorTool } from '../cron-generator'

// Pins every expression and description quoted in src/guides/en/cron-generator.tsx.

const FIELDS = ['minute', 'hour', 'dayOfMonth', 'month', 'dayOfWeek'] as const
type Field = (typeof FIELDS)[number]

function build(values: Partial<Record<Field, string>>) {
  render(<CronGeneratorTool />)
  const selects = screen.getAllByRole('combobox')
  FIELDS.forEach((field, index) => {
    const value = values[field]
    if (value !== undefined) fireEvent.change(selects[index], { target: { value } })
  })
}

function expression(): string {
  const input = document.querySelector('input[readonly]') as HTMLInputElement
  return input.value
}

// Intl may separate the time and AM/PM with a narrow no-break space.
function description(): string {
  const label = screen.getByText('Human-Readable Description')
  const text = label.parentElement?.querySelector('p')?.textContent ?? ''
  return text.replace(/\u202f/g, ' ')
}

describe('cron generator guide examples', () => {
  it('starts at every minute', () => {
    build({})
    expect(expression()).toBe('* * * * *')
    expect(description()).toBe('Every minute')
  })

  it('weekday preset', () => {
    render(<CronGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Every weekday at 9 AM' }))
    expect(expression()).toBe('0 9 * * 1-5')
    expect(description()).toBe('At minute 0, at 9:00 AM, on weekdays')
  })

  it('shows six presets', () => {
    render(<CronGeneratorTool />)
    for (const name of [
      'Every minute',
      'Every hour',
      'Every day at midnight',
      'Every day at noon',
      'Every Monday at 9 AM',
      'Every weekday at 9 AM',
    ]) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: 'Every 5 minutes' })).not.toBeInTheDocument()
  })

  it('every 30 minutes', () => {
    build({ minute: '*/30' })
    expect(expression()).toBe('*/30 * * * *')
    expect(description()).toBe('Every 30 minutes')
  })

  it('minute 30 every 2 hours', () => {
    build({ minute: '30', hour: '*/2' })
    expect(expression()).toBe('30 */2 * * *')
    expect(description()).toBe('At minute 30, every 2 hours')
  })

  it('new year midnight', () => {
    build({ minute: '0', hour: '0', dayOfMonth: '1', month: '1' })
    expect(expression()).toBe('0 0 1 1 *')
    expect(description()).toBe('At minute 0, at 12:00 AM, on day 1 of the month, in January')
  })

  it('weekends at 10', () => {
    build({ minute: '0', hour: '10', dayOfWeek: '0,6' })
    expect(expression()).toBe('0 10 * * 0,6')
    expect(description()).toBe('At minute 0, at 10:00 AM, on weekends')
  })

  it('every 15 minutes in hour 9 names the window', () => {
    build({ minute: '*/15', hour: '9' })
    expect(expression()).toBe('*/15 9 * * *')
    expect(description()).toBe('Every 15 minutes, from 9:00 AM to 9:45 AM')
  })

  it('every minute in hour 9', () => {
    build({ hour: '9' })
    expect(expression()).toBe('* 9 * * *')
    expect(description()).toBe('Every minute, from 9:00 AM to 9:59 AM')
  })

  it('a fixed minute and hour stay a single time', () => {
    build({ minute: '0', hour: '9' })
    expect(expression()).toBe('0 9 * * *')
    expect(description()).toBe('At minute 0, at 9:00 AM')
  })

  it('a step minute with a step hour', () => {
    build({ minute: '*/15', hour: '*/2' })
    expect(expression()).toBe('*/15 */2 * * *')
    expect(description()).toBe('Every 15 minutes, every 2 hours')
  })

  it('every 30 minutes at midnight hour', () => {
    build({ minute: '*/30', hour: '0' })
    expect(expression()).toBe('*/30 0 * * *')
    expect(description()).toBe('Every 30 minutes, from 12:00 AM to 12:30 AM')
  })

  it('day of month and day of week together read as either', () => {
    build({ minute: '0', hour: '0', dayOfMonth: '15', dayOfWeek: '1' })
    expect(expression()).toBe('0 0 15 * 1')
    expect(description()).toBe('At minute 0, at 12:00 AM, on day 15 of the month or on Monday')
  })

  it('either day rule keeps the month', () => {
    build({ minute: '0', hour: '9', dayOfMonth: '1', month: '1', dayOfWeek: '1-5' })
    expect(expression()).toBe('0 9 1 1 1-5')
    expect(description()).toBe('At minute 0, at 9:00 AM, on day 1 of the month or on weekdays, in January')
  })

  it('reset returns to every minute', () => {
    build({ minute: '0', hour: '9' })
    fireEvent.click(screen.getByRole('button', { name: 'Reset to Default' }))
    expect(expression()).toBe('* * * * *')
  })
})
