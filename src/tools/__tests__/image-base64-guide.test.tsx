import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ImageBase64Tool } from '../image-base64'

// The data URLs, sizes and the size note quoted in src/guides/en/image-base64.tsx,
// produced by the tool's own FileReader path in jsdom.

const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#627EEA"/></svg>'

async function load(file: File) {
  render(<ImageBase64Tool />)
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  Object.defineProperty(input, 'files', { value: [file] })
  fireEvent.change(input)
  await screen.findByText('Base64 Data URL')
  return {
    sizes: Array.from(document.querySelectorAll('p.font-mono')).map((p) => p.textContent),
    dataUrl: (document.querySelector('input[readonly]') as HTMLInputElement).value,
    note: screen.queryByText(/^Note: the data URL is/)?.textContent ?? null,
  }
}

describe('image to base64 guide examples', () => {
  it('encodes a 70-byte 1x1 PNG', async () => {
    const bytes = new Uint8Array(Buffer.from(PNG_1X1, 'base64'))
    expect(bytes.length).toBe(70)
    const result = await load(new File([bytes], 'dot.png', { type: 'image/png' }))
    expect(result.dataUrl).toBe(`data:image/png;base64,${PNG_1X1}`)
    expect(result.sizes).toEqual(['70 bytes', '118 bytes'])
    expect(result.note).toBe('Note: the data URL is 69% larger than the original file. Base64 adds about 33% to any file, so consider direct file references for large images.')
  })

  it('base64-encodes SVG too', async () => {
    const result = await load(new File([SVG], 'mark.svg', { type: 'image/svg+xml' }))
    expect(result.dataUrl.startsWith('data:image/svg+xml;base64,PHN2ZyB4bWxucz0i')).toBe(true)
    expect(result.sizes).toEqual(['110 bytes', '174 bytes'])
    expect(result.note).toBe('Note: the data URL is 58% larger than the original file. Base64 adds about 33% to any file, so consider direct file references for large images.')
  })

  it('counts the whole data URL as the encoded size and notes the 33% growth for larger files too', async () => {
    const bytes = new Uint8Array(30000).map((_, i) => (i * 31) % 256)
    const result = await load(new File([bytes], 'photo.png', { type: 'image/png' }))
    expect(result.dataUrl.length).toBe(40022)
    expect(result.sizes).toEqual(['29.3 KB', '39.08 KB'])
    expect(result.note).toBe('Note: the data URL is 33% larger than the original file. Base64 adds about 33% to any file, so consider direct file references for large images.')
  })
})
