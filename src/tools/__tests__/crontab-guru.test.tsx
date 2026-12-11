import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CrontabGuruTool } from '../crontab-guru'

function parse(expression: string) {
  const input = screen.getByPlaceholderText('* * * * *')
  fireEvent.change(input, { target: { value: expression } })
  fireEvent.click(screen.getByRole('button', { name: 'Parse Expression' }))
}

// The description banner (the green box) of the parsed expression.
function description(): string {
  const breakdown = screen.getByText('Field Breakdown')
  const results = breakdown.closest('.space-y-4')
  return results?.firstElementChild?.firstElementChild?.textContent ?? ''
}

describe('CrontabGuruTool', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders the input, the format hint and the actions', () => {
    render(<CrontabGuruTool />)
    expect(screen.getByText('Cron Expression')).toBeInTheDocument()
    expect(screen.getByText('Format: minute hour day-of-month month day-of-week')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Parse Expression' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('links to the Cron Expression Parser as the fuller tool', () => {
    render(<CrontabGuruTool />)
    const link = screen.getByRole('link', { name: 'Open the Cron Expression Parser' })
    expect(link).toHaveAttribute('href', '/tools/cron-parser')
  })

  it('labels the common expressions with the parser descriptions', () => {
    render(<CrontabGuruTool />)
    expect(screen.getByText('Common Cron Expressions')).toBeInTheDocument()
    expect(screen.getByText('Every minute')).toBeInTheDocument()
    expect(screen.getByText('Every 5 minutes')).toBeInTheDocument()
    expect(screen.getByText('At the start of every hour')).toBeInTheDocument()
    expect(screen.getByText('At midnight every day')).toBeInTheDocument()
    expect(document.body.textContent).not.toContain('undefined')
  })

  it('describes simple schedules', () => {
    render(<CrontabGuruTool />)
    parse('*/15 * * * *')
    expect(description()).toBe('Every 15 minutes')
    parse('0 * * * *')
    expect(description()).toBe('At the start of every hour')
    parse('30 8 * * 1')
    expect(description()).toBe('at minute 30, at hour 8, on Monday')
  })

  it('names days and months given by name or as 7, never "on undefined"', () => {
    render(<CrontabGuruTool />)
    parse('0 0 * * 7')
    expect(description()).toBe('at minute 0, at hour 0, on Sunday')
    parse('0 9 * * MON-FRI')
    expect(description()).toBe('at minute 0, at hour 9, on weekdays 1-5')
    parse('0 0 1 JAN *')
    expect(description()).toBe('at minute 0, at hour 0, on day 1 of the month, in January')
    expect(document.body.textContent).not.toContain('undefined')
  })

  it('does not claim an AND of day-of-month and day-of-week (cron runs on either)', () => {
    render(<CrontabGuruTool />)
    parse('0 0 1 * 1')
    expect(description()).toBe('Runs according to schedule')
    expect(screen.getByText(/so cron runs on any day that matches the day of month or the day of week/)).toBeInTheDocument()
  })

  it('notes when a day field starting with * makes both fields required', () => {
    render(<CrontabGuruTool />)
    parse('0 0 */2 * 1')
    expect(screen.getByText(/runs only on days that match both the day of month and the day of week/)).toBeInTheDocument()
    // Odd-day Mondays after 2024-01-15 12:00 UTC: the 29th at local midnight comes first.
    expect(screen.getByText(new Date(2024, 0, 29).toISOString())).toBeInTheDocument()
  })

  it('shows no day note when only one day field is set', () => {
    render(<CrontabGuruTool />)
    parse('0 0 * * 1')
    expect(screen.queryByText(/day of month and the day of week|day of month or the day of week/)).toBeNull()
  })

  it('shows the normalized fields', () => {
    render(<CrontabGuruTool />)
    parse('0 9 * * MON-FRI')
    for (const label of ['minute', 'hour', 'day (month)', 'month', 'day (week)']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    expect(screen.getByText('1-5')).toBeInTheDocument()
  })

  it('lists the next five runs in UTC', () => {
    render(<CrontabGuruTool />)
    parse('*/15 * * * *')
    expect(screen.getByText('Next 5 Execution Times (UTC)')).toBeInTheDocument()
    for (const time of ['12:15', '12:30', '12:45', '13:00', '13:15']) {
      expect(screen.getByText(`2024-01-15T${time}:00.000Z`)).toBeInTheDocument()
    }
  })

  it('accepts the standard macros', () => {
    render(<CrontabGuruTool />)
    parse('@daily')
    expect(description()).toBe('At midnight every day')
    parse('@HOURLY')
    expect(description()).toBe('At the start of every hour')
  })

  it('requires exactly five fields', () => {
    render(<CrontabGuruTool />)
    parse('* * * *')
    expect(screen.getByText(/A crontab schedule has exactly 5 fields/)).toBeInTheDocument()
    parse('0 * * * * *')
    expect(screen.getByText(/A crontab schedule has exactly 5 fields/)).toBeInTheDocument()
    expect(screen.queryByText('Field Breakdown')).not.toBeInTheDocument()
  })

  it('rejects out-of-range values instead of describing them', () => {
    render(<CrontabGuruTool />)
    parse('60 * * * *')
    expect(screen.queryByText('Field Breakdown')).not.toBeInTheDocument()
    expect(screen.getByText(/60/)).toBeInTheDocument()
  })

  it('parses on Enter and from an example', () => {
    render(<CrontabGuruTool />)
    const input = screen.getByPlaceholderText('* * * * *')
    fireEvent.change(input, { target: { value: '*/5 * * * *' } })
    fireEvent.keyUp(input, { key: 'Enter' })
    expect(description()).toBe('Every 5 minutes')

    fireEvent.click(screen.getByText('0 0 1 * *'))
    expect(input).toHaveValue('0 0 1 * *')
    expect(description()).toBe('at minute 0, at hour 0, on day 1 of the month')
  })

  it('resets the input and the results', () => {
    render(<CrontabGuruTool />)
    parse('* * * * *')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByPlaceholderText('* * * * *')).toHaveValue('')
    expect(screen.queryByText('Field Breakdown')).not.toBeInTheDocument()
  })

  it('ignores empty input', () => {
    render(<CrontabGuruTool />)
    parse('   ')
    expect(screen.queryByText('Field Breakdown')).not.toBeInTheDocument()
    expect(screen.queryByText(/exactly 5 fields/)).not.toBeInTheDocument()
  })
})
