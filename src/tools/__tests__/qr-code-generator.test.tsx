import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import QRCode from 'qrcode'
import { QrCodeGeneratorTool, qrLayout, qrMinimumSize, QUIET_ZONE_MODULES } from '../qr-code-generator'

// jsdom has no canvas, so the 2D context records the size of the canvas and
// every rectangle drawn on it.
interface Drawing {
  width: number
  height: number
  rects: [string, number, number, number, number][]
}

let drawings: Drawing[] = []

beforeEach(() => {
  drawings = []
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    const drawing: Drawing = { width: this.width, height: this.height, rects: [] }
    drawings.push(drawing)
    const ctx = {
      fillStyle: '',
      fillRect(x: number, y: number, w: number, h: number) {
        drawing.rects.push([ctx.fillStyle, x, y, w, h])
      },
    }
    return ctx as unknown as CanvasRenderingContext2D
  } as unknown as typeof HTMLCanvasElement.prototype.getContext)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,mockQRCode')
})

afterEach(() => {
  vi.restoreAllMocks()
})

function generateWith(text: string, size?: string) {
  fireEvent.change(screen.getByPlaceholderText('Enter text, URL, or any data to encode...'), {
    target: { value: text },
  })
  if (size !== undefined) {
    fireEvent.change(screen.getByPlaceholderText('256'), { target: { value: size } })
  }
  fireEvent.click(screen.getByRole('button', { name: /generate qr code/i }))
}

