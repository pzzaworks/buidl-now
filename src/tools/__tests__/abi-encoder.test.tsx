import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { encodeAbiParameters, parseAbiParameters } from 'viem'
import { AbiEncoderTool } from '../abi-encoder'
import { AbiJsonNumberError, AbiJsonSyntaxError, parseAbiJson } from '@/lib/web3/abi-values'

// These tests run the real viem encoder and decoder; nothing is mocked.

afterEach(cleanup)

const vitalik = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
const word = (hex: string): string => hex.padStart(64, '0')
const transferArgs = `0x${word('d8da6bf26964af9d7eed9e03e53415d37aa96045')}${word('de0b6b3a7640000')}`

function encode(types: string, values: string): { output: string; error: string } {
  render(<AbiEncoderTool />)
  const boxes = screen.getAllByRole('textbox')
  fireEvent.change(boxes[0], { target: { value: types } })
  fireEvent.change(boxes[1], { target: { value: values } })
  fireEvent.click(screen.getByRole('button', { name: 'Encode' }))
  const output = screen.queryByText('Encoded Data')?.parentElement?.querySelector('textarea')?.value ?? ''
  const error = document.querySelector('div.font-medium.flex')?.textContent?.trim() ?? ''
  cleanup()
  return { output, error }
}

function decode(types: string, data: string): { output: string; error: string } {
  render(<AbiEncoderTool />)
  const boxes = screen.getAllByRole('textbox')
  fireEvent.change(boxes[2], { target: { value: types } })
  fireEvent.change(boxes[3], { target: { value: data } })
  fireEvent.click(screen.getByRole('button', { name: 'Decode' }))
  const output = screen.queryByText('Decoded Values')?.parentElement?.querySelector('textarea')?.value ?? ''
  const error = document.querySelector('div.font-medium.flex')?.textContent?.trim() ?? ''
  cleanup()
  return { output, error }
}

describe('AbiEncoderTool UI', () => {
  it('renders both panels with their inputs and buttons', () => {
    render(<AbiEncoderTool />)
    expect(screen.getByText('Encode ABI Parameters')).toBeInTheDocument()
    expect(screen.getByText('Decode ABI Parameters')).toBeInTheDocument()
    expect(screen.getAllByRole('textbox')).toHaveLength(4)
    expect(screen.getByPlaceholderText('["0x...", 123, "Hello"]')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Reset' })).toHaveLength(2)
  })

  it('shows nothing for empty input', () => {
    render(<AbiEncoderTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }))
    fireEvent.click(screen.getByRole('button', { name: 'Decode' }))
    expect(screen.queryByText('Encoded Data')).not.toBeInTheDocument()
    expect(screen.queryByText('Decoded Values')).not.toBeInTheDocument()
  })

  it('resets each panel', () => {
    render(<AbiEncoderTool />)
    const boxes = screen.getAllByRole('textbox') as HTMLTextAreaElement[]
    fireEvent.change(boxes[0], { target: { value: 'address' } })
    fireEvent.change(boxes[1], { target: { value: '["0x1234"]' } })
    fireEvent.change(boxes[2], { target: { value: 'address' } })
    fireEvent.change(boxes[3], { target: { value: '0x1234' } })
    const [resetEncode, resetDecode] = screen.getAllByRole('button', { name: 'Reset' })
    fireEvent.click(resetEncode)
    expect(boxes[0].value).toBe('')
    expect(boxes[1].value).toBe('')
    fireEvent.click(resetDecode)
    expect(boxes[2].value).toBe('')
    expect(boxes[3].value).toBe('')
  })
})

