import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FaviconGeneratorTool } from '../favicon-generator'

// Pins the behaviour described in src/guides/en/favicon-generator.tsx. jsdom has
// no real canvas, so drawing calls are recorded instead of rasterized.
interface Recorded {
  width: number
  font: string
  fillText: [string, number, number]
  moveTo: [number, number]
}

const recorded: Recorded[] = []
const dataUrl = 'data:image/png;base64,' + 'A'.repeat(200)

beforeEach(() => {
  recorded.length = 0
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
    const entry = { width: this.width, font: '', fillText: ['', 0, 0], moveTo: [0, 0] } as Recorded
    recorded.push(entry)
    const ctx = {
      clearRect: () => {},
      beginPath: () => {},
      moveTo: (x: number, y: number) => {
        if (entry.moveTo[0] === 0 && entry.moveTo[1] === 0) entry.moveTo = [x, y]
      },
      lineTo: () => {},
      quadraticCurveTo: () => {},
      closePath: () => {},
      fill: () => {},
      fillText: (text: string, x: number, y: number) => {
        entry.width = this.width
        entry.fillText = [text, x, y]
      },
      fillStyle: '',
      textAlign: '',
      textBaseline: '',
      set font(value: string) {
        entry.font = value
      },
      get font() {
        return entry.font
      },
    }
    return ctx
  } as unknown as typeof HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.toDataURL = () => dataUrl
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('favicon generator guide examples', () => {
  it('draws the preview on a 128px canvas with the chosen font size', () => {
    render(<FaviconGeneratorTool />)
    const last = recorded[recorded.length - 1]
    expect(last.width).toBe(128)
    expect(last.font).toBe('64px system-ui')
    expect(last.fillText).toEqual(['B', 64, 68])
    // Border Radius 20% of half the side: 12.8px corners.
    expect(last.moveTo).toEqual([12.8, 0])
    expect(screen.getByDisplayValue(dataUrl)).toBeInTheDocument()
  })

  it('downloads a PNG named favicon-<size>x<size>.png with the font scaled', () => {
    const clicks: { download: string; href: string }[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push({ download: this.download, href: this.href })
    })
    render(<FaviconGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: '32x32' }))
    expect(clicks).toEqual([{ download: 'favicon-32x32.png', href: dataUrl }])
    const last = recorded[recorded.length - 1]
    expect(last.font).toBe('16px system-ui')
    expect(last.moveTo).toEqual([3.2, 0])
  })

  it('offers eight download sizes', () => {
    render(<FaviconGeneratorTool />)
    for (const size of [16, 32, 48, 64, 128, 180, 192, 512]) {
      expect(screen.getByRole('button', { name: `${size}x${size}` })).toBeInTheDocument()
    }
  })

  it('puts the complete data URL in the HTML Link Tag field', () => {
    render(<FaviconGeneratorTool />)
    expect(
      screen.getByDisplayValue(`<link rel="icon" href="${dataUrl}" type="image/png">`),
    ).toBeInTheDocument()
  })

  it('limits the text field to 2 characters as you see them (grapheme clusters)', () => {
    render(<FaviconGeneratorTool />)
    const field = screen.getByPlaceholderText('B or 🚀')
    expect(field).not.toHaveAttribute('maxLength')

    for (const value of ['AB', '🇯🇵', '👍🏽', '👩‍💻', '👨‍👩‍👧‍👦', '🛠️', 'A🚀']) {
      fireEvent.change(field, { target: { value } })
      expect(field).toHaveValue(value)
    }
    // Code units the old two-unit limit would have cut: flag 4, family emoji 11.
    expect('🇯🇵'.length).toBe(4)
    expect('👨‍👩‍👧‍👦'.length).toBe(11)

    fireEvent.change(field, { target: { value: 'ABC' } })
    expect(field).toHaveValue('AB')
    fireEvent.change(field, { target: { value: '🇯🇵🇹🇷🇩🇪' } })
    expect(field).toHaveValue('🇯🇵🇹🇷')
    expect(recorded[recorded.length - 1].fillText[0]).toBe('🇯🇵🇹🇷')
  })
})
