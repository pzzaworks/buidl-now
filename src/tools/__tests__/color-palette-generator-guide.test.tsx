import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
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
  vi.useRealTimers()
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
  it('complementary rotates the hue 180 degrees and keeps saturation and lightness', () => {
    fixRandom()
    expect(generate(/complementary/i)).toEqual([
      ['#3B82F6', 'rgb(59, 130, 246)', 'hsl(217, 91%, 60%)'],
      ['#F6AF3C', 'rgb(246, 175, 60)', 'hsl(37, 91%, 60%)'],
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

  it('monochromatic includes the base in place of the nearest lightness step', () => {
    fixRandom()
    expect(generate(/monochromatic/i).map((s) => s[0] + ' ' + s[2])).toEqual([
      '#052861 hsl(217, 91%, 20%)',
      '#0846AA hsl(217, 91%, 35%)',
      '#0B64F4 hsl(217, 91%, 50%)',
      '#3B82F6 hsl(217, 91%, 60%)',
      '#9EC1FA hsl(217, 91%, 80%)',
    ])
  })

  it('random mode needs a whole number from 2 to 10', () => {
    render(<ColorPaletteGeneratorTool />)
    const count = screen.getByPlaceholderText('5')
    const button = screen.getByRole('button', { name: /generate palette/i })
    fireEvent.change(count, { target: { value: '10' } })
    fireEvent.click(button)
    expect(document.querySelectorAll('code')).toHaveLength(10)
    for (const value of ['0', '1', '11', '25', '', '2.5']) {
      fireEvent.change(count, { target: { value } })
      expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number from 2 to 10.')
      expect(button).toBeDisabled()
    }
    fireEvent.change(count, { target: { value: '2' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    fireEvent.click(button)
    expect(document.querySelectorAll('code')).toHaveLength(2)
  })

  it('Copy All Hex Codes copies one code per line and confirms with Copied!', async () => {
    fixRandom()
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    generate(/complementary/i)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy all hex codes/i }))
    })
    expect(writeText).toHaveBeenCalledWith('#3B82F6\n#F6AF3C')
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('button', { name: /copy all hex codes/i })).toBeInTheDocument()
  })
})
