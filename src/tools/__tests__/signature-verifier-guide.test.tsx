import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { hashMessage, parseSignature, recoverMessageAddress, serializeSignature, type Hex } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { SignatureVerifierTool } from '../signature-verifier'

// Every message, signature, hash and address quoted in
// src/guides/en/signature-verifier.tsx. Signatures are made with the demo private
// key 1, a trivially guessable key that must never hold funds.

afterEach(cleanup)

const account = privateKeyToAccount('0x0000000000000000000000000000000000000000000000000000000000000001')
const signer = '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf'
const message = 'Hello, Ethereum!'
const signature =
  '0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b'

type Verdict = 'match' | 'no match' | 'none'

async function verify(msg: string, sig: string, expected = ''): Promise<{ recovered: string | null; verdict: Verdict }> {
  render(<SignatureVerifierTool />)
  fireEvent.change(screen.getByPlaceholderText('Hello, Ethereum!'), { target: { value: msg } })
  const [signatureField, addressField] = screen.getAllByPlaceholderText('0x...')
  fireEvent.change(signatureField, { target: { value: sig } })
  fireEvent.change(addressField, { target: { value: expected } })
  fireEvent.click(screen.getByRole('button', { name: 'Verify Signature' }))
  // Recovery is async; give it time to settle, then read whatever is shown.
  await new Promise((resolve) => setTimeout(resolve, 100))
  const readonly = document.querySelector<HTMLInputElement>('input[readonly]')
  const verdict: Verdict = screen.queryByText('Signature matches expected address')
    ? 'match'
    : screen.queryByText('Signature does not match expected address')
      ? 'no match'
      : 'none'
  cleanup()
  return { recovered: readonly?.value ?? null, verdict }
}

describe('signature verifier guide', () => {
  it('reproduces the signature and its EIP-191 hash with viem', async () => {
    expect(account.address).toBe(signer)
    expect(await account.signMessage({ message })).toBe(signature)
    expect(hashMessage(message)).toBe('0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86')
    expect(new TextEncoder().encode(message).length).toBe(16)
    expect(await recoverMessageAddress({ message, signature })).toBe(signer)
  })

  it('recovers the signer and compares it with the expected address', async () => {
    expect(await verify(message, signature)).toEqual({ recovered: signer, verdict: 'none' })
    expect(await verify(message, signature, signer)).toEqual({ recovered: signer, verdict: 'match' })
    expect(await verify(message, signature, signer.toLowerCase())).toEqual({ recovered: signer, verdict: 'match' })
  })

  it('recovers a different address for a changed message', async () => {
    expect(await verify(`${message} `, signature, signer)).toEqual({
      recovered: '0x25C6C2A50462F648F52bc009474461E52426076c',
      verdict: 'no match',
    })
    expect(await verify('Hello, ethereum!', signature, signer)).toEqual({
      recovered: '0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e',
      verdict: 'no match',
    })
  })

  it('shows no verdict for an expected address that is not a valid address', async () => {
    expect(await verify(message, signature, 'not-an-address')).toEqual({ recovered: signer, verdict: 'none' })
    // Mixed case with a broken EIP-55 checksum (first letter e instead of E).
    expect(await verify(message, signature, '0x7e5F4552091A69125d5DfCb7b8C2659029395Bdf')).toEqual({
      recovered: signer,
      verdict: 'none',
    })
  })

  it('accepts v as 27/28 or 0/1, and a high-s signature', async () => {
    expect(await verify(message, `${signature.slice(0, 130)}00`, signer)).toEqual({ recovered: signer, verdict: 'match' })
    const { r, s, yParity } = parseSignature(signature as Hex)
    const n = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n
    const highS = serializeSignature({
      r,
      s: `0x${(n - BigInt(s)).toString(16).padStart(64, '0')}`,
      yParity: yParity === 0 ? 1 : 0,
    })
    expect(await verify(message, highS, signer)).toEqual({ recovered: signer, verdict: 'match' })
  })

  it.each([
    ['64-byte compact signature', signature.slice(0, 130)],
    ['EIP-155 style v = 37', `${signature.slice(0, 130)}25`],
    ['missing 0x', signature.slice(2)],
    ['leading space', ` ${signature}`],
    ['trailing line break', `${signature}\n`],
    ['truncated signature', '0x1234'],
  ])('shows nothing at all for a %s', async (_name, sig) => {
    expect(await verify(message, sig, signer)).toEqual({ recovered: null, verdict: 'none' })
  })

  it('treats a hex-looking message as text, not bytes', async () => {
    const asText = await account.signMessage({ message: '0x1234' })
    const asBytes = await account.signMessage({ message: { raw: '0x1234' } })
    expect(await verify('0x1234', asText, signer)).toEqual({ recovered: signer, verdict: 'match' })
    expect(await verify('0x1234', asBytes, signer)).toEqual({
      recovered: '0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde',
      verdict: 'no match',
    })
  })

  it('shows nothing when the message or the signature is empty', async () => {
    expect(await verify('', signature, signer)).toEqual({ recovered: null, verdict: 'none' })
    await waitFor(() => expect(screen.queryByText('Recovered Signer Address')).toBeNull())
  })
})
