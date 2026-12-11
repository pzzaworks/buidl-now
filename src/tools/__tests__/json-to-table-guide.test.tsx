import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { JsonToTableTool } from '../json-to-table'

// Every example in src/guides/en/json-to-table.tsx comes from these runs.

function convert(json: string): string {
  render(<JsonToTableTool />)
  fireEvent.change(screen.getByPlaceholderText(/"name":"John"/), { target: { value: json } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to CSV' }))
  const areas = document.querySelectorAll('textarea')
  return areas.length > 1 ? areas[1].value : ''
}

describe('json-to-table guide examples', () => {
  it('builds the header from every key and quotes values with commas', () => {
    expect(
      convert(
        '[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]',
      ),
    ).toBe('name,born,languages,field\nAda,1815,"English, French",\nAlan,1912,,computing')
  })

  it('writes nested values as JSON text and quotes line breaks', () => {
    expect(
      convert('[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]'),
    ).toBe('id,tags,meta,quote,note,n\n1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1\nline2",')
  })

  it('gives one row per plain value in a value column', () => {
    expect(convert('[1,2,3]')).toBe('value\n1\n2\n3')
  })

  it('mixes objects and plain values', () => {
    expect(convert('[{"name":"Ada"},"Alan"]')).toBe('name,value\nAda,\n,Alan')
  })

  it('quotes header names that contain commas', () => {
    expect(convert('[{"city, country":"London, UK"}]')).toBe('"city, country"\n"London, UK"')
  })

  it('rejects anything that is not a non-empty array', () => {
    convert('{"name":"Ada"}')
    expect(screen.getByText('Input must be a JSON array')).toBeInTheDocument()
  })

  it('rejects an empty array', () => {
    convert('[]')
    expect(screen.getByText('Array is empty')).toBeInTheDocument()
  })

  it('shows the parser message for invalid JSON', () => {
    convert('[{"name": "Ada",}]')
    expect(
      screen.getByText('Expected double-quoted property name in JSON at position 16 (line 1 column 17)'),
    ).toBeInTheDocument()
  })
})
