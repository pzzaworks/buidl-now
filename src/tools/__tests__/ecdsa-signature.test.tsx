import { describe, it, expect } from 'vitest'
import { compactSignatureToSignature, type Hex } from 'viem'
import { parseEcdsaSignature, SECP256K1_HALF_N, SECP256K1_N } from '@/lib/web3/ecdsa-signature'
import { render, screen, fireEvent } from '@testing-library/react'
import { EcdsaSignatureTool } from '../ecdsa-signature'

describe('EcdsaSignatureTool', () => {
  it('renders without crashing', () => {
    render(<EcdsaSignatureTool />)
    expect(screen.getByText('Signature (hex string)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /parse/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument()
  })

  it('parses a valid 65-byte signature', () => {
    render(<EcdsaSignatureTool />)

    // Valid 65-byte signature (130 hex chars)
    const signature = '0x' + 'a'.repeat(64) + 'b'.repeat(64) + '1b'

    const textarea = screen.getByPlaceholderText(/0xabcdef/i)
    fireEvent.change(textarea, { target: { value: signature } })

    const parseButton = screen.getByRole('button', { name: /parse/i })
    fireEvent.click(parseButton)

    expect(screen.getByText('Component: r')).toBeInTheDocument()
    expect(screen.getByText('Component: s')).toBeInTheDocument()
    expect(screen.getByText('Component: v')).toBeInTheDocument()
    expect(screen.getByText('Y Parity')).toBeInTheDocument()
  })

  it('parses a valid 64-byte signature', () => {
    render(<EcdsaSignatureTool />)

    // Valid 64-byte signature (128 hex chars)
    const signature = '0x' + 'c'.repeat(128)

    const textarea = screen.getByPlaceholderText(/0xabcdef/i)
    fireEvent.change(textarea, { target: { value: signature } })

    const parseButton = screen.getByRole('button', { name: /parse/i })
    fireEvent.click(parseButton)

    expect(screen.getByText('Component: r')).toBeInTheDocument()
    expect(screen.getByText('Component: s')).toBeInTheDocument()
  })

  it('shows error for invalid hex string', () => {
    render(<EcdsaSignatureTool />)

    const textarea = screen.getByPlaceholderText(/0xabcdef/i)
    fireEvent.change(textarea, { target: { value: '0xghijkl' } })

    const parseButton = screen.getByRole('button', { name: /parse/i })
    fireEvent.click(parseButton)

    expect(screen.getByText(/invalid hex string/i)).toBeInTheDocument()
  })

  it('shows error for invalid signature length', () => {
    render(<EcdsaSignatureTool />)

    // Too short signature
    const signature = '0x' + 'a'.repeat(100)

    const textarea = screen.getByPlaceholderText(/0xabcdef/i)
    fireEvent.change(textarea, { target: { value: signature } })

    const parseButton = screen.getByRole('button', { name: /parse/i })
    fireEvent.click(parseButton)

    expect(screen.getByText(/signature must be 64 or 65 bytes/i)).toBeInTheDocument()
  })

  it('handles reset correctly', () => {
    render(<EcdsaSignatureTool />)

    const signature = '0x' + 'a'.repeat(64) + 'b'.repeat(64) + '1b'

    const textarea = screen.getByPlaceholderText(/0xabcdef/i)
    fireEvent.change(textarea, { target: { value: signature } })

    const parseButton = screen.getByRole('button', { name: /parse/i })
    fireEvent.click(parseButton)

    expect(screen.getByText('Component: r')).toBeInTheDocument()

    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)

    expect(textarea).toHaveValue('')
    expect(screen.queryByText('Component: r')).not.toBeInTheDocument()
  })

  it('parses signature without 0x prefix', () => {
    render(<EcdsaSignatureTool />)

    // Without 0x prefix
    const signature = 'a'.repeat(64) + 'b'.repeat(64) + '1c'

    const textarea = screen.getByPlaceholderText(/0xabcdef/i)
    fireEvent.change(textarea, { target: { value: signature } })

    const parseButton = screen.getByRole('button', { name: /parse/i })
    fireEvent.click(parseButton)

    expect(screen.getByText('Component: r')).toBeInTheDocument()
  })

  it('displays info about ECDSA signatures', () => {
    render(<EcdsaSignatureTool />)
    expect(screen.getByText('About ECDSA Signatures')).toBeInTheDocument()
    expect(screen.getByText(/27 or 28: Legacy Ethereum signatures/i)).toBeInTheDocument()
  })
})

describe('parseEcdsaSignature', () => {
  const r = '0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4'
  const s = '0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157'

  it('gives the values quoted in the code snippet', () => {
    const full = parseEcdsaSignature(`${r}${s.slice(2)}1c`)
    expect([full.v, full.recovery, full.highS]).toEqual([28, { kind: 'legacy', yParity: 1 }, false])
    const compact = parseEcdsaSignature(`${r}d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157`)
    expect([compact.v, compact.recovery, compact.s]).toEqual([28, { kind: 'compact', yParity: 1 }, s])
  })

  it('normalises a high-s compact signature into the compact form with the parity flipped', () => {
    const highS = SECP256K1_HALF_N + 1n // below 2^255, so it fits a compact signature
    const word = (value: bigint) => value.toString(16).padStart(64, '0')
    const parsed = parseEcdsaSignature(`${r}${word(highS)}`)
    expect(parsed.highS).toBe(true)
    expect(parsed.recovery).toEqual({ kind: 'compact', yParity: 0 })
    const low = parsed.lowSSignature as Hex
    // viem decodes the normalised form to s' = n - s with y parity 1.
    expect(compactSignatureToSignature({ r: low.slice(0, 66) as Hex, yParityAndS: `0x${low.slice(66)}` })).toEqual({
      r,
      s: `0x${word(SECP256K1_N - highS)}`,
      yParity: 1,
    })
  })

  it('reads EIP-155 v values with chainId = (v - 35) >> 1', () => {
    expect(parseEcdsaSignature(`${r}${s.slice(2)}23`).recovery).toEqual({ kind: 'eip155', yParity: 0, chainId: 0 })
    expect(parseEcdsaSignature(`${r}${s.slice(2)}26`).recovery).toEqual({ kind: 'eip155', yParity: 1, chainId: 1 })
    expect(parseEcdsaSignature(`${r}${s.slice(2)}1d`).recovery).toEqual({ kind: 'invalid' })
  })
})
