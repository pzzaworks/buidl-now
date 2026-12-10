import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { CronParserTool } from '../cron-parser'
import { describeCron, parseCron, type CronDescriptionKey, type CronDescriptionTranslator } from '@/lib/cron'
import messages from '@/i18n/messages/en.json'

// Ensure cleanup after each test
afterEach(() => {
  cleanup()
})

// Helper to get input
const getInputs = () => {
  const inputs = screen.getAllByRole('textbox') as HTMLInputElement[]
  // First input is usually the cron expression
  return {
    cronInput: document.querySelector('input[placeholder="*/5 * * * *"]') as HTMLInputElement
  }
}

// Helper to get output textarea (readonly)
const getOutputTextarea = () => {
  const textareas = screen.getAllByRole('textbox')
  return textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
}

describe('CronParserTool', () => {
  it('renders without crashing', () => {
    render(<CronParserTool />)
    expect(screen.getByText('Cron Expression')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Parse Expression/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('displays placeholder for cron input', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    expect(cronInput).toBeTruthy()
    expect(cronInput.placeholder).toBe('*/5 * * * *')
  })

  it('displays common presets', () => {
    render(<CronParserTool />)
    expect(screen.getByRole('button', { name: 'Every minute' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Every 5 minutes' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Every hour' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Every day at midnight' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Every Monday at 9am' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Every month on 1st' })).toBeInTheDocument()
  })

  it('sets expression when preset is clicked', () => {
    render(<CronParserTool />)
    const preset = screen.getByRole('button', { name: 'Every 5 minutes' })

    fireEvent.click(preset)

    const { cronInput } = getInputs()
    expect(cronInput.value).toBe('*/5 * * * *')
  })

  it('parses valid cron expression and shows next executions', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: '0 * * * *' } })
    fireEvent.click(parseButton)

    expect(screen.getByText('Next Execution Times (UTC)')).toBeInTheDocument()
    expect(screen.getByText('Human-readable description')).toBeInTheDocument()
  })

  it('shows human-readable description for every minute', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: '* * * * *' } })
    fireEvent.click(parseButton)

    // There are two "Every minute" texts - the preset button and the description
    const everyMinuteTexts = screen.getAllByText('Every minute')
    expect(everyMinuteTexts.length).toBeGreaterThanOrEqual(2)
  })

  it('shows human-readable description for midnight', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: '0 0 * * *' } })
    fireEvent.click(parseButton)

    expect(screen.getByText('At midnight every day')).toBeInTheDocument()
  })

  it('shows human-readable description for hourly', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: '0 * * * *' } })
    fireEvent.click(parseButton)

    expect(screen.getByText('At the start of every hour')).toBeInTheDocument()
  })

  it('shows error for invalid cron expression', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: 'invalid cron' } })
    fireEvent.click(parseButton)

    // Should show an error message
    const errorElement = document.querySelector('.text-\\[var\\(--color-red-500\\)\\]')
    expect(errorElement).toBeTruthy()
  })

  it('shows error when parsing empty input', () => {
    render(<CronParserTool />)
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.click(parseButton)

    expect(screen.getByText('Please enter a cron expression')).toBeInTheDocument()
  })

  it('allows setting number of executions to show', () => {
    render(<CronParserTool />)
    expect(screen.getByText('Number of executions to show')).toBeInTheDocument()

    const numInput = screen.getByDisplayValue('5') as HTMLInputElement
    fireEvent.change(numInput, { target: { value: '10' } })

    expect(numInput.value).toBe('10')
  })

  it('resets all fields when reset button is clicked', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: '0 * * * *' } })
    fireEvent.click(parseButton)

    expect(screen.getByText('Next Execution Times (UTC)')).toBeInTheDocument()

    const resetButton = screen.getByRole('button', { name: 'Reset' })
    fireEvent.click(resetButton)

    expect(cronInput.value).toBe('')
    expect(screen.queryByText('Next Execution Times (UTC)')).not.toBeInTheDocument()
    expect(screen.queryByText('Human-readable description')).not.toBeInTheDocument()
  })

  it('displays field reference section', () => {
    render(<CronParserTool />)
    expect(screen.getByText('Field Reference')).toBeInTheDocument()
    expect(screen.getByText('Minute')).toBeInTheDocument()
    expect(screen.getByText('Hour')).toBeInTheDocument()
    expect(screen.getByText('Day')).toBeInTheDocument()
    expect(screen.getByText('Month')).toBeInTheDocument()
    expect(screen.getByText('Weekday')).toBeInTheDocument()
  })

  it('displays valid ranges in field reference', () => {
    render(<CronParserTool />)
    expect(screen.getByText('0-59')).toBeInTheDocument()
    expect(screen.getByText('0-23')).toBeInTheDocument()
    expect(screen.getByText('1-31')).toBeInTheDocument()
    expect(screen.getByText('1-12')).toBeInTheDocument()
    expect(screen.getByText('0-6')).toBeInTheDocument()
  })

  it('shows executions in ISO format', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    const parseButton = screen.getByRole('button', { name: /Parse Expression/i })

    fireEvent.change(cronInput, { target: { value: '0 0 * * *' } })
    fireEvent.click(parseButton)

    // Check that the output contains ISO date format
    const outputTextarea = getOutputTextarea()
    expect(outputTextarea?.value).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)
  })
})

