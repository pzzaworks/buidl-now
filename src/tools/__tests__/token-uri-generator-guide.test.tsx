import { describe, it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { render, screen, fireEvent } from '@testing-library/react'
import { TokenUriGeneratorTool, rawCidV1 } from '../token-uri-generator'

// Every URI quoted in src/guides/en/token-uri-generator.tsx.

const sample = { name: 'Example #1', description: 'A sample token.', image: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png' }
const sampleCid = 'bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4'

function generate(json: string) {
  fireEvent.change(screen.getByPlaceholderText(/"name": "My NFT"/), { target: { value: json } })
  fireEvent.click(screen.getByRole('button', { name: 'Generate URIs' }))
}

function field(label: string): string {
  const element = screen.getByText(label, { exact: true }).parentElement?.querySelector('input, textarea') as
    | HTMLInputElement
    | HTMLTextAreaElement
    | null
  return element?.value ?? ''
}

function decodeDataUri(uri: string): string {
  const bytes = Uint8Array.from(atob(uri.split(',')[1]), (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

const utf8 = (text: string) => new TextEncoder().encode(text)

describe('Token URI generator guide examples', () => {
  it('computes CIDv1 raw identifiers that match the published IPFS values', () => {
    // CIDs that `ipfs add --cid-version=1` gives for an empty file and for "hello world".
    expect(rawCidV1(utf8(''))).toBe('bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku')
    expect(rawCidV1(utf8('hello world'))).toBe('bafkreifzjut3te2nhyekklss27nh3k72ysco7y32koao5eei66wof36n5e')
  })

  it('derives the CID and gateway URLs from the SHA-256 of the previewed JSON', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify(sample))
    expect(field('ipfs:// URI')).toBe(`ipfs://${sampleCid}`)
    expect(field('Content Identifier (CID)')).toBe(sampleCid)
    expect(rawCidV1(utf8(JSON.stringify(sample, null, 2)))).toBe(sampleCid)
    expect(field('IPFS.io Gateway')).toBe(`https://ipfs.io/ipfs/${sampleCid}`)
    expect(field('Dweb.link Gateway')).toBe(`https://dweb.link/ipfs/${sampleCid}`)
    expect(field('Pinata Gateway')).toBe(`https://gateway.pinata.cloud/ipfs/${sampleCid}`)
    expect(field('4EVERLAND Gateway')).toBe(`https://4everland.io/ipfs/${sampleCid}`)
    expect(screen.queryByText(/cloudflare-ipfs|ipfs\.infura\.io/)).not.toBeInTheDocument()
    expect(
      screen.getByText('Computed locally in your browser: nothing is uploaded or pinned. Upload the metadata yourself and use the identifiers your storage service returns.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/^CIDv1 \(raw, SHA-256\) of the Metadata Preview text below\./)).toBeInTheDocument()
  })

  it('shows only the section of the selected storage type, switching without regenerating', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify(sample))
    expect(screen.getByText('IPFS URI (Standard Format)')).toBeInTheDocument()
    expect(screen.queryByText('Arweave URI (Permanent Storage)')).not.toBeInTheDocument()
    expect(screen.queryByText('Data URI (On-Chain Storage)')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Arweave' }))
    expect(screen.queryByText('IPFS URI (Standard Format)')).not.toBeInTheDocument()
    expect(screen.getByText('Arweave URI (Permanent Storage)')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Data URI' }))
    expect(screen.queryByText('Arweave URI (Permanent Storage)')).not.toBeInTheDocument()
    expect(screen.getByText('Data URI (On-Chain Storage)')).toBeInTheDocument()
    expect(screen.getByText('Metadata Preview')).toBeInTheDocument()
  })

  it('formats the Arweave ID as 43 base64url characters of the SHA-256 and labels it a placeholder', () => {
    render(<TokenUriGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Arweave' }))
    generate(JSON.stringify(sample))
    const expected = createHash('sha256').update(JSON.stringify(sample, null, 2), 'utf8').digest('base64url')
    expect(expected).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(field('ar:// URI')).toBe(`ar://${expected}`)
    expect(field('Arweave Gateway URL')).toBe(`https://arweave.net/${expected}`)
    expect(screen.getByText(/^Placeholder in the Arweave ID format \(43 base64url characters\)/)).toBeInTheDocument()
  })

  it('gives different identifiers for metadata with the same characters in another order', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify({ name: 'BA', description: 'x', image: 'ipfs://y' }))
    const first = field('Content Identifier (CID)')
    fireEvent.click(screen.getAllByRole('button', { name: 'Reset' })[0])
    generate(JSON.stringify({ name: 'AB', description: 'x', image: 'ipfs://y' }))
    expect(field('Content Identifier (CID)')).not.toBe(first)
  })

  it('encodes the pretty-printed JSON in a real base64 data URI', () => {
    render(<TokenUriGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Data URI' }))
    generate(JSON.stringify(sample))
    const uri = field('Base64 Data URI')
    expect(uri.startsWith('data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo')).toBe(true)
    expect(decodeDataUri(uri)).toBe(JSON.stringify(sample, null, 2))
  })

  it('encodes accented letters and emoji as UTF-8', () => {
    render(<TokenUriGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Data URI' }))
    generate(JSON.stringify({ ...sample, name: 'Café 🚀' }))
    const uri = field('Base64 Data URI')
    expect(uri.startsWith('data:application/json;base64,ewogICJuYW1lIjogIkNhZsOpIPCfmoAiLAo')).toBe(true)
    expect(decodeDataUri(uri)).toContain('"name": "Café 🚀"')
  })

  it('requires name, description and image', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify({ name: 'Example #1', image: 'ipfs://x' }))
    expect(screen.getByText('Metadata must include at least: name, description, and image')).toBeInTheDocument()
    generate('null')
    expect(screen.getByText('Metadata must include at least: name, description, and image')).toBeInTheDocument()
    generate('{"name": "Example #1",}')
    expect(screen.getByText('Invalid JSON format')).toBeInTheDocument()
  })

  it('keeps the preview after the input is edited into invalid JSON', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify(sample))
    fireEvent.change(screen.getByPlaceholderText(/"name": "My NFT"/), { target: { value: '{' } })
    expect(field('Content Identifier (CID)')).toBe(sampleCid)
  })
})
