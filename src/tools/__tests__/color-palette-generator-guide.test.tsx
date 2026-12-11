import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ColorPaletteGeneratorTool } from '../color-palette-generator'

// Pins the examples in src/guides/en/color-palette-generator.tsx. Math.random is
// fixed so the base color is always #3B82F6 (rgb 59, 130, 246).
const baseRandoms = [59.5 / 256, 130.5 / 256, 246.5 / 256]

function fixRandom() {
  let i = 0
  vi.spyOn(Math, 'random').mockImplementation(() => baseRandoms[i++ % baseRandoms.length])
}

afterEach(() => {
  vi.restoreAllMocks()
})

function swatches(): string[][] {
  return Array.from(document.querySelectorAll('code')).map((code) => {
    const card = code.closest('.p-3') as HTMLElement
    const lines = Array.from(card.querySelectorAll('.text-xs')).map((el) => el.textContent ?? '')
    return [code.textContent ?? '', ...lines]
  })
}

function generate(mode?: RegExp) {
  render(<ColorPaletteGeneratorTool />)
  if (mode) fireEvent.click(screen.getByRole('button', { name: mode }))
  fireEvent.click(screen.getByRole('button', { name: /generate palette/i }))
  return swatches()
}

describe('color palette guide examples', () => {
  it('complementary inverts each RGB channel and repeats the base HSL label', () => {
    fixRandom()
    expect(generate(/complementary/i)).toEqual([
      ['#3B82F6', 'rgb(59, 130, 246)', 'hsl(217, 91%, 60%)'],
      ['#C47D09', 'rgb(196, 125, 9)', 'hsl(217, 91%, 60%)'],
    ])
  })

  it('analogous adds hues 30 degrees either side', () => {
    fixRandom()
    expect(generate(/analogous/i)).toEqual([
      ['#3B82F6', 'rgb(59, 130, 246)', 'hsl(217, 91%, 60%)'],
      ['#523CF6', 'rgb(82, 60, 246)', 'hsl(247, 91%, 60%)'],
      ['#3CE0F6', 'rgb(60, 224, 246)', 'hsl(187, 91%, 60%)'],
    ])
  })

  it('monochromatic uses five fixed lightness steps and drops the base', () => {
    fixRandom()
    expect(generate(/monochromatic/i).map((s) => s[0] + ' ' + s[2])).toEqual([
      '#052861 hsl(217, 91%, 20%)',
      '#0846AA hsl(217, 91%, 35%)',
      '#0B64F4 hsl(217, 91%, 50%)',
      '#5593F7 hsl(217, 91%, 65%)',
      '#9EC1FA hsl(217, 91%, 80%)',
    ])
  })

  it('the true HSL of the complementary color #C47D09', () => {
    const channels = [196.5 / 256, 125.5 / 256, 9.5 / 256]
    let i = 0
    vi.spyOn(Math, 'random').mockImplementation(() => channels[i++ % channels.length])
    render(<ColorPaletteGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText('5'), { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: /generate palette/i }))
    expect(swatches()[0]).toEqual(['#C47D09', 'rgb(196, 125, 9)', 'hsl(37, 91%, 40%)'])
  })


  it('random mode clamps the count to 2..10 and falls back to 5', () => {
    render(<ColorPaletteGeneratorTool />)
    const count = screen.getByPlaceholderText('5')
    const button = screen.getByRole('button', { name: /generate palette/i })
    fireEvent.change(count, { target: { value: '25' } })
    fireEvent.click(button)
    expect(document.querySelectorAll('code')).toHaveLength(10)
    fireEvent.change(count, { target: { value: '1' } })
    fireEvent.click(button)
    expect(document.querySelectorAll('code')).toHaveLength(2)
    fireEvent.change(count, { target: { value: '' } })
    fireEvent.click(button)
    expect(document.querySelectorAll('code')).toHaveLength(5)
  })
})