describe('QrCodeGeneratorTool', () => {
  it('renders without crashing', () => {
    render(<QrCodeGeneratorTool />)
    expect(screen.getByText('Text or URL')).toBeInTheDocument()
    expect(screen.getByText('QR Code Size (128-1024)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generate qr code/i })).toBeInTheDocument()
  })

  it('has default size value of 256', () => {
    render(<QrCodeGeneratorTool />)
    const sizeInput = screen.getByPlaceholderText('256') as HTMLInputElement
    expect(sizeInput.value).toBe('256')
  })

  it('generates QR code when button is clicked', async () => {
    render(<QrCodeGeneratorTool />)
    const textarea = screen.getByPlaceholderText('Enter text, URL, or any data to encode...')
    const generateButton = screen.getByRole('button', { name: /generate qr code/i })

    fireEvent.change(textarea, { target: { value: 'https://example.com' } })
    fireEvent.click(generateButton)

    await waitFor(() => {
      const qrImage = screen.getByAltText('QR Code')
      expect(qrImage).toBeInTheDocument()
    })
  })

  it('shows download button after generating QR code', async () => {
    render(<QrCodeGeneratorTool />)
    const textarea = screen.getByPlaceholderText('Enter text, URL, or any data to encode...')
    const generateButton = screen.getByRole('button', { name: /generate qr code/i })

    fireEvent.change(textarea, { target: { value: 'https://example.com' } })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /download qr code/i })).toBeInTheDocument()
    })
  })

  it('shows error when input is empty', async () => {
    render(<QrCodeGeneratorTool />)
    const generateButton = screen.getByRole('button', { name: /generate qr code/i })

    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter text or URL')).toBeInTheDocument()
    })
  })

  it('shows error when input is whitespace only', async () => {
    render(<QrCodeGeneratorTool />)
    const textarea = screen.getByPlaceholderText('Enter text, URL, or any data to encode...')
    const generateButton = screen.getByRole('button', { name: /generate qr code/i })

    fireEvent.change(textarea, { target: { value: '   ' } })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter text or URL')).toBeInTheDocument()
    })
  })

  it('updates size when size input changes', () => {
    render(<QrCodeGeneratorTool />)
    const sizeInput = screen.getByPlaceholderText('256') as HTMLInputElement

    fireEvent.change(sizeInput, { target: { value: '512' } })

    expect(sizeInput.value).toBe('512')
  })

  it('rejects a size below 128 with a visible error', () => {
    render(<QrCodeGeneratorTool />)
    generateWith('test', '50')

    expect(screen.getByRole('alert')).toHaveTextContent('Size must be a whole number of pixels from 128 to 1024.')
    expect(screen.getByPlaceholderText('256')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('rejects a size of 0 or an empty size instead of falling back to 256', () => {
    render(<QrCodeGeneratorTool />)
    generateWith('test', '0')
    expect(screen.getByRole('alert')).toHaveTextContent('Size must be a whole number of pixels from 128 to 1024.')

    generateWith('test', '')
    expect(screen.getByRole('alert')).toHaveTextContent('Size must be a whole number of pixels from 128 to 1024.')
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('rejects a size above 1024', () => {
    render(<QrCodeGeneratorTool />)
    generateWith('test', '2000')

    expect(screen.getByRole('alert')).toHaveTextContent('Size must be a whole number of pixels from 128 to 1024.')
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('draws the PNG at exactly the chosen size', async () => {
    render(<QrCodeGeneratorTool />)
    generateWith('https://example.com', '300')

    const qrImage = await screen.findByAltText('QR Code')
    expect(qrImage).toHaveAttribute('width', '300')
    const drawing = drawings[drawings.length - 1]
    expect([drawing.width, drawing.height]).toEqual([300, 300])
    // Background first, then whole-pixel modules that stay inside the image.
    expect(drawing.rects[0]).toEqual(['#FFFFFF', 0, 0, 300, 300])
    for (const [, x, y, w, h] of drawing.rects.slice(1)) {
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true)
      expect(x + w).toBeLessThanOrEqual(300)
      expect(y + h).toBeLessThanOrEqual(300)
    }
  })

  it('keeps large codes at the chosen size', async () => {
    render(<QrCodeGeneratorTool />)
    generateWith('1'.repeat(5596), '1024')

    await screen.findByAltText('QR Code')
    const drawing = drawings[drawings.length - 1]
    expect([drawing.width, drawing.height]).toEqual([1024, 1024])
  })

  it('explains when the chosen size is too small for the data', () => {
    render(<QrCodeGeneratorTool />)
    generateWith('1'.repeat(5596), '128')

    expect(
      screen.getByText(
        'This text needs a size of at least 185 pixels so that every module gets a full pixel. Increase the size or shorten the text.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('shows an error when the data does not fit in a QR code', () => {
    render(<QrCodeGeneratorTool />)
    generateWith('1'.repeat(6000))

    expect(screen.getByText('Failed to generate QR code')).toBeInTheDocument()
  })

  it('downloads the drawn PNG as qrcode.png', async () => {
    const clicks: { download: string; href: string }[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push({ download: this.download, href: this.href })
    })
    render(<QrCodeGeneratorTool />)
    generateWith('https://example.com')

    fireEvent.click(await screen.findByRole('button', { name: /download qr code/i }))
    expect(clicks).toEqual([{ download: 'qrcode.png', href: 'data:image/png;base64,mockQRCode' }])
  })

  it('accepts URL input', async () => {
    render(<QrCodeGeneratorTool />)
    generateWith('https://example.com/path?query=value')

    await waitFor(() => {
      expect(screen.getByAltText('QR Code')).toBeInTheDocument()
    })
  })

  it('accepts WiFi format input', async () => {
    render(<QrCodeGeneratorTool />)
    generateWith('WIFI:T:WPA;S:NetworkName;P:password;;')

    await waitFor(() => {
      expect(screen.getByAltText('QR Code')).toBeInTheDocument()
    })
  })
})

describe('qrLayout', () => {
  it('keeps a quiet zone of at least 4 modules and whole-pixel modules', () => {
    for (const size of [128, 256, 300, 512, 1000, 1024]) {
      for (const moduleCount of [21, 25, 29, 57, 101, 177]) {
        const layout = qrLayout(moduleCount, size)
        if (!layout) {
          expect(size).toBeLessThan(qrMinimumSize(moduleCount))
          continue
        }
        expect(Number.isInteger(layout.modulePixels)).toBe(true)
        expect(layout.offset).toBeGreaterThanOrEqual(QUIET_ZONE_MODULES * layout.modulePixels)
        const farEdge = size - layout.offset - moduleCount * layout.modulePixels
        expect(farEdge).toBeGreaterThanOrEqual(QUIET_ZONE_MODULES * layout.modulePixels)
      }
    }
  })

  it('uses the real module count from qrcode', () => {
    const { modules } = QRCode.create('https://example.com', { errorCorrectionLevel: 'M' })
    expect(modules.size).toBe(25)
    expect(qrLayout(modules.size, 256)).toEqual({ modulePixels: 7, offset: 40 })
  })
})
