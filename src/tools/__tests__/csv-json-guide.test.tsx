import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CsvJsonTool } from '../csv-json'

// Every example in src/guides/en/csv-json.tsx comes from these runs.

function fromCsv(csv: string, clicks: string[] = []): string {
  render(<CsvJsonTool />)
  for (const name of clicks) fireEvent.click(screen.getByRole('button', { name }))
  fireEvent.change(document.querySelectorAll('textarea')[0], { target: { value: csv } })
  return document.querySelectorAll('textarea')[1].value
}

function fromJson(json: string, clicks: string[] = []): string {
  render(<CsvJsonTool />)
  for (const name of clicks) fireEvent.click(screen.getByRole('button', { name }))
  fireEvent.change(document.querySelectorAll('textarea')[1], { target: { value: json } })
  return document.querySelectorAll('textarea')[0].value
}

describe('csv-json guide examples', () => {
  it('parses quoted fields, doubled quotes and empty cells', () => {
    expect(fromCsv('name,city,note\nAda,London,"says ""hi"""\n"Turing, Alan",Wilmslow,')).toBe(
      JSON.stringify(
        [
          { name: 'Ada', city: 'London', note: 'says "hi"' },
          { name: 'Turing, Alan', city: 'Wilmslow', note: '' },
        ],
        null,
        2,
      ),
    )
  })

  it('names columns column1, column2 with No Headers', () => {
    expect(fromCsv('Ada,1815\nAlan,1912', ['No Headers'])).toBe(
      JSON.stringify(
        [
          { column1: 'Ada', column2: '1815' },
          { column1: 'Alan', column2: '1912' },
        ],
        null,
        2,
      ),
    )
  })

  it('keeps decimal commas intact with the semicolon delimiter', () => {
    expect(fromCsv('name;price\nTea;1,50\nCake;3,20', ['Semicolon (;)'])).toBe(
      JSON.stringify(
        [
          { name: 'Tea', price: '1,50' },
          { name: 'Cake', price: '3,20' },
        ],
        null,
        2,
      ),
    )
  })

  it('splits a quoted line break into two rows', () => {
    expect(fromCsv('name,bio\nAda,"line one\nline two"')).toBe(
      JSON.stringify(
        [
          { name: 'Ada', bio: 'line one' },
          { name: 'line two', bio: '' },
        ],
        null,
        2,
      ),
    )
  })

  it('drops extra cells and fills missing ones with empty strings', () => {
    expect(fromCsv('a,b\n1,2,3\n4')).toBe(
      JSON.stringify(
        [
          { a: '1', b: '2' },
          { a: '4', b: '' },
        ],
        null,
        2,
      ),
    )
  })

  it('reports empty CSV input', () => {
    fromCsv('   ')
    expect(screen.getByText('CSV input is empty')).toBeInTheDocument()
  })

  it('converts JSON to CSV with the union of keys', () => {
    expect(
      fromJson('[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]'),
    ).toBe('name,born,tags,field,meta\nAda,1815,"math,poetry",,\nAlan,,,computing,[object Object]')
  })

  it('writes tab-separated output with Tab', () => {
    expect(fromJson('[{"name":"Ada","born":1815}]', ['Tab'])).toBe('name\tborn\nAda\t1815')
  })

  it('rejects JSON that is not a non-empty array', () => {
    fromJson('{"name":"Ada"}')
    expect(screen.getByText('JSON must be an array of objects')).toBeInTheDocument()
  })

  it('rejects an empty JSON array', () => {
    fromJson('[]')
    expect(screen.getByText('JSON array is empty')).toBeInTheDocument()
  })
})

describe('csv-json guide trimming note', () => {
  it('trims spaces around values', () => {
    expect(fromCsv('name , city\n  Ada ,  London  ')).toBe(
      JSON.stringify([{ name: 'Ada', city: 'London' }], null, 2),
    )
  })
})