// Worked examples of the cron-parser guide (src/guides/en/cron-parser.tsx). Every
// run time printed there is asserted here, from a fixed start in UTC.
describe('parseCron worked examples', () => {
  const from = { currentDate: '2026-01-15T10:07:00Z', tz: 'UTC' }
  const next3 = (expression: string) => parseCron(expression, 3, from).runs

  it.each([
    ['*/5 * * * *', ['2026-01-15T10:10:00.000Z', '2026-01-15T10:15:00.000Z', '2026-01-15T10:20:00.000Z']],
    ['30 3 * * *', ['2026-01-16T03:30:00.000Z', '2026-01-17T03:30:00.000Z', '2026-01-18T03:30:00.000Z']],
    ['0 9 * * 1-5', ['2026-01-16T09:00:00.000Z', '2026-01-19T09:00:00.000Z', '2026-01-20T09:00:00.000Z']],
    ['0 0 1 * *', ['2026-02-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z', '2026-04-01T00:00:00.000Z']],
    ['0 */6 * * *', ['2026-01-15T12:00:00.000Z', '2026-01-15T18:00:00.000Z', '2026-01-16T00:00:00.000Z']],
    ['*/15 9-17 * * 1-5', ['2026-01-15T10:15:00.000Z', '2026-01-15T10:30:00.000Z', '2026-01-15T10:45:00.000Z']],
    ['0 0 1,15 * *', ['2026-02-01T00:00:00.000Z', '2026-02-15T00:00:00.000Z', '2026-03-01T00:00:00.000Z']],
    ['0 12 * * SUN', ['2026-01-18T12:00:00.000Z', '2026-01-25T12:00:00.000Z', '2026-02-01T12:00:00.000Z']],
    ['0 0 L * *', ['2026-01-31T00:00:00.000Z', '2026-02-28T00:00:00.000Z', '2026-03-31T00:00:00.000Z']],
    ['0 0 * * 5L', ['2026-01-30T00:00:00.000Z', '2026-02-27T00:00:00.000Z', '2026-03-27T00:00:00.000Z']],
    ['0 0 * * 1#1', ['2026-02-02T00:00:00.000Z', '2026-03-02T00:00:00.000Z', '2026-04-06T00:00:00.000Z']],
    ['@weekly', ['2026-01-18T00:00:00.000Z', '2026-01-25T00:00:00.000Z', '2026-02-01T00:00:00.000Z']],
    ['*/10 * * * * *', ['2026-01-15T10:07:10.000Z', '2026-01-15T10:07:20.000Z', '2026-01-15T10:07:30.000Z']],
    ['0 30 9 * * *', ['2026-01-16T09:30:00.000Z', '2026-01-17T09:30:00.000Z', '2026-01-18T09:30:00.000Z']],
  ])('%s', (expression, runs) => {
    expect(next3(expression)).toEqual(runs)
  })

  it('treats day of month and day of week as OR when both are set', () => {
    expect(parseCron('0 0 1-7 * 1', 4, from).runs).toEqual([
      '2026-01-19T00:00:00.000Z',
      '2026-01-26T00:00:00.000Z',
      '2026-02-01T00:00:00.000Z',
      '2026-02-02T00:00:00.000Z',
    ])
  })

  it('accepts every macro listed in the guide', () => {
    expect(parseCron('@yearly', 1, from).runs).toEqual(['2027-01-01T00:00:00.000Z'])
    expect(parseCron('@annually', 1, from).runs).toEqual(['2027-01-01T00:00:00.000Z'])
    expect(parseCron('@monthly', 1, from).runs).toEqual(['2026-02-01T00:00:00.000Z'])
    expect(parseCron('@daily', 1, from).runs).toEqual(['2026-01-16T00:00:00.000Z'])
    expect(parseCron('@hourly', 1, from).runs).toEqual(['2026-01-15T11:00:00.000Z'])
    expect(parseCron('@weekdays', 2, from).runs).toEqual(['2026-01-16T00:00:00.000Z', '2026-01-19T00:00:00.000Z'])
    expect(parseCron('@weekends', 2, from).runs).toEqual(['2026-01-17T00:00:00.000Z', '2026-01-18T00:00:00.000Z'])
  })

  it('accepts ?, names, 7 for Sunday and H, and rejects what the guide says it rejects', () => {
    expect(parseCron('0 0 ? * MON', 1, from).runs).toEqual(['2026-01-19T00:00:00.000Z'])
    expect(parseCron('0 0 1 JAN *', 1, from).runs).toEqual(['2027-01-01T00:00:00.000Z'])
    expect(parseCron('0 0 * * 7', 1, from).normalized).toBe('0 0 0 * * 0')
    // H picks a value from a hash of the seed, so a seeded run is repeatable.
    const hashed = parseCron('H 3 * * *', 1, { ...from, hashSeed: 'nightly-backup' }).normalized
    expect(hashed).toMatch(/^0 \d{1,2} 3 \* \* \*$/)
    expect(parseCron('H 3 * * *', 1, { ...from, hashSeed: 'nightly-backup' }).normalized).toBe(hashed)
    expect(() => parseCron('0 0 15W * *', 1, from)).toThrow()
    expect(() => parseCron('0 0 9 * * * 2026', 1, from)).toThrow('too many fields')
    expect(() => parseCron('@midnight', 1, from)).toThrow()
    expect(() => parseCron('@DAILY', 1, from)).toThrow()
    expect(() => parseCron('60 * * * *', 1, from)).toThrow('Constraint error')
  })


  it('matches the remaining claims of the guide', () => {
    expect(parseCron('5/15 * * * *', 1, from).normalized).toBe('0 5,20,35,50 * * * *')
    expect(() => parseCron('60 * * * *', 1, from)).toThrow('Constraint error, got value 60 expected range 0-59')
    // Quartz reads day 2 as Monday; Unix numbering (and this parser) reads it as Tuesday.
    expect(parseCron('0 0 12 ? * 2', 1, from).runs).toEqual(['2026-01-20T12:00:00.000Z'])
    // A browser in Berlin in January (UTC+1) lists 09:00 local as 08:00Z.
    expect(parseCron('0 9 * * *', 1, { currentDate: '2026-01-15T00:00:00Z', tz: 'Europe/Berlin' }).runs).toEqual([
      '2026-01-15T08:00:00.000Z',
    ])
    // The last run of */15 9-17 on a day is 17:45.
    expect(parseCron('*/15 9-17 * * 1-5', 2, { currentDate: '2026-01-15T17:40:00Z', tz: 'UTC' }).runs).toEqual([
      '2026-01-15T17:45:00.000Z',
      '2026-01-16T09:00:00.000Z',
    ])
  })
  it('evaluates the schedule in the given time zone and returns UTC', () => {
    // US daylight saving time starts on 2026-03-08: 09:00 New York moves from 14:00Z to 13:00Z.
    expect(parseCron('0 9 * * *', 4, { currentDate: '2026-03-06T00:00:00Z', tz: 'America/New_York' }).runs).toEqual([
      '2026-03-06T14:00:00.000Z',
      '2026-03-07T14:00:00.000Z',
      '2026-03-08T13:00:00.000Z',
      '2026-03-09T13:00:00.000Z',
    ])
    // 02:30 does not exist in New York on 2026-03-08; cron-parser runs at 03:30 local (07:30Z) instead.
    expect(parseCron('30 2 * * *', 4, { currentDate: '2026-03-06T00:00:00Z', tz: 'America/New_York' }).runs).toEqual([
      '2026-03-06T07:30:00.000Z',
      '2026-03-07T07:30:00.000Z',
      '2026-03-08T07:30:00.000Z',
      '2026-03-09T06:30:00.000Z',
    ])
    // 01:30 happens twice in New York on 2026-11-01; cron-parser runs once, at the first one.
    expect(parseCron('30 1 * * *', 3, { currentDate: '2026-10-31T00:00:00Z', tz: 'America/New_York' }).runs).toEqual([
      '2026-10-31T05:30:00.000Z',
      '2026-11-01T05:30:00.000Z',
      '2026-11-02T06:30:00.000Z',
    ])
  })
})

