import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { validateMnemonic } from '@scure/bip39'
import { wordlist } from '@scure/bip39/wordlists/english'
import { toHex, type Hex } from 'viem'
import { mnemonicToAccount, privateKeyToAccount } from 'viem/accounts'
import { MultiChainAddressDeriverTool } from '../multi-chain-address-deriver'

// Every phrase, path, address and message quoted in
// src/guides/en/multi-chain-address-deriver.tsx. The phrase is the public
// Hardhat/Anvil test mnemonic: anyone can spend from the accounts it derives.

afterEach(cleanup)

const phrase = 'test test test test test test test test test test test junk'
const pathField = "m/44'/60'/0'/0/0"

/** Account #0's private key, derived from the test phrase at the default path. */
function account0Key(): Hex {
  const privateKey = mnemonicToAccount(phrase).getHdKey().privateKey
  if (!privateKey) throw new Error('The derived HD key has no private key')
  return toHex(privateKey)
}

const testKey = account0Key()

interface Outcome {
  addresses: string[]
  error: string | null
}

function readOutcome(): Outcome {
  const addresses = Array.from(document.querySelectorAll<HTMLInputElement>('input[readonly]')).map((i) => i.value)
  const error = document.querySelector('div.p-3 > div.text-xs')?.textContent ?? null
  return { addresses, error }
}

function deriveFromPhrase(value: string, path?: string): Outcome {
  render(<MultiChainAddressDeriverTool />)
  fireEvent.change(screen.getByPlaceholderText('word1 word2 word3 ... word12'), { target: { value } })
  if (path !== undefined) fireEvent.change(screen.getByPlaceholderText(pathField), { target: { value: path } })
  fireEvent.click(screen.getByRole('button', { name: 'Derive Addresses' }))
  const outcome = readOutcome()
  cleanup()
  return outcome
}

function deriveFromKey(value: string): Outcome {
  render(<MultiChainAddressDeriverTool />)
  fireEvent.click(screen.getByRole('button', { name: 'Private Key' }))
  fireEvent.change(screen.getByPlaceholderText('0x1234567890abcdef...'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Derive Addresses' }))
  const outcome = readOutcome()
  cleanup()
  return outcome
}

const sevenTimes = (address: string) => Array.from({ length: 7 }, () => address)

describe('multi-chain address deriver guide', () => {
  it.each([
    [undefined, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'],
    ["m/44'/60'/0'/0/1", '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'],
    ["m/44'/60'/0'/0/2", '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'],
    ["m/44'/60'/1'/0/0", '0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650'],
    ["m/44'/60'/0'/0", '0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C'],
    ["m/44'/0'/0'/0/0", '0xE2Bd0016af6738548F37234744532CA93d0aDEa1'],
  ])('derives the test phrase at %s', (path, address) => {
    expect(mnemonicToAccount(phrase, { path: (path ?? pathField) as `m/44'/60'/${string}` }).address).toBe(address)
    expect(deriveFromPhrase(phrase, path)).toEqual({ addresses: sevenTimes(address), error: null })
  })

  it('derives the same address from the account #0 key', () => {
    const address = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
    expect(privateKeyToAccount(testKey).address).toBe(address)
    expect(deriveFromKey(testKey)).toEqual({ addresses: sevenTimes(address), error: null })
    expect(deriveFromKey(testKey.slice(2))).toEqual({ addresses: sevenTimes(address), error: null })
  })

  it('lists seven EVM chains with their chain ids and explorer links', () => {
    render(<MultiChainAddressDeriverTool />)
    fireEvent.change(screen.getByPlaceholderText('word1 word2 word3 ... word12'), { target: { value: phrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Derive Addresses' }))
    for (const [chain, id] of [
      ['Ethereum', 1],
      ['BSC', 56],
      ['Polygon', 137],
      ['Arbitrum', 42161],
      ['Optimism', 10],
      ['Avalanche', 43114],
      ['Base', 8453],
    ] as const) {
      expect(screen.getByText(chain)).toBeInTheDocument()
      expect(screen.getByText(`Chain ID: ${id}`)).toBeInTheDocument()
    }
    const links = screen.getAllByRole('link', { name: 'View on Explorer' }).map((a) => a.getAttribute('href'))
    expect(links[0]).toBe('https://etherscan.io/address/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266')
    expect(links).toHaveLength(7)
  })

  it('fills the path from a Use button without deriving again', () => {
    render(<MultiChainAddressDeriverTool />)
    fireEvent.change(screen.getByPlaceholderText('word1 word2 word3 ... word12'), { target: { value: phrase } })
    fireEvent.click(screen.getByRole('button', { name: 'Derive Addresses' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'Use' })[1])
    expect(screen.getByPlaceholderText(pathField)).toHaveValue("m/44'/60'/0'/0/1")
    expect(readOutcome().addresses[0]).toBe('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266')
    fireEvent.click(screen.getByRole('button', { name: 'Derive Addresses' }))
    expect(readOutcome().addresses[0]).toBe('0x70997970C51812dc3A010C7d01b50e0d17dc79C8')
    expect(screen.getByRole('button', { name: 'Reset & Clear Data' })).toBeInTheDocument()
  })

  it('does not check the BIP-39 checksum', () => {
    const twelveTests = 'test test test test test test test test test test test test'
    expect(validateMnemonic(twelveTests, wordlist)).toBe(false)
    expect(validateMnemonic(phrase, wordlist)).toBe(true)
    expect(deriveFromPhrase(twelveTests)).toEqual({
      addresses: sevenTimes('0x72e37d393c70823113a7176aC1F7C579d2C5623E'),
      error: null,
    })
  })

  it('derives a different wallet when the case of a word changes', () => {
    const capitalised = `Test${phrase.slice(4)}`
    expect(deriveFromPhrase(capitalised).addresses[0]).toBe('0xE8E86D6e7F415C801b5E67AA5f02fCCc09BF4Ab2')
    expect(deriveFromPhrase(phrase.toUpperCase()).addresses[0]).toBe('0x7916e0161697D23Df97090ad559A858EDF5d1A2e')
  })

  it.each([
    ['', 'Mnemonic phrase is required'],
    ['test test test', 'Mnemonic must be 12 or 24 words'],
    [
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'Mnemonic must be 12 or 24 words',
    ],
    [`${phrase} `, 'Invalid mnemonic'],
    [phrase.replace(/ /g, '\n'), 'Invalid mnemonic'],
    [phrase.replace(/ /g, '  '), 'Invalid mnemonic'],
  ])('rejects the phrase %j', (value, error) => {
    expect(deriveFromPhrase(value)).toEqual({ addresses: [], error })
  })

  it('rejects a path that does not start with m', () => {
    expect(deriveFromPhrase(phrase, "44'/60'/0'/0/0")).toEqual({ addresses: [], error: 'Path must start with "m" or "M"' })
  })

  it.each([
    ['', 'Private key is required'],
    [testKey.slice(0, 64), 'Invalid private key length (should be 64 hex characters)'],
    [`0x${'z'.repeat(64)}`, 'invalid private key, expected hex or 32 bytes, got string'],
  ])('rejects the key %j', (value, error) => {
    expect(deriveFromKey(value)).toEqual({ addresses: [], error })
  })
})
