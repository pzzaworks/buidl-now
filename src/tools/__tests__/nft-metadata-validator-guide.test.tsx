import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NftMetadataValidatorTool } from '../nft-metadata-validator'

// The scores, errors and warnings quoted in src/guides/en/nft-metadata-validator.tsx.

interface Outcome {
  score: string
  errors: string[]
  warnings: string[]
  valid: boolean
}

function listUnder(heading: RegExp): string[] {
  const label = screen.queryByText(heading)
  if (!label) return []
  return Array.from(label.nextElementSibling?.children ?? []).map((child) => child.textContent ?? '')
}

async function validate(json: string): Promise<Outcome> {
  fireEvent.change(screen.getByPlaceholderText(/"name": "My NFT"/), { target: { value: json } })
  fireEvent.click(screen.getByRole('button', { name: 'Validate Metadata' }))
  await waitFor(() => expect(screen.getByText('Compliance Score')).toBeInTheDocument())
  return {
    score: screen.getByText('Compliance Score').nextElementSibling?.textContent ?? '',
    errors: listUnder(/^Errors \(\d+\)$/),
    warnings: listUnder(/^Warnings \(\d+\)$/),
    valid: screen.queryByText(/^Metadata is valid/) !== null,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('NFT metadata validator guide examples', () => {
  it('scores complete metadata 100% with no findings', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(
      JSON.stringify({
        name: 'Example #1',
        description: 'A sample token.',
        image: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png',
        external_url: 'https://example.com/token/1',
        animation_url: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4',
        background_color: '0F172A',
        attributes: [
          { trait_type: 'Background', value: 'Blue' },
          { trait_type: 'Level', value: 5, display_type: 'number' },
        ],
      }),
    )
    expect(result).toEqual({ score: '100%', errors: [], warnings: [], valid: true })
  })

  it('scores name, description and image alone at 60%', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(JSON.stringify({ name: 'Example #1', description: 'A sample token.', image: 'https://example.com/1.png' }))
    expect(result).toEqual({
      score: '60%',
      errors: [],
      warnings: ["No 'attributes' field (recommended for trait-based NFTs)"],
      valid: true,
    })
  })

  it('reports the common mistakes in the guide table', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(
      JSON.stringify({
        name: 'Example #1',
        image: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
        background_color: '#0F172A',
        attributes: [{ value: 'Gold' }, { trait_type: 'Level', value: 5, display_type: 'integer' }],
        edition: 1,
      }),
    )
    expect(result).toEqual({
      score: '20%',
      errors: ["Missing required field: 'description'", "'image' should use ipfs://, https://, ar://, or data: URI"],
      warnings: [
        "Attribute 0 missing 'trait_type'",
        "Attribute 1 has invalid 'display_type': integer",
        "'background_color' should be a 6-character hex color (without #)",
        "Unknown field: 'edition' (may not be displayed on all platforms)",
      ],
      valid: false,
    })
  })

  it('accepts image_data (raw SVG) when image is absent', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(
      JSON.stringify({ name: 'Onchain #1', description: 'SVG stored on chain.', image_data: '<svg xmlns="http://www.w3.org/2000/svg"/>', attributes: [] }),
    )
    expect(result).toEqual({ score: '75%', errors: [], warnings: [], valid: true })
    expect(screen.getByText(/^Image: <svg xmlns=/)).toBeInTheDocument()
  })

  it('requires image or image_data, and image_data to be a string', async () => {
    render(<NftMetadataValidatorTool />)
    const missing = await validate(JSON.stringify({ name: 'Example #1', description: 'A sample token.', attributes: [] }))
    expect(missing.errors).toEqual(["Missing required field: 'image' (or 'image_data')"])
    expect(missing.score).toBe('55%')
    const notString = await validate(JSON.stringify({ name: 'Example #1', description: 'A sample token.', image_data: 1, attributes: [] }))
    expect(notString.errors).toEqual(["'image_data' must be a string (raw SVG)"])
    expect(notString.score).toBe('55%')
  })

  it('accepts an animation_url without a file extension', async () => {
    render(<NftMetadataValidatorTool />)
    for (const animationUrl of [
      'https://example.com/animation/1',
      'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi',
      'https://example.com',
      'data:text/html;base64,PGgxPmhpPC9oMT4=',
    ]) {
      const result = await validate(
        JSON.stringify({
          name: 'Example #1',
          description: 'A sample token.',
          image: 'https://example.com/1.png',
          animation_url: animationUrl,
          attributes: [],
        }),
      )
      expect(result).toEqual({ score: '85%', errors: [], warnings: [], valid: true })
    }
  })

  it('warns about an uncommon animation_url extension and does not score it', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(
      JSON.stringify({
        name: 'Example #1',
        description: 'A sample token.',
        image: 'https://example.com/1.png',
        animation_url: 'https://example.com/animation/1.gif?v=2',
        attributes: [],
      }),
    )
    expect(result.warnings).toEqual(["'animation_url' has uncommon extension: .gif"])
    expect(result.score).toBe('75%')
  })

  it('scores only the fields that pass their checks', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(
      JSON.stringify({
        name: 'Example #1',
        description: 'A sample token.',
        image: 'Qm1234',
        external_url: 'example.com',
        background_color: 'blue',
        attributes: [{ value: 'Gold' }],
      }),
    )
    expect(result.score).toBe('40%')
    expect(result.errors).toEqual(["'image' should use ipfs://, https://, ar://, or data: URI"])
  })

  it('flags http:// images and non-http external_url values', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate(
      JSON.stringify({
        name: 'Example #1',
        description: 'A sample token.',
        image: 'http://example.com/1.png',
        external_url: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi',
        attributes: [],
      }),
    )
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([
      'Using http:// for image (https:// is recommended for security)',
      "'external_url' should be a valid HTTP(S) URL",
    ])
  })

  it('reports invalid JSON', async () => {
    render(<NftMetadataValidatorTool />)
    const result = await validate('{"name": "Example #1",}')
    expect(result).toEqual({ score: '0%', errors: ['Invalid JSON format'], warnings: [], valid: false })
  })

  it('rewrites ipfs:// to the ipfs.io gateway in URI mode and reports HTTP errors', async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, status: 404, statusText: 'Not Found', json: async () => ({}) }))
    vi.stubGlobal('fetch', fetchMock)
    render(<NftMetadataValidatorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'URI Input' }))
    fireEvent.change(screen.getByPlaceholderText(/^ipfs:\/\//), {
      target: { value: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Validate Metadata' }))
    await waitFor(() => expect(screen.getByText('HTTP 404: Not Found')).toBeInTheDocument())
    expect(fetchMock).toHaveBeenCalledWith('https://ipfs.io/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1')
  })
})
