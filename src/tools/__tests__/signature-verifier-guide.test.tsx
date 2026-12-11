import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import {
  hashMessage,
  parseSignature,
  recoverMessageAddress,
  serializeCompactSignature,
  serializeSignature,
  signatureToCompactSignature,
  type Hex,
} from 'viem'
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

interface Outcome {
  recovered: string | null
  verdict: Verdict
  error: string | null
}

async function verify(msg: string, sig: string, expected = ''): Promise<Outcome> {
  render(<SignatureVerifierTool />)
  fireEvent.change(screen.getByPlaceholderText('Hello, Ethereum!'), { target: { value: msg } })
  const [signatureField, addressField] = screen.getAllByPlaceholderText('0x...')
  fireEvent.change(signatureField, { target: { value: sig } })
  fireEvent.change(addressField, { target: { value: expected } })
  fireEvent.click(screen.getByRole('button', { name: 'Verify Signature' }))
  // Recovery is async: wait until either a recovered address or an error is shown.
  await waitFor(() =>
    expect(document.querySelector('input[readonly]') ?? screen.queryByRole('alert')).not.toBeNull(),
  )
  const readonly = document.querySelector<HTMLInputElement>('input[readonly]')
  const verdict: Verdict = screen.queryByText('Signature matches expected address')
    ? 'match'
    : screen.queryByText('Signature does not match expected address')
      ? 'no match'
      : 'none'
  const error = screen.queryByRole('alert')?.textContent?.trim() ?? null
  cleanup()
  return { recovered: readonly?.value ?? null, verdict, error }
}

const ok = (recovered: string, verdict: Verdict): Outcome => ({ recovered, verdict, error: null })
const failed = (error: string): Outcome => ({ recovered: null, verdict: 'none', error })

describe('signature verifier guide', () => {
  it('reproduces the signature and its EIP-191 hash with viem', async () => {
    expect(account.address).toBe(signer)
    expect(await account.signMessage({ message })).toBe(signature)
    expect(hashMessage(message)).toBe('0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86')
    expect(new TextEncoder().encode(message).length).toBe(16)
    expect(await recoverMessageAddress({ message, signature })).toBe(signer)
  })

  it('recovers the signer and compares it with the expected address', async () => {
    expect(await verify(message, signature)).toEqual(ok(signer, 'none'))
    expect(await verify(message, signature, signer)).toEqual(ok(signer, 'match'))
    expect(await verify(message, signature, signer.toLowerCase())).toEqual(ok(signer, 'match'))
    expect(await verify(message, signature, ` ${signer} `)).toEqual(ok(signer, 'match'))
  })

  it('recovers a different address for a changed message', async () => {
    expect(await verify(`${message} `, signature, signer)).toEqual(
      ok('0x25C6C2A50462F648F52bc009474461E52426076c', 'no match'),
    )
    expect(await verify('Hello, ethereum!', signature, signer)).toEqual(
      ok('0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e', 'no match'),
    )
  })

  it('rejects an expected address that is not a valid address', async () => {
    const invalid =
      'The expected signer address is not a valid address. Use 0x plus 40 hex characters; mixed case must have a correct EIP-55 checksum.'
    expect(await verify(message, signature, 'not-an-address')).toEqual(failed(invalid))
    // Mixed case with a broken EIP-55 checksum (first letter e instead of E).
    expect(await verify(message, signature, '0x7e5F4552091A69125d5DfCb7b8C2659029395Bdf')).toEqual(failed(invalid))
  })

  it('accepts v as 27/28 or 0/1, and a high-s signature', async () => {
    expect(await verify(message, `${signature.slice(0, 130)}00`, signer)).toEqual(ok(signer, 'match'))
    const { r, s, yParity } = parseSignature(signature as Hex)
    const n = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n
    const highS = serializeSignature({
      r,
      s: `0x${(n - BigInt(s)).toString(16).padStart(64, '0')}`,
      yParity: yParity === 0 ? 1 : 0,
    })
    expect(await verify(message, highS, signer)).toEqual(ok(signer, 'match'))
  })

  it('accepts 64-byte EIP-2098 compact signatures for both y parities', async () => {
    const compact = serializeCompactSignature(signatureToCompactSignature(parseSignature(signature as Hex)))
    // This signature has y parity 0, so its compact form is just r and s.
    expect(compact).toBe(signature.slice(0, 130))
    expect(await verify(message, compact, signer)).toEqual(ok(signer, 'match'))

    const odd = await account.signMessage({ message: 'Hello World!' })
    expect(odd.slice(-2)).toBe('1c')
    const oddCompact = serializeCompactSignature(signatureToCompactSignature(parseSignature(odd)))
    expect(oddCompact).toBe(
      '0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157',
    )
    render(<SignatureVerifierTool />)
    fireEvent.change(screen.getByPlaceholderText('Hello, Ethereum!'), { target: { value: 'Hello World!' } })
    fireEvent.change(screen.getAllByPlaceholderText('0x...')[0], { target: { value: oddCompact } })
    fireEvent.click(screen.getByRole('button', { name: 'Verify Signature' }))
    expect(await screen.findByDisplayValue(signer)).toBeInTheDocument()
    expect(
      screen.getByText(
        'Read as a 64-byte EIP-2098 compact signature: the y parity comes from the top bit of the second 32 bytes.',
      ),
    ).toBeInTheDocument()
  })

  it('ignores a missing 0x and whitespace around the signature', async () => {
    expect(await verify(message, signature.slice(2), signer)).toEqual(ok(signer, 'match'))
    expect(await verify(message, ` ${signature}`, signer)).toEqual(ok(signer, 'match'))
    expect(await verify(message, `${signature}\n`, signer)).toEqual(ok(signer, 'match'))
  })

  it.each([
    [
      'EIP-155 style v = 37',
      `${signature.slice(0, 130)}25`,
      'Unsupported v value 37: a message signature uses 27 or 28 (or 0 or 1).',
    ],
    [
      'truncated signature',
      '0x1234',
      'The signature must be 65 bytes (130 hex characters) or a 64-byte EIP-2098 compact signature (128 hex characters), but it has 4 hex characters.',
    ],
    ['non-hex signature', '0x1234zz', 'The signature is not a hex string.'],
  ])('shows an error for a %s', async (_name, sig, error) => {
    expect(await verify(message, sig, signer)).toEqual(failed(error))
  })

  it('explains a signature that cannot be recovered', async () => {
    const result = await verify(message, `0x${'00'.repeat(64)}1b`, signer)
    expect(result.recovered).toBeNull()
    expect(result.error).toMatch(/^Could not recover a signer: expected valid r/)
  })

  it('treats a hex-looking message as text, not bytes', async () => {
    const asText = await account.signMessage({ message: '0x1234' })
    const asBytes = await account.signMessage({ message: { raw: '0x1234' } })
    expect(await verify('0x1234', asText, signer)).toEqual(ok(signer, 'match'))
    expect(await verify('0x1234', asBytes, signer)).toEqual(ok('0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde', 'no match'))
  })

  it('asks for the message and the signature when they are empty', async () => {
    expect(await verify('', signature, signer)).toEqual(failed('Enter the message that was signed.'))
    expect(await verify(message, '', signer)).toEqual(failed('Enter the signature.'))
  })
})
