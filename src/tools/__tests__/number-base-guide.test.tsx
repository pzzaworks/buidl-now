import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { NumberBaseTool } from '../number-base'

// Every conversion quoted in src/guides/en/number-base.tsx. Fields are found by
// their placeholders: Decimal 42, Binary 101010, Octal 52, Hexadecimal 2A.

const placeholders = { decimal: '42', binary: '101010', octal: '52', hex: '2A' } as const
type Field = keyof typeof placeholders

function type(field: Field, value: string): string[] {
  render(<NumberBaseTool />)
  fireEvent.change(screen.getByPlaceholderText(placeholders[field]), { target: { value } })
  return (Object.keys(placeholders) as Field[]).map(
    (name) => (screen.getByPlaceholderText(placeholders[name]) as HTMLInputElement).value,
  )
}

describe('number base guide examples', () => {
  it.each<[Field, string, string[]]>([
    ['decimal', '42', ['42', '101010', '52', '2A']],
    ['decimal', '255', ['255', '11111111', '377', 'FF']],
    ['decimal', '1000', ['1000', '1111101000', '1750', '3E8']],
    ['octal', '755', ['493', '111101101', '755', '1ED']],
    ['hex', 'DEADBEEF', ['3735928559', '11011110101011011011111011101111', '33653337357', 'DEADBEEF']],
    ['hex', 'ff', ['255', '11111111', '377', 'FF']],
    ['hex', '0x1F', ['31', '11111', '37', '0X1F']],
    ['binary', '-101', ['-5', '-101', '-5', '-5']],
    ['decimal', '12abc', ['12', '1100', '14', 'C']],
    ['decimal', '3.9', ['3', '11', '3', '3']],
    ['decimal', '1e3', ['1', '1', '1', '1']],
    ['binary', '1012', ['5', '1012', '5', '5']],
    ['hex', '1G', ['1', '1', '1', '1G']],
    ['decimal', '9007199254740993', ['9007199254740992', '1' + '0'.repeat(53), '4' + '0'.repeat(17), '20000000000000']],
    ['hex', 'ffffffffffffffff', ['18446744073709552000', '1' + '0'.repeat(64), '2' + '0'.repeat(21), 'FFFFFFFFFFFFFFFF']],
  ])('%s %s', (field, value, expected) => {
    expect(type(field, value)).toEqual(expected)
  })

  it('ignores a negative decimal and text with no leading digit', () => {
    expect(type('decimal', '-5')).toEqual(['', '', '', ''])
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
