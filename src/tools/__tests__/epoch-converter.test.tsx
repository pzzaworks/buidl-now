import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EpochConverterTool, detectTimestampUnit, parseTimestamp } from '../epoch-converter'

describe('EpochConverterTool', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders without crashing', () => {
    render(<EpochConverterTool />)
    expect(screen.getByText('Convert epoch to human-readable date and vice versa')).toBeInTheDocument()
    expect(screen.getByText('Manual Date Input')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Batch Convert' })).toBeInTheDocument()
  })

  it('displays current epoch time', () => {
    render(<EpochConverterTool />)
    expect(screen.getByText('The current Unix epoch time is')).toBeInTheDocument()
    // Should display the mocked timestamp
    expect(screen.getByText('1705320000')).toBeInTheDocument()
  })

  it('converts timestamp to human readable date', () => {
    render(<EpochConverterTool />)
    const timestampInput = screen.getByPlaceholderText('1761665520')

    fireEvent.change(timestampInput, { target: { value: '1704067200' } })

    expect(screen.getByDisplayValue('2024-01-01T00:00:00.000Z')).toBeInTheDocument()
  })

  it('converts milliseconds timestamp to date', () => {
    render(<EpochConverterTool />)
    const timestampInput = screen.getByPlaceholderText('1761665520')

    // 13-digit timestamp (milliseconds)
    fireEvent.change(timestampInput, { target: { value: '1704067200000' } })

    expect(screen.getByDisplayValue('2024-01-01T00:00:00.000Z')).toBeInTheDocument()
  })

  it('converts human readable date to timestamp', () => {
    render(<EpochConverterTool />)
    const dateInput = screen.getByPlaceholderText('2021-01-01T00:00:00.000Z')

    fireEvent.change(dateInput, { target: { value: '2024-01-01T00:00:00.000Z' } })

    expect(screen.getByDisplayValue('1704067200')).toBeInTheDocument()
  })

  it('handles manual date input conversion', () => {
    render(<EpochConverterTool />)

    const yearInput = screen.getByPlaceholderText('2025')
    const monthInput = screen.getByPlaceholderText('10')
    const dayInput = screen.getByPlaceholderText('28')

    fireEvent.change(yearInput, { target: { value: '2024' } })
    fireEvent.change(monthInput, { target: { value: '1' } })
    fireEvent.change(dayInput, { target: { value: '1' } })

    const convertButton = screen.getByRole('button', { name: 'Human date to Timestamp' })
    fireEvent.click(convertButton)

    // Should have converted the date
    const timestampInput = screen.getByPlaceholderText('1761665520')
    expect(timestampInput).toHaveValue()
  })

  it('handles batch conversion', () => {
    render(<EpochConverterTool />)

    const batchInput = screen.getByPlaceholderText(/1609459200/)
    fireEvent.change(batchInput, { target: { value: '1609459200\n1640995200' } })

    const batchButton = screen.getByRole('button', { name: 'Batch Convert' })
    fireEvent.click(batchButton)

    // Should show results
    expect(screen.getByText('Results')).toBeInTheDocument()
  })

  it('converts seconds to time breakdown', () => {
    render(<EpochConverterTool />)

    const secondsInput = screen.getByPlaceholderText('90061')
    fireEvent.change(secondsInput, { target: { value: '90061' } })

    const convertButton = screen.getByRole('button', { name: 'Seconds to days, hours, minutes' })
    fireEvent.click(convertButton)

    expect(screen.getByDisplayValue('1 day, 1 hour, 1 minute, 1 second')).toBeInTheDocument()
  })

  it('uses plural units in the time breakdown', () => {
    render(<EpochConverterTool />)

    fireEvent.change(screen.getByPlaceholderText('90061'), { target: { value: '180122' } })
    fireEvent.click(screen.getByRole('button', { name: 'Seconds to days, hours, minutes' }))

    expect(screen.getByDisplayValue('2 days, 2 hours, 2 minutes, 2 seconds')).toBeInTheDocument()
  })

  it('resets fields when reset button is clicked', () => {
    render(<EpochConverterTool />)
    const timestampInput = screen.getByPlaceholderText('1761665520')

    fireEvent.change(timestampInput, { target: { value: '1704067200' } })

    const resetButton = screen.getByRole('button', { name: 'Reset' })
    fireEvent.click(resetButton)

    expect(timestampInput).toHaveValue('')
  })

  it('handles invalid timestamp gracefully', () => {
    render(<EpochConverterTool />)
    const timestampInput = screen.getByPlaceholderText('1761665520')

    fireEvent.change(timestampInput, { target: { value: 'invalid' } })

    // Should not crash and date field should be empty
    const dateInput = screen.getByPlaceholderText('2021-01-01T00:00:00.000Z')
    expect(dateInput).toHaveValue('')
  })
})

