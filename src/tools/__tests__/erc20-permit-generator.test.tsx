import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Erc20PermitGeneratorTool } from '../erc20-permit-generator'
import { buildPermitTypedData, hashPermit } from '@/lib/web3/permit'

// USDC's DOMAIN_SEPARATOR() on Ethereum mainnet (name "USD Coin", version "2").
const usdcDomainSeparator = '0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335'

describe('Erc20PermitGeneratorTool', () => {
  it('renders the inputs and never asks for a private key', () => {
    render(<Erc20PermitGeneratorTool />)
    for (const label of [
      'Token Name',
      'Version',
      'Chain ID',
      'Token Contract Address (verifyingContract)',
      'Owner Address',
      'Spender Address',
      'Value (raw units)',
      'Nonce',
      'Deadline (Unix seconds)',
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    expect(screen.getByText(/never asks for a private key/i)).toBeInTheDocument()
    expect(screen.queryByText(/^Private Key/i)).not.toBeInTheDocument()
    expect(document.querySelector('input[type="password"]')).toBeNull()
  })

  it('builds the USDC example: typed data, its real domain separator and a digest, no fake signature', () => {
    render(<Erc20PermitGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load USDC example' }))

    expect(screen.getByDisplayValue(usdcDomainSeparator)).toBeInTheDocument()
    expect(screen.getByText('EIP-712 Digest (what the owner signs)')).toBeInTheDocument()
    const { digest } = hashPermit(
      buildPermitTypedData({
        name: 'USD Coin',
        version: '2',
        chainId: '1',
        verifyingContract: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        owner: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
        spender: '0x000000000022D473030F116dDEE9F6B43aC78BA3',
        value: '1000000000',
        nonce: '0',
        deadline: '1893456000',
      }),
    )
    expect(screen.getByDisplayValue(digest)).toBeInTheDocument()
    const typedData = screen.getByDisplayValue(/"primaryType": "Permit"/)
    expect((typedData as HTMLTextAreaElement).value).toContain('"name": "USD Coin"')
    expect((typedData as HTMLTextAreaElement).value).toContain('"version": "2"')

    // No placeholder r/s values anywhere.
    expect(document.body.textContent ?? '').not.toMatch(/0x(a{64}|b{64})/)
    expect(screen.queryByText(/Permit Signature \(Example\)/)).not.toBeInTheDocument()
  })

  it('names the field with invalid input', () => {
    render(<Erc20PermitGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Build Typed Data and Digest' }))
    expect(screen.getByText('Token Name is required.')).toBeInTheDocument()
  })

  it('sets the deadline 24 hours ahead', () => {
    render(<Erc20PermitGeneratorTool />)
    const before = Math.floor(Date.now() / 1000) + 86400
    fireEvent.click(screen.getByRole('button', { name: 'Set to 24 hours from now' }))
    const input = screen.getByPlaceholderText('1893456000') as HTMLInputElement
    expect(Number(input.value)).toBeGreaterThanOrEqual(before)
    expect(Number(input.value)).toBeLessThanOrEqual(before + 5)
  })

  it('resets the form', () => {
    render(<Erc20PermitGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load USDC example' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.queryByDisplayValue(usdcDomainSeparator)).not.toBeInTheDocument()
    expect(screen.getByPlaceholderText('USD Coin')).toHaveValue('')
  })
})
