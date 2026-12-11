import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ImageColorPickerTool, findDominantColors, MERGE_DISTANCE } from '../image-color-picker'

// jsdom has no canvas, so these tests stub getContext with a fixed pixel buffer.
// They check the tool's own logic (pixel to HEX/RGB/HSL, skipping transparent pixels,
// grouping similar shades and the top-5 ranking) that src/guides/en/image-color-picker.tsx describes.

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

  it('skips transparent pixels and groups near-identical shades', async () => {
    // A 10x10 logo on a transparent background, with an anti-aliasing shade.
    const pixels: number[][] = [
      ...Array.from({ length: 50 }, () => [0, 0, 0, 0]),
      ...Array.from({ length: 30 }, () => [98, 126, 234, 255]),
      ...Array.from({ length: 10 }, () => [99, 126, 234, 255]),
      ...Array.from({ length: 6 }, () => [255, 87, 51, 255]),
      ...Array.from({ length: 4 }, () => [255, 255, 255, 255]),
    ]
    stubCanvas(pixels, 10)
    await loadImage()
    fireEvent.click(screen.getByRole('button', { name: 'Extract Dominant Colors' }))
    expect(await screen.findByText('Dominant Colors')).toBeInTheDocument()
    const hexes = Array.from(document.querySelectorAll('code.block:not([class*="gray-600"])')).map((c) => c.textContent)
    expect(hexes).toEqual(['#627EEA', '#FF5733', '#FFFFFF'])
    expect(screen.getByRole('button', { name: 'Extract Dominant Colors' })).toBeEnabled()
  })

  it('reports an image with no visible pixels', async () => {
    stubCanvas(Array.from({ length: 4 }, () => [0, 0, 0, 0]), 2)
    await loadImage()
    fireEvent.click(screen.getByRole('button', { name: 'Extract Dominant Colors' }))
    expect(
      await screen.findByText('The image has no visible pixels: it is fully or almost fully transparent.'),
    ).toBeInTheDocument()
  })

  it('shows an error and re-enables the button when the canvas is unavailable', async () => {
    await loadImage()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    fireEvent.click(screen.getByRole('button', { name: 'Extract Dominant Colors' }))
    expect(
      await screen.findByText('Your browser could not read the image pixels. Try again, or use another browser.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Extract Dominant Colors' })).toBeEnabled()
  })
})

describe('findDominantColors', () => {
  const rgba = (pixels: number[][]) => new Uint8ClampedArray(pixels.flat())

  it('ignores pixels that are mostly transparent', () => {
    const data = rgba([[10, 20, 30, 127], [10, 20, 30, 127], [200, 0, 0, 128]])
    expect(findDominantColors(data, 3, 1)).toEqual([{ r: 200, g: 0, b: 0, count: 1 }])
  })

  it('merges shades closer than the merge distance and averages them', () => {
    const data = rgba([[98, 126, 234, 255], [98, 126, 234, 255], [99, 126, 234, 255], [0, 0, 0, 255]])
    expect(findDominantColors(data, 4, 1)).toEqual([
      { r: 98, g: 126, b: 234, count: 3 },
      { r: 0, g: 0, b: 0, count: 1 },
    ])
    expect(MERGE_DISTANCE).toBe(24)
  })

  it('reads every pixel up to 250,000 pixels and a regular grid above that', () => {
    const opaque = (pixels: number) => new Uint8ClampedArray(pixels * 4).fill(255)
    expect(findDominantColors(opaque(500 * 500), 500, 500)[0].count).toBe(250_000)
    // 1000x1000 is sampled every 2nd pixel in both directions.
    expect(findDominantColors(opaque(1000 * 1000), 1000, 1000)[0].count).toBe(250_000)
  })

  it('keeps clearly different colors apart, most frequent first, at most five', () => {
    const colors = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [0, 255, 255], [255, 0, 255]]
    const pixels = colors.flatMap((c, i) => Array.from({ length: 6 - i }, () => [...c, 255]))
    const result = findDominantColors(rgba(pixels), pixels.length, 1)
    expect(result.map(({ r, g, b }) => [r, g, b])).toEqual(colors.slice(0, 5))
    expect(result.map((c) => c.count)).toEqual([6, 5, 4, 3, 2])
  })
})
