import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { validateMnemonic } from '@scure/bip39'
import { wordlist } from '@scure/bip39/wordlists/english'
import { toHex, type Hex } from 'viem'
import { mnemonicToAccount, privateKeyToAccount } from 'viem/accounts'
import { MultiChainAddressDeriverTool, multiChainAddressDeriverConfig } from '../multi-chain-address-deriver'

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

const account0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
const checksumError =
  'Invalid BIP-39 checksum: every word is in the word list, but the phrase does not check out. Look for a mistyped, swapped or missing word.'

// The all-zero-entropy BIP-39 test vectors at m/44'/60'/0'/0/0. The 12-word
// address is the widely published one for "abandon ... about".
const abandonVectors: Array<[number, string, string]> = [
  [12, `${'abandon '.repeat(11)}about`, '0x9858EfFD232B4033E47d90003D41EC34EcaEda94'],
  [15, `${'abandon '.repeat(14)}address`, '0x54bE88525B024a20229Fe7f6F62DC0884e4aAA0a'],
  [18, `${'abandon '.repeat(17)}agent`, '0x197A1bEE163923815Ba58EaD0F14B3Fcd8C5926d'],
  [21, `${'abandon '.repeat(20)}admit`, '0x15cc2210a0AFbb1A2d80Dd3D585aA94eBa6c10E0'],
  [24, `${'abandon '.repeat(23)}art`, '0xF278cF59F82eDcf871d630F28EcC8056f25C1cdb'],
]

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

  it('checks the BIP-39 checksum', () => {
    const twelveTests = 'test test test test test test test test test test test test'
    expect(validateMnemonic(twelveTests, wordlist)).toBe(false)
    expect(validateMnemonic(phrase, wordlist)).toBe(true)
    expect(deriveFromPhrase(twelveTests)).toEqual({ addresses: [], error: checksumError })
  })

  it('names the words that are not in the BIP-39 English word list', () => {
    expect(deriveFromPhrase(phrase.replace('junk', 'junky'))).toEqual({
      addresses: [],
      error: 'Not in the BIP-39 English word list: junky',
    })
  })

  it.each([
    ['a capital first word', `Test${phrase.slice(4)}`],
    ['all capitals', phrase.toUpperCase()],
    ['a trailing space', `${phrase} `],
    ['one word per line', phrase.replace(/ /g, '\n')],
    ['double spaces', phrase.replace(/ /g, '  ')],
    ['full-width letters', phrase.replace('junk', '\uFF4A\uFF55\uFF4E\uFF4B')],
  ])('normalizes a phrase with %s to account #0', (_, value) => {
    expect(deriveFromPhrase(value)).toEqual({ addresses: sevenTimes(account0), error: null })
  })

  it.each(abandonVectors)('accepts the %i-word abandon vector', (words, value, address) => {
    expect(value.split(' ')).toHaveLength(words)
    expect(validateMnemonic(value, wordlist)).toBe(true)
    expect(mnemonicToAccount(value).address).toBe(address)
    expect(deriveFromPhrase(value)).toEqual({ addresses: sevenTimes(address), error: null })
  })

  it.each([
    ['', 'Mnemonic phrase is required'],
    ['test test test', 'Mnemonic must have 12, 15, 18, 21 or 24 words (got 3)'],
    [
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'Mnemonic must have 12, 15, 18, 21 or 24 words (got 16)',
    ],
  ])('rejects the phrase %j', (value, error) => {
    expect(deriveFromPhrase(value)).toEqual({ addresses: [], error })
  })

  it('quotes real, viem-derived values in the tool config samples', () => {
    const text = [
      ...(multiChainAddressDeriverConfig.examples ?? []).map((example) => String(example.content)),
      multiChainAddressDeriverConfig.codeSnippet ?? '',
    ].join('\n')
    for (const address of text.match(/0x[0-9a-fA-F]{40,}/g) ?? []) {
      // Every quoted hex value is a 20-byte address or the 32-byte demo key.
      expect([42, 66]).toContain(address.length)
    }
    const abandon12 = abandonVectors[0][1]
    expect(text).toContain(abandon12)
    for (const [index, address] of [
      '0x9858EfFD232B4033E47d90003D41EC34EcaEda94',
      '0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0',
      '0xb6716976A3ebe8D39aCEB04372f22Ff8e6802D7A',
    ].entries()) {
      expect(text).toContain(address)
      expect(mnemonicToAccount(abandon12, { addressIndex: index }).address).toBe(address)
      expect(deriveFromPhrase(abandon12, `m/44'/60'/0'/0/${index}`).addresses[0]).toBe(address)
    }
    const demoKey = `0x${'0'.repeat(63)}1` as const
    expect(text).toContain(demoKey)
    expect(text).toContain('0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf')
    expect(privateKeyToAccount(demoKey).address).toBe('0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf')
    expect(deriveFromKey(demoKey).addresses[0]).toBe('0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf')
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
