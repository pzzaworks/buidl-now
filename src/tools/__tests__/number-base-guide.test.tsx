import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { NumberBaseTool } from '../number-base'

// Every conversion quoted in src/guides/en/number-base.tsx. Fields are found by
// their placeholders: Decimal 42, Binary 101010, Octal 52, Hexadecimal 2A.

const placeholders = { decimal: '42', binary: '101010', octal: '52', hex: '2A' } as const
type Field = keyof typeof placeholders

function type(field: Field, value: string): string[] {
  cleanup()
  render(<NumberBaseTool />)
  fireEvent.change(screen.getByPlaceholderText(placeholders[field]), { target: { value } })
  return (Object.keys(placeholders) as Field[]).map(
    (name) => (screen.getByPlaceholderText(placeholders[name]) as HTMLInputElement).value,
  )
}

function alertText(): string | null {
  return screen.queryByRole('alert')?.textContent ?? null
}

describe('number base guide examples', () => {
  it.each<[Field, string, string[]]>([
    ['decimal', '42', ['42', '101010', '52', '2A']],
    ['decimal', '255', ['255', '11111111', '377', 'FF']],
    ['decimal', '1000', ['1000', '1111101000', '1750', '3E8']],
    ['octal', '755', ['493', '111101101', '755', '1ED']],
    ['hex', 'DEADBEEF', ['3735928559', '11011110101011011011111011101111', '33653337357', 'DEADBEEF']],
    ['hex', 'ff', ['255', '11111111', '377', 'ff']],
    ['hex', '0x1F', ['31', '11111', '37', '0x1F']],
    ['binary', '0b1010', ['10', '0b1010', '12', 'A']],
    ['octal', '0o755', ['493', '111101101', '0o755', '1ED']],
    ['binary', '-101', ['-5', '-101', '-5', '-5']],
    ['decimal', '-255', ['-255', '-11111111', '-377', '-FF']],
    ['hex', '-0x1F', ['-31', '-11111', '-37', '-0x1F']],
    ['decimal', '9007199254740993', ['9007199254740993', '1' + '0'.repeat(52) + '1', '4' + '0'.repeat(16) + '1', '20000000000001']],
    ['hex', 'ffffffffffffffff', ['18446744073709551615', '1'.repeat(64), '1' + '7'.repeat(21), 'ffffffffffffffff']],
  ])('%s %s', (field, value, expected) => {
    expect(type(field, value)).toEqual(expected)
    expect(alertText()).toBeNull()
  })

  it('keeps a 256-bit value exact', () => {
    const max = 'F'.repeat(64)
    expect(type('hex', max)[0]).toBe(
      '115792089237316195423570985008687907853269984665640564039457584007913129639935',
    )
  })

  it.each<[Field, string, string]>([
    ['decimal', '12abc', '“a” is not a valid base-10 digit'],
    ['decimal', '3.9', '“.” is not a valid base-10 digit'],
    ['decimal', '1e3', '“e” is not a valid base-10 digit'],
    ['binary', '1012', '“2” is not a valid base-2 digit'],
    ['hex', '1G', '“G” is not a valid base-16 digit'],
    ['decimal', '--5', '“-” is not a valid base-10 digit'],
  ])('rejects %s %s', (field, value, message) => {
    const values = type(field, value)
    expect(alertText()).toBe(message)
    // The typed text stays; the other fields are cleared rather than showing a wrong value.
    expect(values.filter((v) => v !== '')).toEqual([value])
  })

  it('waits without an error while only a sign or prefix is typed', () => {
    expect(type('decimal', '-')).toEqual(['-', '', '', ''])
    expect(type('hex', '0x')).toEqual(['', '', '', '0x'])
    expect(alertText()).toBeNull()
  })

  it('sets every field to 0 when a field is cleared', () => {
    render(<NumberBaseTool />)
    const decimal = screen.getByPlaceholderText('42')
    fireEvent.change(decimal, { target: { value: '42' } })
    fireEvent.change(decimal, { target: { value: '' } })
    expect(screen.getByPlaceholderText('2A')).toHaveValue('0')
    expect(decimal).toHaveValue('0')
  })
})