describe('describeCron', () => {
  const catalog = messages.toolUI['cron-parser'] as Record<CronDescriptionKey, string>
  const t: CronDescriptionTranslator = (key, values = {}) =>
    catalog[key].replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '')
  const describe5or6 = (expression: string) =>
    describeCron(parseCron(expression, 1, { currentDate: '2026-01-15T10:07:00Z', tz: 'UTC' }).normalized, t, 'en')

  it.each([
    ['* * * * *', 'Every minute'],
    ['*/5 * * * *', 'Every 5 minutes'],
    ['0 * * * *', 'At the start of every hour'],
    ['0 0 * * *', 'At midnight every day'],
    ['30 3 * * *', 'at minute 30, at hour 3'],
    ['0 9 * * 1-5', 'at minute 0, at hour 9, on weekdays 1-5'],
    ['0 0 1 * *', 'at minute 0, at hour 0, on day 1 of the month'],
    ['0 */6 * * *', 'at minute 0, every 6 hours'],
    ['*/15 9-17 * * 1-5', 'every 15 minutes, at hour 9-17, on weekdays 1-5'],
    ['0 12 * * SUN', 'at minute 0, at hour 12, on Sunday'],
    ['0 0 * * 7', 'at minute 0, at hour 0, on Sunday'],
    ['0 0 1 JAN *', 'at minute 0, at hour 0, on day 1 of the month, in January'],
    // 6 fields: the first one is seconds, so this is 09:30:00, not minute 0 of hour 30.
    ['0 30 9 * * *', 'at minute 30, at hour 9'],
    ['@daily', 'At midnight every day'],
    ['@hourly', 'At the start of every hour'],
    ['@weekly', 'at minute 0, at hour 0, on Sunday'],
    ['@yearly', 'at minute 0, at hour 0, on day 1 of the month, in January'],
  ])('%s -> %s', (expression, sentence) => {
    expect(describe5or6(expression)).toBe(sentence)
  })

  it.each([
    '*/10 * * * * *',
    '@secondly',
    '0 0 L * *',
    '0 0 * * 5L',
    '0 0 * * 1#1',
    '0 0 1-7 * 1',
    '* 9 * * *',
    '23 0-20/2 * * *',
    '0 0 */2 * *',
  ])('%s gets the neutral fallback instead of a wrong sentence', (expression) => {
    expect(describe5or6(expression)).toBe('Runs according to schedule')
  })

  it('shows the seconds-aware description in the tool', () => {
    render(<CronParserTool />)
    const { cronInput } = getInputs()
    fireEvent.change(cronInput, { target: { value: '0 30 9 * * *' } })
    fireEvent.click(screen.getByRole('button', { name: /Parse Expression/i }))
    expect(screen.getByText('at minute 30, at hour 9')).toBeInTheDocument()

    fireEvent.change(cronInput, { target: { value: '@daily' } })
    fireEvent.click(screen.getByRole('button', { name: /Parse Expression/i }))
    expect(screen.getByText('At midnight every day')).toBeInTheDocument()

    fireEvent.change(cronInput, { target: { value: '0 0 * * 5L' } })
    fireEvent.click(screen.getByRole('button', { name: /Parse Expression/i }))
    expect(screen.getByText('Runs according to schedule')).toBeInTheDocument()
  })
})
