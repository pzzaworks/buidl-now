import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AsciiTableTool } from '../ascii-table'

// Asserts the rows, counts and search results shown in src/guides/en/ascii-table.tsx.

function setup() {
  const { container } = render(<AsciiTableTool />)
  const rows = () =>
    [...container.querySelectorAll('tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => td.textContent),
    )
  const search = (value: string) => {
    fireEvent.change(screen.getByPlaceholderText('Search by decimal, hex, character, or description...'), {
      target: { value },
    })
    return rows()
  }
  const range = (start: string, end: string) => {
    fireEvent.change(screen.getByPlaceholderText('Start (0)'), { target: { value: start } })
    fireEvent.change(screen.getByPlaceholderText('End (127)'), { target: { value: end } })
    return rows()
  }
  return { rows, search, range }
}

const decimals = (rows: (string | null)[][]) => rows.map((row) => row[0])

describe('ascii-table guide examples', () => {
  it('finds two rows for 65', () => {
    const { search } = setup()
    expect(search('65')).toEqual([
      ['65', '0x41', '101', '01000001', 'A', "Character 'A'"],
      ['101', '0x65', '145', '01100101', 'e', "Character 'e'"],
    ])
  })

  it('applies the search tips', () => {
    const { search } = setup()
    expect(decimals(search('0x41'))).toEqual(['65'])
    expect(decimals(search('\\x41'))).toEqual(['65'])
    expect(decimals(search('0b1000001'))).toEqual(['65'])
    expect(decimals(search('0o101'))).toEqual(['65'])
    expect(decimals(search('41'))).toEqual(['41', '65'])
    expect(decimals(search('a'))).toEqual(['65', '97'])
    expect(decimals(search("'a'"))).toEqual(['65', '97'])
    expect(decimals(search('5'))).toEqual(['5', '53'])
    expect(decimals(search(' 65 '))).toEqual(['65', '101'])
    expect(search('character')).toEqual([])
    expect(decimals(search('LF'))).toEqual(['10'])
    expect(decimals(search('del'))).toEqual(['127'])
    expect(decimals(search('esc'))).toEqual(['16', '27'])
    expect(search('esc')[0][5]).toBe('DLE (Data Link Escape)')
    expect(decimals(search('space'))).toEqual(['8', '32'])
  })

  it('filters by range', () => {
    const { range } = setup()
    expect(decimals(range('48', '57'))).toEqual(['48', '49', '50', '51', '52', '53', '54', '55', '56', '57'])
    expect(range('90', '65')).toEqual([])
  })

  it('has 95 printable and 33 control characters', () => {
    const { rows } = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Printable (95)' }))
    expect(rows()).toHaveLength(95)
    expect(rows()[0]).toEqual(['32', '0x20', '040', '00100000', '␣', 'Space'])
    expect(rows()[94][0]).toBe('126')
    fireEvent.click(screen.getByRole('button', { name: 'Control (33)' }))
    expect(decimals(rows())).toEqual([...Array.from({ length: 32 }, (_, i) => String(i)), '127'])
  })

  it('matches the control character table', () => {
    const { rows } = setup()
    const byDecimal = new Map(rows().map((row) => [row[0], row]))
    for (const [dec, hex, name] of [
      ['0', '0x00', 'NUL'], ['9', '0x09', 'HT'], ['10', '0x0A', 'LF'],
      ['13', '0x0D', 'CR'], ['27', '0x1B', 'ESC'], ['127', '0x7F', 'DEL'],
    ]) {
      const row = byDecimal.get(dec)
      expect(row?.[1]).toBe(hex)
      expect(row?.[4]).toBe(name)
    }
  })
})
