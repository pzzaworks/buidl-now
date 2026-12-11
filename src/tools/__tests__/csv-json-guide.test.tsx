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

  it('keeps a quoted line break inside one value', () => {
    expect(fromCsv('name,bio\nAda,"line one\nline two"\nAlan,computing')).toBe(
      JSON.stringify(
        [
          { name: 'Ada', bio: 'line one\nline two' },
          { name: 'Alan', bio: 'computing' },
        ],
        null,
        2,
      ),
    )
  })

  it('keeps extra cells under generated names and fills missing ones with empty strings', () => {
    expect(fromCsv('a,b\n1,2,3\n4')).toBe(
      JSON.stringify(
        [
          { a: '1', b: '2', column3: '3' },
          { a: '4', b: '' },
        ],
        null,
        2,
      ),
    )
  })

  it('reports a quote that is never closed', () => {
    fromCsv('name,bio\nAda,"line one\nAlan,computing')
    expect(screen.getByText('Unclosed quote: the quoted field that starts on line 2 never ends')).toBeInTheDocument()
  })

  it('reports empty CSV input', () => {
    fromCsv('   ')
    expect(screen.getByText('CSV input is empty')).toBeInTheDocument()
  })

  it('converts JSON to CSV with the union of keys and nested values as JSON', () => {
    expect(
      fromJson('[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]'),
    ).toBe('name,born,tags,field,meta\nAda,1815,"[""math"",""poetry""]",,\nAlan,,,computing,"{""x"":1}"')
  })

  it('quotes line breaks and writes plain array items to a value column', () => {
    expect(fromJson('[{"bio":"line one\\nline two"}]')).toBe('bio\n"line one\nline two"')
    expect(fromJson('[1,"two",null]')).toBe('value\n1\ntwo\n""')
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

describe('csv-json guide swap', () => {
  it('swaps the direction and converts the new source', () => {
    render(<CsvJsonTool />)
    fireEvent.change(document.querySelectorAll('textarea')[0], { target: { value: 'name,note\nAda," hi, there "' } })
    fireEvent.click(screen.getByTitle('Swap'))
    expect(screen.getAllByText(/^(CSV|JSON)$/).map((label) => label.textContent)).toEqual(['JSON', 'CSV'])
    const [top, bottom] = Array.from(document.querySelectorAll('textarea'))
    expect(top.value).toBe(JSON.stringify([{ name: 'Ada', note: ' hi, there ' }], null, 2))
    expect(bottom.value).toBe('name,note\nAda," hi, there "')
  })

  it('keeps spaces inside quoted values', () => {
    expect(fromCsv('name\n" Ada "')).toBe(JSON.stringify([{ name: ' Ada ' }], null, 2))
  })
})

describe('csv-json guide no-headers width', () => {
  it('names columns up to the widest row', () => {
    expect(fromCsv('Ada\nAlan,1912', ['No Headers'])).toBe(
      JSON.stringify(
        [
          { column1: 'Ada', column2: '' },
          { column1: 'Alan', column2: '1912' },
        ],
        null,
        2,
      ),
    )
  })
})

describe('csv-json guide blank lines and edge spaces', () => {
  it('skips blank lines', () => {
    expect(fromCsv('a\n1\n\n2\n')).toBe(JSON.stringify([{ a: '1' }, { a: '2' }], null, 2))
  })

  it('quotes values with spaces at either end', () => {
    expect(fromJson('[{"n":" Ada"}]')).toBe('n\n" Ada"')
  })
})