// Worked examples printed in the guide (src/guides/en/epoch-converter.tsx).
describe('parseTimestamp (unit detection by magnitude)', () => {
  const iso = (value: string) => parseTimestamp(value)?.date.toISOString()
  const unit = (value: string) => parseTimestamp(value)?.unit

  it.each([
    ['1704067200', 's'],
    ['1704067200000', 'ms'],
    ['1704067200000000', 'us'],
    ['1704067200000000000', 'ns'],
  ])('reads %s as %s and lands on 2024-01-01T00:00:00.000Z', (value, expected) => {
    expect(unit(value)).toBe(expected)
    expect(iso(value)).toBe('2024-01-01T00:00:00.000Z')
  })

  it('reads short and negative values as seconds', () => {
    expect(iso('0')).toBe('1970-01-01T00:00:00.000Z')
    expect(iso('946684800')).toBe('2000-01-01T00:00:00.000Z')
    expect(unit('946684800')).toBe('s')
    expect(iso('-86400')).toBe('1969-12-31T00:00:00.000Z')
    expect(unit('-86400')).toBe('s')
  })

  it('keeps every digit of 19-digit nanosecond values', () => {
    expect(iso('1704067200123456789')).toBe('2024-01-01T00:00:00.123Z')
  })

  it('accepts a decimal fraction (Python time.time() style)', () => {
    expect(iso('1700000000.123')).toBe('2023-11-14T22:13:20.123Z')
    expect(iso('-1.5')).toBe('1969-12-31T23:59:58.500Z')
  })

  it('switches units at 10^11, 10^14 and 10^17', () => {
    expect(detectTimestampUnit(99_999_999_999n)).toBe('s')
    expect(iso('99999999999')).toBe('5138-11-16T09:46:39.000Z')
    expect(detectTimestampUnit(100_000_000_000n)).toBe('ms')
    expect(iso('100000000000')).toBe('1973-03-03T09:46:40.000Z')
    expect(detectTimestampUnit(99_999_999_999_999n)).toBe('ms')
    expect(detectTimestampUnit(100_000_000_000_000n)).toBe('us')
    expect(detectTimestampUnit(100_000_000_000_000_000n)).toBe('ns')
    expect(detectTimestampUnit(-100_000_000_000n)).toBe('ms')
  })

  it('marks the signed 32-bit limits (Year 2038 problem)', () => {
    // 2^31 - 1 seconds: the last second a signed 32-bit time_t can hold.
    expect(2 ** 31 - 1).toBe(2147483647)
    expect(iso('2147483647')).toBe('2038-01-19T03:14:07.000Z')
    // One second later wraps to -2^31 on such systems.
    expect(iso('-2147483648')).toBe('1901-12-13T20:45:52.000Z')
    // Unsigned 32-bit seconds (2^32 - 1) last until 2106.
    expect(iso('4294967295')).toBe('2106-02-07T06:28:15.000Z')
    // The JavaScript snippet in the guide.
    expect(new Date(1704067200 * 1000).toISOString()).toBe('2024-01-01T00:00:00.000Z')
  })

  it('rejects text, empty input and values outside the Date range', () => {
    expect(parseTimestamp('')).toBeNull()
    expect(parseTimestamp('hello')).toBeNull()
    expect(parseTimestamp('1704067200abc')).toBeNull()
    expect(parseTimestamp('9000000000000000000000')).toBeNull()
  })
})

