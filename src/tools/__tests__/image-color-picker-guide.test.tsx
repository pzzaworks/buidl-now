import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ImageColorPickerTool } from '../image-color-picker'

// jsdom has no canvas, so these tests stub getContext with a fixed pixel buffer.
// They check the tool's own logic (pixel to HEX/RGB/HSL, the 1-in-10 sampling and
// the top-5 ranking) that src/guides/en/image-color-picker.tsx describes.

const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

function stubCanvas(pixels: number[][], width: number) {
  const data = new Uint8ClampedArray(pixels.flat())
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage: () => undefined,
    getImageData: (x: number, y: number, w: number, h: number) => {
      if (w === 1 && h === 1) {
        const offset = (y * width + x) * 4
        return { data: data.slice(offset, offset + 4) }
      }
      return { data }
    },
  } as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(width)
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(pixels.length / width)
}

async function loadImage() {
  render(<ImageColorPickerTool />)
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  const file = new File([new Uint8Array(Buffer.from(PNG_1X1, 'base64'))], 'logo.png', { type: 'image/png' })
  Object.defineProperty(input, 'files', { value: [file] })
  fireEvent.change(input)
  return (await screen.findByAltText('Color picker')) as HTMLImageElement
}

afterEach(() => vi.restoreAllMocks())

describe('image color picker guide examples', () => {
  it('shows the clicked pixel as HEX, RGB and HSL', async () => {
    stubCanvas([[98, 126, 234, 255]], 1)
    const image = await loadImage()
    vi.spyOn(image, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1, height: 1 } as DOMRect)
    fireEvent.click(image, { clientX: 0, clientY: 0 })
    expect(screen.getByText('Picked Color')).toBeInTheDocument()
    const values = Array.from(document.querySelectorAll('input[readonly]')).map((i) => (i as HTMLInputElement).value)
    expect(values).toEqual(['#627EEA', 'rgb(98, 126, 234)', 'hsl(228, 76%, 65%)'])
  })

  it('samples every 10th pixel, ignores alpha and keeps the 5 most frequent exact colors', async () => {
    // 100 pixels; only indexes 0, 10, 20 ... 90 are sampled.
    const pixels: number[][] = Array.from({ length: 100 }, () => [255, 255, 255, 255])
    const sampled: number[][] = [
      [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], // fully transparent, counted as black
      [98, 126, 234, 255], [98, 126, 234, 255],
      [99, 126, 234, 255],
      [255, 87, 51, 255], [1, 1, 1, 255], [2, 2, 2, 255], [3, 3, 3, 255],
    ]
    sampled.forEach((pixel, i) => { pixels[i * 10] = pixel })
    stubCanvas(pixels, 10)
    await loadImage()
    fireEvent.click(screen.getByRole('button', { name: 'Extract Dominant Colors' }))
    expect(screen.getByText('Dominant Colors')).toBeInTheDocument()
    const hexes = Array.from(document.querySelectorAll('code.block:not([class*="gray-600"])')).map((c) => c.textContent)
    expect(hexes).toEqual(['#000000', '#627EEA', '#637EEA', '#FF5733', '#010101'])
  })
})
