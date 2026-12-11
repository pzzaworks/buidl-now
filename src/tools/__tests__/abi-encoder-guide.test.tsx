import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from 'viem'
import { AbiEncoderTool } from '../abi-encoder'

// Every encoding, decoded value and error message quoted in
// src/guides/en/abi-encoder.tsx, produced by the real component.

interface Result {
  output: string
  error: string
}

function readResult(outputLabel: string): Result {
  const outputBox = screen.queryByText(outputLabel)?.parentElement?.querySelector('textarea')
  const error = document.querySelector('div.font-medium.flex')?.textContent?.trim() ?? ''
  const result = { output: outputBox?.value ?? '', error }
  cleanup()
  return result
}

function encode(types: string, values: string): Result {
  render(<AbiEncoderTool />)
  const boxes = screen.getAllByRole('textbox')
  fireEvent.change(boxes[0], { target: { value: types } })
  fireEvent.change(boxes[1], { target: { value: values } })
  fireEvent.click(screen.getByRole('button', { name: 'Encode' }))
  return readResult('Encoded Data')
}

function decode(types: string, data: string): Result {
  render(<AbiEncoderTool />)
  const boxes = screen.getAllByRole('textbox')
  fireEvent.change(boxes[2], { target: { value: types } })
  fireEvent.change(boxes[3], { target: { value: data } })
  fireEvent.click(screen.getByRole('button', { name: 'Decode' }))
  return readResult('Decoded Values')
}

const firstLine = (message: string): string => message.split('\n')[0]

const vitalik = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
const transferArgs =
  '0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000'
const helloWords =
  '0x0000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000000000000002a000000000000000000000000000000000000000000000000000000000000000548656c6c6f000000000000000000000000000000000000000000000000000000'
const word = (hex: string): string => hex.padStart(64, '0')

describe('ABI guide: the tool UI', () => {
  it('shows the panels, labels and buttons the guide names', () => {
    render(<AbiEncoderTool />)
    for (const text of ['Encode ABI Parameters', 'Decode ABI Parameters', 'Values (JSON array format)', 'Encoded Data (hex)']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.getAllByText('Types (comma-separated)')).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Reset' })).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Encode' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Decode' })).toBeInTheDocument()
  })
})

describe('ABI guide: types and values', () => {
  it('encodes the address,uint256 example with a quoted or an unquoted 10^18', () => {
    expect(encode('address,uint256', `["${vitalik}", "1000000000000000000"]`).output).toBe(transferArgs)
    expect(encode('address,uint256', `["${vitalik}", 1000000000000000000]`).output).toBe(transferArgs)
    expect(encode('address to, uint256 amount', `["${vitalik}", "1000000000000000000"]`).output).toBe(transferArgs)
  })

  it('accepts a lower-case address and rejects a wrong checksum', () => {
    expect(encode('address,uint256', `["${vitalik.toLowerCase()}", 1]`).error).toBe('')
    expect(firstLine(encode('address,uint256', '["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96046", 1]').error)).toBe(
      'Address "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96046" is invalid.',
    )
  })

  it('reads integers as numbers, decimal strings or hex strings and rejects fractions and "1e18"', () => {
    expect(encode('uint256', '[42]').output).toBe(`0x${word('2a')}`)
    expect(encode('uint256', '["0x10"]').output).toBe(`0x${word('10')}`)
    expect(encode('uint256', '[1.5]').error).toBe('1.5 is not a whole number that fits an ABI integer type.')
    expect(encode('uint256', '["1e18"]').error).not.toBe('')
    // An unquoted exponent that is a whole number is read exactly.
    expect(encode('uint256', '[1e18]').output).toBe(`0x${word('de0b6b3a7640000')}`)
  })

  it('keeps large unquoted integers exact', () => {
    const [value] = decodeAbiParameters(
      parseAbiParameters('uint256'),
      encode('uint256', '[123456789012345678901]').output as `0x${string}`,
    )
    expect(value).toBe(123456789012345678901n)
    expect(encode('uint256', '["123456789012345678901"]').output).toBe(
      encodeAbiParameters(parseAbiParameters('uint256'), [123456789012345678901n]),
    )
  })

  it('encodes bool, bytes, bytesN, arrays and tuples', () => {
    expect(encode('bool', '[true]').output).toBe(`0x${word('1')}`)
    expect(encode('bytes', '["0x1234"]').error).toBe('')
    expect(encode('bytes4', '["0x12345678"]').output).toBe(`0x12345678${'0'.repeat(56)}`)
    expect(encode('bytes32', `["0x${word('1')}"]`).output).toBe(`0x${word('1')}`)
    expect(encode('uint256[]', '[[1, 2, 3]]').error).toBe('')
    expect(encode('bytes32[3]', `[["0x${word('1')}", "0x${word('2')}", "0x${word('3')}"]]`).error).toBe('')
    expect(encode('bytes32[3]', `[["0x${word('1')}"]]`).error).not.toBe('')
    expect(encode('(address,uint256)', `[["${vitalik}", 5]]`).output).toBe(
      `0x${word('d8da6bf26964af9d7eed9e03e53415d37aa96045')}${word('5')}`,
    )
  })
})