describe('EpochConverterTool guide behavior', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the detected unit next to the timestamp field', () => {
    render(<EpochConverterTool />)
    const input = screen.getByPlaceholderText('1761665520')

    fireEvent.change(input, { target: { value: '1704067200000' } })
    expect(screen.getByText('ms')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2024-01-01T00:00:00.000Z')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '1704067200000000' } })
    expect(screen.getByText('µs')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '1704067200000000000' } })
    expect(screen.getByText('ns')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '946684800' } })
    expect(screen.getByText('s')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2000-01-01T00:00:00.000Z')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'hello' } })
    expect(screen.queryByText('s')).not.toBeInTheDocument()
  })

  it('converts 2147483647 to the Year 2038 moment', () => {
    render(<EpochConverterTool />)
    fireEvent.change(screen.getByPlaceholderText('1761665520'), { target: { value: '2147483647' } })
    expect(screen.getByDisplayValue('2038-01-19T03:14:07.000Z')).toBeInTheDocument()
  })

  it('loads the current second when the button is pressed on an empty field', () => {
    render(<EpochConverterTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Timestamp to Human date' }))
    expect(screen.getByPlaceholderText('1761665520')).toHaveValue('1705320000')
    expect(screen.getByDisplayValue('2024-01-15T12:00:00.000Z')).toBeInTheDocument()
  })

  it('keeps a typed timestamp when the button is pressed', () => {
    render(<EpochConverterTool />)
    const input = screen.getByPlaceholderText('1761665520')
    fireEvent.change(input, { target: { value: '946684800' } })
    fireEvent.click(screen.getByRole('button', { name: 'Timestamp to Human date' }))
    expect(input).toHaveValue('946684800')
    expect(screen.getByDisplayValue('2000-01-01T00:00:00.000Z')).toBeInTheDocument()
  })

  it('converts a date with a UTC offset to seconds', () => {
    render(<EpochConverterTool />)
    fireEvent.change(screen.getByPlaceholderText('2021-01-01T00:00:00.000Z'), {
      target: { value: '2024-01-01T03:00:00+03:00' },
    })
    expect(screen.getByDisplayValue('1704067200')).toBeInTheDocument()
  })

  it('reads a date-only string as UTC midnight and a date-time without offset as local time', () => {
    render(<EpochConverterTool />)
    const dateInput = screen.getByPlaceholderText('2021-01-01T00:00:00.000Z')
    const timestampInput = screen.getByPlaceholderText('1761665520')
    fireEvent.change(dateInput, { target: { value: '2024-01-01' } })
    expect(timestampInput).toHaveValue('1704067200')
    fireEvent.change(dateInput, { target: { value: '2024-01-01T00:00:00' } })
    expect(timestampInput).toHaveValue(String(new Date(2024, 0, 1).getTime() / 1000))
  })

  it('reads the manual date fields in local time', () => {
    render(<EpochConverterTool />)
    fireEvent.change(screen.getByPlaceholderText('2025'), { target: { value: '2024' } })
    fireEvent.change(screen.getByPlaceholderText('10'), { target: { value: '1' } })
    fireEvent.change(screen.getByPlaceholderText('28'), { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Human date to Timestamp' }))
    const local = new Date(2024, 0, 1, 0, 0, 0)
    expect(screen.getByPlaceholderText('1761665520')).toHaveValue(String(local.getTime() / 1000))
    expect(screen.getByDisplayValue(local.toISOString())).toBeInTheDocument()
  })

  it('batch converts mixed units line by line and marks bad lines', () => {
    render(<EpochConverterTool />)
    fireEvent.change(screen.getByPlaceholderText(/1609459200/), {
      target: { value: '1609459200\n1640995200000\n1672531200\nhello' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Batch Convert' }))
    const results = screen.getAllByRole('textbox').find((el) => el.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(results.value).toBe(
      [
        '1609459200 → 2021-01-01T00:00:00.000Z',
        '1640995200000 → 2022-01-01T00:00:00.000Z',
        '1672531200 → 2023-01-01T00:00:00.000Z',
        'hello → Invalid',
      ].join('\n'),
    )
  })
})
