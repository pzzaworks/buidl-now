import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LoremIpsumTool } from '../lorem-ipsum'

// The deterministic parts of the output described in src/guides/en/lorem-ipsum.tsx
// are asserted here. Random parts are pinned by stubbing Math.random.

type Kind = 'Paragraphs' | 'Sentences' | 'Words'

function generate(count: string, kind: Kind, startWithLorem = true): string | null {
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

  it('words: the opening is cut to the count', () => {
    expect(generate('3', 'Words')).toBe('Lorem ipsum dolor')
  })

  it('words: five words keep the comma from the classic sentence', () => {
    expect(generate('5', 'Words')).toBe('Lorem ipsum dolor sit amet,')
  })

  it('words: after the opening, words are lowercase with no punctuation', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(generate('7', 'Words')).toBe('Lorem ipsum dolor sit amet, lorem lorem')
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

  it('count 0 falls back to 1', () => {
    expect(generate('0', 'Sentences')).toBe('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')
  })

  it('an empty count falls back to 1', () => {
    expect(generate('', 'Words')).toBe('Lorem')
  })

  it('a negative count gives no output', () => {
    expect(generate('-2', 'Words')).toBeNull()
  })

  it('the upper limit of 100 is not enforced when typed', () => {
    const out = generate('150', 'Words') ?? ''
    expect(out.split(' ')).toHaveLength(150)
  })
})