describe('ABI guide: layout', () => {
  it('encodes string,uint256 with an offset, the value, the length and the bytes', () => {
    expect(encode('string,uint256', '["Hello", 42]').output).toBe(helloWords)
  })

  it('encodes int256 -1 as all ff and rejects negative uint', () => {
    expect(encode('int256', '[-1]').output).toBe(`0x${'f'.repeat(64)}`)
    expect(encode('uint256', '[-1]').error).not.toBe('')
  })

  it('builds the transfer calldata from the selector and the encoded data', () => {
    expect(`0xa9059cbb${transferArgs.slice(2)}`).toBe(
      '0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000',
    )
  })
})

describe('ABI guide: decoding', () => {
  it('returns decimal strings and checksummed addresses', () => {
    expect(JSON.parse(decode('address,uint256', transferArgs).output)).toEqual([vitalik, '1000000000000000000'])
    expect(JSON.parse(decode('string,uint256', helloWords).output)).toEqual(['Hello', '42'])
  })

  it('decodes calldata with its selector 4 bytes off and without an error', () => {
    const result = decode('address,uint256', `0xa9059cbb${transferArgs.slice(2)}`)
    expect(result.error).toBe('')
    expect(JSON.parse(result.output)[0]).toBe('0x00000000d8DA6bF26964af9D7eED9e03e53415d3')
  })

  it('decodes the Error(string) payload after removing 0x08c379a0', () => {
    const payload =
      '0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000001a4e6f7420656e6f7567682045746865722070726f76696465642e000000000000'
    expect(JSON.parse(decode('string', payload).output)).toEqual(['Not enough Ether provided.'])
  })

  it('accepts hex without 0x or with whitespace around it, and fails on short data', () => {
    const expected = [vitalik, '1000000000000000000']
    expect(JSON.parse(decode('address,uint256', transferArgs.slice(2)).output)).toEqual(expected)
    expect(JSON.parse(decode('address,uint256', `${transferArgs}\n`).output)).toEqual(expected)
    expect(JSON.parse(decode('address,uint256', ` ${transferArgs} `).output)).toEqual(expected)
    expect(firstLine(decode('uint256', '0x1234').error)).toBe('Data size of 2 bytes is too small for given parameters.')
  })
})

describe('ABI guide: encoding errors table', () => {
  it.each([
    ['address,uint256', `["${vitalik}"]`, 'ABI encoding params/values length mismatch.'],
    ['address,uint256', '["0x123", 1]', 'Address "0x123" is invalid.'],
    ['uint8', '[256]', 'Number "256" is not in safe 8-bit unsigned integer range (0 to 255)'],
    ['bytes32', '["0x1234"]', 'Size of bytes "0x1234" (bytes2) does not match expected size (bytes32).'],
    ['address,uint256', `"${vitalik}", 1`, 'Values must be a JSON array with one item per type, for example ["0x...", 1].'],
    ['address,uint256', `['${vitalik}', 1]`, 'Values are not valid JSON (problem at character 2). Strings and addresses need double quotes.'],
    ['uint256', '[0x10]', 'Values are not valid JSON (problem at character 3). Strings and addresses need double quotes.'],
  ])('%s with %s', (types, values, message) => {
    expect(firstLine(encode(types, values).error)).toBe(message)
  })
})


describe('ABI guide: viem snippet', () => {
  it('round-trips with named parameters', () => {
    const params = parseAbiParameters('address to, uint256 amount')
    const data = encodeAbiParameters(params, [vitalik, 10n ** 18n])
    expect(data).toBe(transferArgs)
    expect(decodeAbiParameters(params, data)).toEqual([vitalik, 10n ** 18n])
  })
})
