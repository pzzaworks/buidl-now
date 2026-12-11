import { describe, it, expect } from 'vitest'
import QRCode from 'qrcode'

// Backs the version, capacity and image-size figures in
// src/guides/en/qr-code-generator.tsx. Uses the real qrcode library with the
// options the tool passes (default error correction, margin 2).

function pngWidth(dataUrl: string): number {
  const bytes = Buffer.from(dataUrl.split(',')[1], 'base64')
  return bytes.readUInt32BE(16)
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

  it('renders a PNG of the requested width when the modules fit', async () => {
    const url = await QRCode.toDataURL('https://example.com', { width: 256, margin: 2 })
    expect(url.startsWith('data:image/png;base64,')).toBe(true)
    expect(pngWidth(url)).toBe(256)
  })

  it('ignores a width smaller than the module grid', async () => {
    const url = await QRCode.toDataURL('1'.repeat(5596), { width: 128, margin: 2 })
    expect(pngWidth(url)).toBe(724)
  })
})
