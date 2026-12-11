import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { decodeFunctionData, parseAbi } from 'viem'
import { MethodIdFinderTool } from '../method-id-finder'
import { FunctionSelectorTool } from '../function-selector'
import { AbiEncoderTool } from '../abi-encoder'

// Every input, message, URL and value quoted in src/guides/en/method-id-finder.tsx,
// checked against the real components.

const invalid = 'Invalid method ID format. Must be 4 bytes (8 hex characters)'
const args =
  '000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000'
const calldata = `0xa9059cbb${args}` as const

let open: MockInstance<typeof window.open>
beforeEach(() => {
  open = vi.spyOn(window, 'open').mockImplementation(() => null)
})
afterEach(() => {
  open.mockRestore()
})

function search(value: string): void {
  render(<MethodIdFinderTool />)
  fireEvent.change(screen.getByPlaceholderText('0xa9059cbb'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Search on 4byte.directory' }))
}

describe('method ID guide: the tool UI', () => {
  it('shows the labels and buttons the guide names', () => {
    render(<MethodIdFinderTool />)
    expect(screen.getByText('Method ID (4 bytes)')).toBeInTheDocument()
    expect(screen.getByText('Common Examples')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it.each(['0xa9059cbb', 'a9059cbb', '0Xa9059cbb', '0XA9059CBB'])('opens the 4byte.directory search for %s', (value) => {
    search(value)
    expect(open).toHaveBeenCalledWith(
      'https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb',
      '_blank',
    )
  })

  it('trims spaces and lowercases upper-case digits', () => {
    search('  0xA9059CBB ')
    expect(open).toHaveBeenCalledWith('https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb', '_blank')
  })

  it.each([
    ['transfer(address,uint256)', '0xa9059cbb'],
    ['approve(address,uint256)', '0x095ea7b3'],
    ['transferFrom(address,address,uint256)', '0x23b872dd'],
  ])('fills the field from the %s example and searches it', (name, id) => {
    render(<MethodIdFinderTool />)
    fireEvent.change(screen.getByPlaceholderText('0xa9059cbb'), { target: { value: 'not an id' } })
    fireEvent.click(screen.getByText(name))
    expect(screen.getByPlaceholderText('0xa9059cbb')).toHaveValue(id)
    expect(open).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledWith(`https://www.4byte.directory/signatures/?bytes4_signature=${id}`, '_blank')
  })

  it('clears an earlier error when an example is clicked', () => {
    search('0x123')
    expect(screen.getByText(invalid)).toBeInTheDocument()
    fireEvent.click(screen.getByText('approve(address,uint256)'))
    expect(screen.queryByText(invalid)).not.toBeInTheDocument()
    expect(open).toHaveBeenCalledWith('https://www.4byte.directory/signatures/?bytes4_signature=0x095ea7b3', '_blank')
  })
})

describe('method ID guide: input errors', () => {
  it.each(['', '   '])('asks for an ID when the field is %j', (value) => {
    search(value)
    expect(screen.getByText('Please enter a method ID')).toBeInTheDocument()
    expect(open).not.toHaveBeenCalled()
  })

  it.each(['0xa9059cb', calldata, '0x0xa9059cbb', 'transfer(address,uint256)'])('rejects %s', (value) => {
    search(value)
    expect(screen.getByText(invalid)).toBeInTheDocument()
    expect(open).not.toHaveBeenCalled()
  })
})

function selectorOf(signature: string): string {
  render(<FunctionSelectorTool />)
  fireEvent.change(screen.getByPlaceholderText('function ownerOf(uint256 tokenId)'), { target: { value: signature } })
  // Find the output by its label, so other read-only fields do not shift it.
  const value =
    screen.getByText('Function selector (4 byte encoding)').parentElement?.querySelector('input')?.value ?? ''
  cleanup()
  return value
}

describe('method ID guide: selectors', () => {
  it.each([
    ['transfer(address,uint256)', '0xa9059cbb'],
    ['approve(address,uint256)', '0x095ea7b3'],
    ['transferFrom(address,address,uint256)', '0x23b872dd'],
    ['balanceOf(address)', '0x70a08231'],
    ['burn(uint256)', '0x42966c68'],
    ['collate_propagate_storage(bytes16)', '0x42966c68'],
  ])('%s -> %s', (signature, selector) => {
    expect(selectorOf(signature)).toBe(selector)
  })
})

function decoded(data: string): string {
  render(<AbiEncoderTool />)
  const boxes = screen.getAllByRole('textbox')
  fireEvent.change(boxes[2], { target: { value: 'address,uint256' } })
  fireEvent.change(boxes[3], { target: { value: data } })
  fireEvent.click(screen.getByRole('button', { name: 'Decode' }))
  const value = (screen.getByText('Decoded Values').parentElement?.querySelector('textarea') as HTMLTextAreaElement).value
  cleanup()
  return value
}

describe('method ID guide: decoding the arguments', () => {
  it('decodes the arguments without the method ID', () => {
    expect(JSON.parse(decoded(`0x${args}`))).toEqual(['0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', '1000000000000000000'])
  })

  it('returns nonsense without an error when the method ID is left in', () => {
    const [address, amount] = JSON.parse(decoded(calldata)) as [string, string]
    expect(address).toBe('0x00000000d8DA6bF26964af9D7eED9e03e53415d3')
    expect(amount).toHaveLength(77)
  })

  it('matches the viem decodeFunctionData snippet', () => {
    expect(
      decodeFunctionData({ abi: parseAbi(['function transfer(address to, uint256 amount)']), data: calldata }),
    ).toEqual({ functionName: 'transfer', args: ['0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', 10n ** 18n] })
  })
})
