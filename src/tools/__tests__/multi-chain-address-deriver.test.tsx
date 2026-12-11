import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { mnemonicToAccount } from 'viem/accounts'
import { MultiChainAddressDeriverTool } from '../multi-chain-address-deriver'

// The public BIP-39 test vector (entropy of all zeros). Never use it for real funds.
const ABANDON_12 = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'

function deriveMnemonic(value: string) {
  render(<MultiChainAddressDeriverTool />)
  fireEvent.change(screen.getByPlaceholderText(/word1 word2 word3/i), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: /derive addresses/i }))
}

function firstAddress(): string | undefined {
  return document.querySelector<HTMLInputElement>('input[readonly]')?.value
}

describe('MultiChainAddressDeriverTool', () => {
  it('renders without crashing', () => {
    render(<MultiChainAddressDeriverTool />)
    expect(screen.getByText('Security Warning')).toBeInTheDocument()
    expect(screen.getByText('Input Type')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /mnemonic phrase/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /private key/i })).toBeInTheDocument()
  })

  it('shows mnemonic input by default', () => {
    render(<MultiChainAddressDeriverTool />)
    expect(screen.getByText('Mnemonic Phrase (12, 15, 18, 21 or 24 words)')).toBeInTheDocument()
    expect(screen.getByText('Derivation Path')).toBeInTheDocument()
  })

  it('switches to private key input', () => {
    render(<MultiChainAddressDeriverTool />)

    const privateKeyButton = screen.getByRole('button', { name: /private key/i })
    fireEvent.click(privateKeyButton)

    // There will be multiple "Private Key" elements (button + label)
    expect(screen.getAllByText('Private Key').length).toBeGreaterThan(0)
    expect(screen.queryByText('Mnemonic Phrase (12, 15, 18, 21 or 24 words)')).not.toBeInTheDocument()
  })

  it('has derive addresses button', () => {
    render(<MultiChainAddressDeriverTool />)
    expect(screen.getByRole('button', { name: /derive addresses/i })).toBeInTheDocument()
  })

  it('shows error for invalid mnemonic', () => {
    render(<MultiChainAddressDeriverTool />)

    const mnemonicTextarea = screen.getByPlaceholderText(/word1 word2 word3/i)
    fireEvent.change(mnemonicTextarea, { target: { value: 'invalid mnemonic' } })

    const deriveButton = screen.getByRole('button', { name: /derive addresses/i })
    fireEvent.click(deriveButton)

    expect(screen.getByText('Mnemonic must have 12, 15, 18, 21 or 24 words (got 2)')).toBeInTheDocument()
  })

  it('shows error for empty mnemonic', () => {
    render(<MultiChainAddressDeriverTool />)

    const deriveButton = screen.getByRole('button', { name: /derive addresses/i })
    fireEvent.click(deriveButton)

    expect(screen.getByText(/mnemonic phrase is required/i)).toBeInTheDocument()
  })

  it('shows error for invalid private key length', () => {
    render(<MultiChainAddressDeriverTool />)

    const privateKeyButton = screen.getByRole('button', { name: /private key/i })
    fireEvent.click(privateKeyButton)

    const privateKeyInput = screen.getByPlaceholderText(/0x1234567890abcdef/i)
    fireEvent.change(privateKeyInput, { target: { value: '0x123' } })

    const deriveButton = screen.getByRole('button', { name: /derive addresses/i })
    fireEvent.click(deriveButton)

    expect(screen.getByText(/invalid private key length/i)).toBeInTheDocument()
  })

  it('shows error for empty private key', () => {
    render(<MultiChainAddressDeriverTool />)

    const privateKeyButton = screen.getByRole('button', { name: /private key/i })
    fireEvent.click(privateKeyButton)

    const deriveButton = screen.getByRole('button', { name: /derive addresses/i })
    fireEvent.click(deriveButton)

    expect(screen.getByText(/private key is required/i)).toBeInTheDocument()
  })

  it('has default derivation path', () => {
    render(<MultiChainAddressDeriverTool />)

    const derivationPathInput = screen.getByPlaceholderText("m/44'/60'/0'/0/0")
    expect(derivationPathInput).toHaveValue("m/44'/60'/0'/0/0")
  })

  it('shows security warnings', () => {
    render(<MultiChainAddressDeriverTool />)
    expect(screen.getByText(/this tool runs entirely in your browser/i)).toBeInTheDocument()
    expect(screen.getByText(/never share your private key or mnemonic/i)).toBeInTheDocument()
  })

  it('derives address from valid private key', () => {
    render(<MultiChainAddressDeriverTool />)

    const privateKeyButton = screen.getByRole('button', { name: /private key/i })
    fireEvent.click(privateKeyButton)

    // Low-entropy demo key 0x00...01, without the 0x prefix
    const privateKey = '0'.repeat(63) + '1'

    const privateKeyInput = screen.getByPlaceholderText(/0x1234567890abcdef/i)
    fireEvent.change(privateKeyInput, { target: { value: privateKey } })

    const deriveButton = screen.getByRole('button', { name: /derive addresses/i })
    fireEvent.click(deriveButton)

    expect(screen.getByText('Addresses Across Chains')).toBeInTheDocument()
    expect(screen.getByText('Ethereum')).toBeInTheDocument()
    expect(screen.getByText('Polygon')).toBeInTheDocument()
    expect(screen.getByText('Arbitrum')).toBeInTheDocument()
    expect(firstAddress()).toBe('0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf')
  })

  it('derives the abandon ... about test vector like viem', () => {
    deriveMnemonic(ABANDON_12)
    expect(firstAddress()).toBe('0x9858EfFD232B4033E47d90003D41EC34EcaEda94')
    expect(firstAddress()).toBe(mnemonicToAccount(ABANDON_12).address)
  })

  it('rejects words that are not in the BIP-39 English word list', () => {
    deriveMnemonic(ABANDON_12.replace('about', 'abuot').replace('abandon', 'abandn'))
    expect(screen.getByText('Not in the BIP-39 English word list: abandn, abuot')).toBeInTheDocument()
    expect(firstAddress()).toBeUndefined()
  })

  it('rejects a phrase with a bad checksum', () => {
    deriveMnemonic(ABANDON_12.replace('about', 'abandon'))
    expect(screen.getByText(/Invalid BIP-39 checksum/)).toBeInTheDocument()
    expect(firstAddress()).toBeUndefined()
  })

  it('normalizes case and whitespace before deriving', () => {
    deriveMnemonic(`  ${ABANDON_12.toUpperCase().replace(/ /g, ' \n\t ')}  `)
    expect(firstAddress()).toBe('0x9858EfFD232B4033E47d90003D41EC34EcaEda94')
  })

  it('treats a whitespace-only phrase as empty', () => {
    deriveMnemonic('   ')
    expect(screen.getByText(/mnemonic phrase is required/i)).toBeInTheDocument()
  })
})
