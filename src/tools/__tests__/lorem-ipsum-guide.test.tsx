import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { LoremIpsumTool } from '../lorem-ipsum'

// The deterministic parts of the output described in src/guides/en/lorem-ipsum.tsx
// are asserted here. Random parts are pinned by stubbing Math.random.

type Kind = 'Paragraphs' | 'Sentences' | 'Words'

const RANGE_ERROR = 'Enter a whole number from 1 to 100.'

function generate(count: string, kind: Kind, startWithLorem = true): string | null {
  cleanup()
  render(<LoremIpsumTool />)
  fireEvent.change(screen.getByPlaceholderText('3'), { target: { value: count } })
  fireEvent.click(screen.getByRole('button', { name: kind }))
  if (!startWithLorem) fireEvent.click(screen.getByRole('checkbox'))
  fireEvent.click(screen.getByRole('button', { name: 'Generate Lorem Ipsum' }))
  if (!screen.queryByText('Generated Text')) return null
  const output = screen.getAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as
    | HTMLTextAreaElement
    | undefined
  return output ? output.value : null
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('lorem ipsum guide examples', () => {
  it('defaults: count 3, paragraphs, classic opening checked', () => {
    render(<LoremIpsumTool />)
    expect(screen.getByPlaceholderText('3')).toHaveValue(3)
    expect(screen.getByRole('button', { name: 'Paragraphs' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('words: the opening is cut to the count and ends with a period', () => {
    expect(generate('3', 'Words')).toBe('Lorem ipsum dolor.')
    expect(generate('1', 'Words')).toBe('Lorem.')
  })

  it('words: five words end with a period, not the comma of the classic sentence', () => {
    expect(generate('5', 'Words')).toBe('Lorem ipsum dolor sit amet.')
  })

  it('words: after the opening, words are lowercase', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(generate('7', 'Words')).toBe('Lorem ipsum dolor sit amet, lorem lorem.')
  })

  it('words: without the opening, the first word is capitalized', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    expect(generate('3', 'Words', false)).toBe('Laborum laborum laborum.')
  })

  it('sentences: one sentence is the classic opening', () => {
    expect(generate('1', 'Sentences')).toBe('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')
  })

  it('sentences: shortest random sentence has 5 words', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(generate('1', 'Sentences', false)).toBe('Lorem lorem lorem lorem lorem.')
  })

  it('sentences: longest random sentence has 14 words', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    const out = generate('1', 'Sentences', false) ?? ''
    expect(out.replace(/\.$/, '').split(' ')).toHaveLength(14)
    expect(out.startsWith('Laborum laborum')).toBe(true)
  })

  it('paragraphs: separated by a blank line, 3 to 6 sentences each', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const min = generate('2', 'Paragraphs', false) ?? ''
    const paragraphs = min.split('\n\n')
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[0].split('. ')).toHaveLength(3)
  })

  it('paragraphs: at most 6 sentences', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    const max = generate('1', 'Paragraphs', false) ?? ''
    expect(max.split('. ')).toHaveLength(6)
  })

  it('paragraphs: first paragraph opens with the classic sentence plus 3 more', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const out = generate('1', 'Paragraphs') ?? ''
    expect(out.startsWith('Lorem ipsum dolor sit amet, consectetur adipiscing elit. ')).toBe(true)
    expect(out.split('. ')).toHaveLength(4)
  })

  it.each(['0', '', '-2', '101', '150', '2.5'])('count %j shows a range error and no output', (count) => {
    expect(generate(count, 'Words')).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent(RANGE_ERROR)
  })

  it('accepts the limits 1 and 100', () => {
    expect(generate('100', 'Words')?.split(' ')).toHaveLength(100)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(generate('1', 'Sentences')).toBe('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')
  })

  it('clears the error and the old output when the count becomes invalid', () => {
    render(<LoremIpsumTool />)
    const input = screen.getByPlaceholderText('3')
    fireEvent.click(screen.getByRole('button', { name: 'Generate Lorem Ipsum' }))
    expect(screen.getByText('Generated Text')).toBeInTheDocument()
    fireEvent.change(input, { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate Lorem Ipsum' }))
    expect(screen.queryByText('Generated Text')).toBeNull()
    fireEvent.change(input, { target: { value: '2' } })
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