describe('AbiEncoderTool encoding (real viem)', () => {
  it('encodes a JSON array of values with exact bytes', () => {
    expect(encode('address,uint256', `["${vitalik}", 1000000000000000000]`)).toEqual({ output: transferArgs, error: '' })
    expect(encode('address,uint256', `  ["${vitalik}", "1000000000000000000"]\n`).output).toBe(transferArgs)
  })

  it('keeps unquoted integers above 2^53 exact', () => {
    // 123456789012345678901 = 0x6b14e9f812f366c35; JSON.parse would give 123456789012345683968.
    expect(encode('uint256', '[123456789012345678901]').output).toBe(`0x${word('6b14e9f812f366c35')}`)
    expect(encode('uint256', '[123456789012345678901]').output).toBe(
      encodeAbiParameters(parseAbiParameters('uint256'), [123456789012345678901n]),
    )
    const max = (2n ** 256n - 1n).toString()
    expect(encode('uint256', `[${max}]`).output).toBe(`0x${'f'.repeat(64)}`)
    expect(encode('int256', '[-57896044618658097711785492504343953926634992332820282019728792003956564819968]').output).toBe(
      `0x8${'0'.repeat(63)}`,
    )
  })

  it('reads exponent and decimal forms of whole numbers exactly', () => {
    expect(encode('uint256', '[1e18]').output).toBe(`0x${word('de0b6b3a7640000')}`)
    expect(encode('uint256', '[1.5e18]').output).toBe(`0x${word('14d1120d7b160000')}`)
    expect(encode('uint256', '[1e30]').output).toBe(
      encodeAbiParameters(parseAbiParameters('uint256'), [10n ** 30n]),
    )
  })

  it('rejects fractions instead of rounding them', () => {
    expect(encode('uint256', '[1.5]').error).toBe('1.5 is not a whole number that fits an ABI integer type.')
    expect(encode('uint256', '[1.0000000000000000001]').error).toBe(
      '1.0000000000000000001 is not a whole number that fits an ABI integer type.',
    )
  })

  it('encodes nested arrays, tuples, strings and bytes', () => {
    expect(encode('uint256[]', '[[1, 2, 3]]').output).toBe(
      `0x${word('20')}${word('3')}${word('1')}${word('2')}${word('3')}`,
    )
    expect(encode('(address,uint256)', `[["${vitalik}", 5]]`).output).toBe(
      `0x${word('d8da6bf26964aF9D7eEd9e03E53415D37aA96045'.toLowerCase())}${word('5')}`,
    )
    expect(encode('string', '["\\u00e9"]').output).toBe(`0x${word('20')}${word('2')}c3a9${'0'.repeat(60)}`)
    expect(encode('bytes4,bool', '["0x12345678", true]').output).toBe(`0x12345678${'0'.repeat(56)}${word('1')}`)
  })

  it('asks for a JSON array when the brackets are missing', () => {
    const message = 'Values must be a JSON array with one item per type, for example ["0x...", 1].'
    expect(encode('address,uint256', `"${vitalik}", 1`).error).toBe(message)
    expect(encode('uint256', '42').error).toBe(message)
  })

  it('reports invalid JSON with its position', () => {
    expect(encode('address', `['${vitalik}']`).error).toBe(
      'Values are not valid JSON (problem at character 2). Strings and addresses need double quotes.',
    )
    expect(encode('uint256', '[0x10]').error).toBe(
      'Values are not valid JSON (problem at character 3). Strings and addresses need double quotes.',
    )
  })

  it("shows viem's message for a count mismatch", () => {
    expect(encode('address,uint256', `["${vitalik}"]`).error.split('\n')[0]).toBe(
      'ABI encoding params/values length mismatch.',
    )
  })
})

describe('AbiEncoderTool decoding (real viem)', () => {
  it('decodes to checksummed addresses and decimal strings', () => {
    expect(JSON.parse(decode('address,uint256', transferArgs).output)).toEqual([vitalik, '1000000000000000000'])
  })

  it('trims the input and adds a missing 0x', () => {
    const expected = [vitalik, '1000000000000000000']
    expect(JSON.parse(decode('address,uint256', transferArgs.slice(2)).output)).toEqual(expected)
    expect(JSON.parse(decode('address,uint256', `  ${transferArgs}\n`).output)).toEqual(expected)
    expect(JSON.parse(decode('address,uint256', `0X${transferArgs.slice(2)}`).output)).toEqual(expected)
  })

  it("shows viem's error for data that is too short", () => {
    expect(decode('uint256', '0x1234').error.split('\n')[0]).toBe('Data size of 2 bytes is too small for given parameters.')
  })
})

describe('parseAbiJson', () => {
  it('parses JSON with exact integers', () => {
    expect(parseAbiJson('[1, -2, 9007199254740993, "x", true, false, null, {"a": [0]}]')).toEqual([
      1n,
      -2n,
      9007199254740993n,
      'x',
      true,
      false,
      null,
      { a: [0n] },
    ])
    expect(parseAbiJson('"a\\"b\\n\\u0041"')).toBe('a"b\nA')
    expect(parseAbiJson('[0.0, 100e-2, 0e5]')).toEqual([0n, 1n, 0n])
  })

  it.each([['[1,]', 3], ['[01]', 2], ['["a]', 4], ['[1] x', 4], ['[tru]', 1], ['', 0]])(
    'rejects %j at position %i',
    (text, position) => {
      expect(() => parseAbiJson(text)).toThrow(AbiJsonSyntaxError)
      try {
        parseAbiJson(text)
      } catch (e) {
        expect((e as AbiJsonSyntaxError).position).toBe(position)
      }
    },
  )

  it('rejects fractions and absurdly large exponents', () => {
    expect(() => parseAbiJson('[0.5]')).toThrow(AbiJsonNumberError)
    expect(() => parseAbiJson('[1e999999999]')).toThrow(AbiJsonNumberError)
    expect(() => parseAbiJson('[1e-999999999]')).toThrow(AbiJsonNumberError)
  })
})
