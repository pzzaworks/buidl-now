import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { BytecodeDifferTool } from '../bytecode-differ'

// Every score and message quoted in src/guides/en/bytecode-differ.tsx.

const hashA = '11'.repeat(32)
const hashB = '22'.repeat(32)
/** Solidity's CBOR metadata ({ipfs, solc 0.8.28}) and its 2-byte length 0x0033. */
const meta = (hash: string) => `a2646970667358221220${hash}64736f6c634300081c0033`
const code = '6080604052348015600e575f80fd5b50602a5f5500'

async function compare(a: string, b: string): Promise<string> {
  render(<BytecodeDifferTool />)
  const [first, second] = screen.getAllByRole('textbox')
  fireEvent.change(first, { target: { value: a } })
  fireEvent.change(second, { target: { value: b } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare Bytecode' }))
  await waitFor(() => expect(screen.getByText('Similarity Score')).toBeInTheDocument())
  const all = document.body.textContent ?? ''
  const text = all.slice(all.indexOf('Similarity Score'))
  cleanup()
  return text
}

describe('bytecode differ guide examples', () => {
  it('scores builds that differ only in the metadata hash as identical', async () => {
    const text = await compare('0x' + code + meta(hashA), '0x' + code + meta(hashB))
    expect(text).toContain('Similarity Score100% Bytecodes are identical')
    // The Metadata Hash box shows the CBOR without the trailing 0033 length.
    expect(text).toContain(`Bytecode 1:${meta(hashA).slice(0, -4)}Bytecode 2:${meta(hashB).slice(0, -4)}`)
    expect(meta(hashA).slice(0, -4)).toHaveLength(102)
  })

  it('scores a one-byte change', async () => {
    const text = await compare('0x' + code + meta(hashA), '0x' + code.replace('602a', '602b') + meta(hashA))
    expect(text).toContain('Similarity Score95.24%1 difference(s) detected')
  })

  it('scores a one-byte insertion much lower, because bytes are compared by position', async () => {
    const text = await compare('0x' + code + meta(hashA), '0x' + code.replace('602a', '5b602a') + meta(hashA))
    expect(text).toContain('Similarity Score72.73%1 difference(s) detected')
  })

  it('compares the whole input when it has no metadata trailer', async () => {
    const text = await compare(code, code.replace('602a', '602b'))
    expect(text).toContain('Similarity Score95.24%1 difference(s) detected')
    expect(text).not.toContain('Metadata Hash')
  })

  it('reads the trailer length from the last 2 bytes, so an a264 inside the code stays code', async () => {
    // PUSH1 0xa2 then 0x64 puts "a264" in the code. The trailer is still found
    // from its 0x0033 length, and the change at 602a is scored.
    const one = '0x60a264' + code + meta(hashA)
    const two = '0x60a264' + code.replace('602a', '602b') + meta(hashA)
    const text = await compare(one, two)
    expect(text).toContain('Similarity Score95.83%1 difference(s) detected')
    expect(text).toContain(`Bytecode 1:${meta(hashA).slice(0, -4)}Bytecode 2:`)
  })

  it('recognizes the shorter trailer of bytecodeHash none', async () => {
    // {solc: 0.8.28} is 10 bytes of CBOR, so the input ends in 000a.
    const none = 'a164736f6c634300081c000a'
    const text = await compare('0x' + code + none, '0x' + code + none)
    expect(text).toContain('Similarity Score100% Bytecodes are identical')
    expect(text).toContain('Bytecode 1:a164736f6c634300081c')
  })

  it('leaves the input intact when the last 2 bytes do not describe a CBOR map', async () => {
    // Ends in 0033, but the 51 bytes before it do not start with a map header,
    // so the whole input (including the changed final bytes) is compared as code.
    const fake = '00'.repeat(51) + '0033'
    const text = await compare('0x' + code + fake, '0x' + code + fake.replace(/^00/, '01'))
    expect(text).not.toContain('Metadata Hash')
    expect(text).toContain('1 difference(s) detected')
    // Ends in 0033 but is shorter than 51 + 2 bytes: kept as code too.
    const short = await compare('0x' + code + '0033', '0x' + code + '0033')
    expect(short).not.toContain('Metadata Hash')
    expect(short).toContain('Similarity Score100% Bytecodes are identical')
  })
})

describe('bytecode differ with empty code', () => {
  it('reports 0% and no differences for two empty values such as eth_getCode of an EOA', async () => {
    const text = await compare('0x', '0x')
    expect(text).toContain('Similarity Score0%0 difference(s) detected')
  })
})
