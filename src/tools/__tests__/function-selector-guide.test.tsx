import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { encodeAbiParameters, encodeFunctionData, parseAbi, parseAbiParameters, toFunctionSelector } from 'viem'
import { FunctionSelectorTool } from '../function-selector'

// Every value quoted in src/guides/en/function-selector.tsx, produced by typing the
// input into the real component and reading its output field.

function selectorOf(signature: string): string {
  render(<FunctionSelectorTool />)
  fireEvent.change(screen.getByPlaceholderText('function ownerOf(uint256 tokenId)'), {
    target: { value: signature },
  })
  const output = screen.getAllByRole('textbox')[1] as HTMLInputElement
  const value = output.value
  cleanup()
  return value
}

describe('function selector guide: the tool UI', () => {
  it('shows the labels and buttons the guide names', () => {
    render(<FunctionSelectorTool />)
    expect(screen.getByText('Function')).toBeInTheDocument()
    expect(screen.getByText('Function selector (4 byte encoding)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Convert' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('needs both parentheses and trims surrounding spaces', () => {
    expect(selectorOf('transfer')).toBe('')
    expect(selectorOf('  transfer(address,uint256)  ')).toBe('0xa9059cbb')
  })
})

describe('function selector guide: common selectors', () => {
  it.each([
    ['transfer(address,uint256)', '0xa9059cbb'],
    ['approve(address,uint256)', '0x095ea7b3'],
    ['transferFrom(address,address,uint256)', '0x23b872dd'],
    ['balanceOf(address)', '0x70a08231'],
    ['totalSupply()', '0x18160ddd'],
    ['ownerOf(uint256)', '0x6352211e'],
    ['InsufficientBalance(uint256,uint256)', '0xcf479181'],
    ['Error(string)', '0x08c379a0'],
    ['batch((address,address,uint256,bytes)[])', '0xc16ae7a4'],
  ])('%s -> %s', (signature, selector) => {
    expect(selectorOf(signature)).toBe(selector)
  })
})

describe('function selector guide: non-canonical input is hashed as typed', () => {
  it.each([
    ['function ownerOf(uint256 tokenId)', '0xa761a7bb'],
    ['ownerOf(uint256 tokenId)', '0xcdb995c5'],
    ['transfer(address, uint256)', '0x9d61d234'],
    ['transfer(address,uint)', '0x6cb927d8'],
    ['Transfer(address,uint256)', '0x69ca02dd'],
  ])('%s -> %s', (signature, selector) => {
    expect(selectorOf(signature)).toBe(selector)
  })
})

describe('function selector guide: collisions and calldata', () => {
  it('burn(uint256) and collate_propagate_storage(bytes16) share 0x42966c68', () => {
    expect(selectorOf('burn(uint256)')).toBe('0x42966c68')
    expect(selectorOf('collate_propagate_storage(bytes16)')).toBe('0x42966c68')
  })

  it('builds transfer calldata from the selector and the encoded arguments', () => {
    const to = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
    const args = encodeAbiParameters(parseAbiParameters('address,uint256'), [to, 10n ** 18n])
    expect(args).toBe(
      '0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000',
    )
    const calldata = `${selectorOf('transfer(address,uint256)')}${args.slice(2)}`
    expect(calldata).toBe(
      encodeFunctionData({
        abi: parseAbi(['function transfer(address to, uint256 amount)']),
        functionName: 'transfer',
        args: [to, 10n ** 18n],
      }),
    )
  })

  it('matches the viem snippet: toFunctionSelector normalises a declaration', () => {
    expect(toFunctionSelector('transfer(address,uint256)')).toBe('0xa9059cbb')
    expect(toFunctionSelector('function ownerOf(uint256 tokenId)')).toBe('0x6352211e')
  })
})
