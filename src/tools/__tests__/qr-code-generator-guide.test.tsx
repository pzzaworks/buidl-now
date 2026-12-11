import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import QRCode from 'qrcode'
import { QrCodeGeneratorTool, qrLayout, QUIET_ZONE_MODULES } from '../qr-code-generator'

// Backs the version, capacity, size and quiet-zone figures in
// src/guides/en/qr-code-generator.tsx. Capacities use the real qrcode library
// with the error correction level the tool passes (M); image sizes come from
// running the tool against a canvas that records what is drawn.

interface Drawing {
  width: number
  height: number
  rects: [number, number, number, number][]
}

let drawings: Drawing[] = []

beforeEach(() => {
  drawings = []
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    const drawing: Drawing = { width: this.width, height: this.height, rects: [] }
    drawings.push(drawing)
    return {
      fillStyle: '',
      fillRect: (x: number, y: number, w: number, h: number) => drawing.rects.push([x, y, w, h]),
    } as unknown as CanvasRenderingContext2D
  } as unknown as typeof HTMLCanvasElement.prototype.getContext)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA')
})

afterEach(() => {
  vi.restoreAllMocks()
})

function generate(text: string, size: string) {
  cleanup()
  render(<QrCodeGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text, URL, or any data to encode...'), {
    target: { value: text },
  })
  fireEvent.change(screen.getByPlaceholderText('256'), { target: { value: size } })
  fireEvent.click(screen.getByRole('button', { name: /generate qr code/i }))
  return drawings[drawings.length - 1]
}

describe('qr code generator guide examples', () => {
  it('uses error correction level M by default', () => {
    expect(QRCode.create('https://example.com').errorCorrectionLevel.bit).toBe(0)
  })

  it('picks the smallest version that fits', () => {
    expect(QRCode.create('HELLO WORLD').version).toBe(1)
    expect(QRCode.create('https://example.com').version).toBe(2)
    expect(QRCode.create('WIFI:T:WPA;S:NetworkName;P:password;;').version).toBe(3)
    expect(QRCode.create('https://example.com').modules.size).toBe(25)
  })

  it('stores up to 2331 bytes, 3391 alphanumeric characters and 5596 digits at level M', () => {
    expect(QRCode.create('~'.repeat(2331)).version).toBe(40)
    expect(() => QRCode.create('~'.repeat(2332))).toThrow(
      'The amount of data is too big to be stored in a QR Code',
    )
    expect(QRCode.create('1'.repeat(5596)).version).toBe(40)
    expect(() => QRCode.create('1'.repeat(5597))).toThrow()
    expect(QRCode.create('A'.repeat(3391)).version).toBe(40)
    expect(() => QRCode.create('A'.repeat(3392))).toThrow()
    expect(QRCode.create('é'.repeat(1165)).version).toBe(40)
    expect(() => QRCode.create('é'.repeat(1166))).toThrow()
  })

  it('draws https://example.com at 256 px with 7 px modules and a 40-41 px border', () => {
    const drawing = generate('https://example.com', '256')
    expect([drawing.width, drawing.height]).toEqual([256, 256])
    const modules = drawing.rects.slice(1)
    expect(modules.every(([, , w, h]) => w === 7 && h === 7)).toBe(true)
    const left = Math.min(...modules.map(([x]) => x))
    const right = 256 - Math.max(...modules.map(([x, , w]) => x + w))
    expect([left, right]).toEqual([40, 41])
    expect(qrLayout(25, 256)).toEqual({ modulePixels: 7, offset: 40 })
    expect(QUIET_ZONE_MODULES * 7).toBe(28)
  })

  it('keeps the densest code at exactly 1024 px', () => {
    const drawing = generate('1'.repeat(5596), '1024')
    expect([drawing.width, drawing.height]).toEqual([1024, 1024])
    expect(qrLayout(177, 1024)).toEqual({ modulePixels: 5, offset: 69 })
  })

  it('refuses a size too small for the data with the quoted message', () => {
    generate('1'.repeat(5596), '128')
    expect(
      screen.getByText(
        'This text needs a size of at least 185 pixels so that every module gets a full pixel. Increase the size or shorten the text.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('rejects sizes outside 128-1024 with the quoted message', () => {
    for (const size of ['0', '', '50', '2000']) {
      generate('https://example.com', size)
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Size must be a whole number of pixels from 128 to 1024.',
      )
      expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
    }
  })
})
