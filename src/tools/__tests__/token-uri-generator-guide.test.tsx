import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TokenUriGeneratorTool } from '../token-uri-generator'

// Every URI quoted in src/guides/en/token-uri-generator.tsx.

const sample = { name: 'Example #1', description: 'A sample token.', image: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png' }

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

describe('Token URI generator guide examples', () => {
  it('builds placeholder identifiers from a character-code sum', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify(sample))
    expect(field('ipfs:// URI')).toBe('ipfs://Qm000000000000000000000000000000000000000009ip')
    expect(field('Content Identifier (CID)')).toBe('Qm000000000000000000000000000000000000000009ip')
    expect(field('ar:// URI')).toBe('ar://00000000000000000000000000000000000000009ip')
    expect(field('Arweave Gateway URL')).toBe('https://arweave.net/00000000000000000000000000000000000000009ip')
    expect(field('IPFS.io Gateway')).toBe('https://ipfs.io/ipfs/Qm000000000000000000000000000000000000000009ip')
    expect(field('Cloudflare IPFS Gateway')).toBe('https://cloudflare-ipfs.com/ipfs/Qm000000000000000000000000000000000000000009ip')
    expect(field('Infura IPFS Gateway')).toBe('https://ipfs.infura.io/ipfs/Qm000000000000000000000000000000000000000009ip')
  })

  it('gives the same placeholder for different metadata with the same characters', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify({ name: 'BA', description: 'x', image: 'ipfs://y' }))
    const first = field('Content Identifier (CID)')
    fireEvent.click(screen.getAllByRole('button', { name: 'Reset' })[0])
    generate(JSON.stringify({ name: 'AB', description: 'x', image: 'ipfs://y' }))
    expect(field('Content Identifier (CID)')).toBe(first)
  })

  it('encodes the pretty-printed JSON in a real base64 data URI', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify(sample))
    const uri = field('Base64 Data URI')
    expect(uri.startsWith('data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo')).toBe(true)
    expect(decodeDataUri(uri)).toBe(JSON.stringify(sample, null, 2))
  })

  it('encodes characters above U+007F as Latin-1, not UTF-8', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify({ ...sample, name: 'Café' }))
    const decoded = decodeDataUri(field('Base64 Data URI'))
    expect(decoded).toContain('"name": "Caf�"')
  })

  it('fails on characters outside Latin-1', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify({ ...sample, name: 'Rocket 🚀' }))
    expect(screen.queryByText('ipfs:// URI')).not.toBeInTheDocument()
    // The message is the browser's own btoa error, so only its presence is checked.
    const errorBox = document.querySelector('[class*="border-red-500"]')
    expect(errorBox?.textContent).toBeTruthy()
  })

  it('requires name, description and image', () => {
    render(<TokenUriGeneratorTool />)
    generate(JSON.stringify({ name: 'Example #1', image: 'ipfs://x' }))
    expect(screen.getByText('Metadata must include at least: name, description, and image')).toBeInTheDocument()
    generate('{"name": "Example #1",}')
    expect(screen.getByText('Invalid JSON format')).toBeInTheDocument()
  })

  it('shows every section whichever storage type is selected', () => {
    render(<TokenUriGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Data URI' }))
    generate(JSON.stringify(sample))
    expect(screen.getByText('IPFS URI (Standard Format)')).toBeInTheDocument()
    expect(screen.getByText('Arweave URI (Permanent Storage)')).toBeInTheDocument()
    expect(screen.getByText('Data URI (On-Chain Storage)')).toBeInTheDocument()
  })
})
