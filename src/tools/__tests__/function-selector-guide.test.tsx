import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { encodeAbiParameters, encodeFunctionData, keccak256, parseAbi, parseAbiParameters, stringToBytes, toFunctionSelector } from 'viem'
import { FunctionSelectorTool } from '../function-selector'

// Every value quoted in src/guides/en/function-selector.tsx, produced by typing the
// input into the real component and reading its output fields.

type Output = { canonical: string; selector: string; error: string | null }

function run(signature: string): Output {
  render(<FunctionSelectorTool />)
  fireEvent.change(screen.getByPlaceholderText('function ownerOf(uint256 tokenId)'), {
    target: { value: signature },
  })
  const field = (label: string) =>
    (screen.getByText(label).parentElement?.querySelector('input') as HTMLInputElement).value
  const out = {
    canonical: field('Canonical signature'),
    selector: field('Function selector (4 byte encoding)'),
    error: screen.queryByRole('alert')?.textContent ?? null,
  }
  cleanup()
  return out
}

const selectorOf = (signature: string) => run(signature).selector

describe('function selector guide: the tool UI', () => {
  it('shows the labels and buttons the guide names', () => {
    render(<FunctionSelectorTool />)
    expect(screen.getByText('Function')).toBeInTheDocument()
    expect(screen.getByText('Canonical signature')).toBeInTheDocument()
    expect(screen.getByText('Function selector (4 byte encoding)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Convert' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('shows the canonical signature next to the selector', () => {
    expect(run('transfer(address,uint256)')).toEqual({
      canonical: 'transfer(address,uint256)',
      selector: '0xa9059cbb',
      error: null,
    })
  })

  it('reports input it cannot parse instead of hashing it', () => {
    const out = run('transfer')
    expect(out.selector).toBe('')
    expect(out.canonical).toBe('')
    expect(out.error).toBe(
      'Not a valid function signature. Use a form like transfer(address,uint256) or function transfer(address to, uint256 amount).',
    )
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
    // Cross-check against the ABI spec formula on the canonical string.
    expect(keccak256(stringToBytes(signature)).slice(0, 10)).toBe(selector)
  })
})

describe('function selector guide: declarations are canonicalised', () => {
  it.each([
    ['function ownerOf(uint256 tokenId)', 'ownerOf(uint256)', '0x6352211e'],
    ['ownerOf(uint256 tokenId)', 'ownerOf(uint256)', '0x6352211e'],
    ['transfer(address, uint256)', 'transfer(address,uint256)', '0xa9059cbb'],
    ['transfer(address,uint)', 'transfer(address,uint256)', '0xa9059cbb'],
    [
      'function balanceOf(address owner) external view returns (uint256)',
      'balanceOf(address)',
      '0x70a08231',
    ],
    [
      'function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)',
      'batch((address,address,uint256,bytes)[])',
      '0xc16ae7a4',
    ],
    [
      'error InsufficientBalance(uint256 available, uint256 required);',
      'InsufficientBalance(uint256,uint256)',
      '0xcf479181',
    ],
    ['Transfer(address,uint256)', 'Transfer(address,uint256)', '0x69ca02dd'],
  ])('%s -> %s %s', (input, canonical, selector) => {
    expect(run(input)).toEqual({ canonical, selector, error: null })
    expect(toFunctionSelector(canonical)).toBe(selector)
  })

  it('rejects a struct written by name, an event and a constructor', () => {
    expect(run('function deposit(Order order)').error).toBe(
      'Unknown type "Order". Write a struct as a tuple of its member types, such as (address,uint256), and an enum as uint8.',
    )
    expect(run('event Transfer(address indexed from, address indexed to, uint256 value)').error).toBe(
      'Events have no 4-byte selector: their topic0 is the full 32-byte hash. Use the Event Topic Calculator.',
    )
    expect(run('constructor(uint256 supply)').error).toBe('Only functions and custom errors have a selector.')
    expect(run('fallback() external').error).toBe('Only functions and custom errors have a selector.')
    expect(run('receive() external payable').error).toBe('Only functions and custom errors have a selector.')
  })

  it('reads the full declaration from the first section', () => {
    expect(run('function transfer(address to, uint256 amount) external returns (bool)')).toEqual({
      canonical: 'transfer(address,uint256)',
      selector: '0xa9059cbb',
      error: null,
    })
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

  it('shows why hashing the raw declaration text is wrong', () => {
    expect(keccak256(stringToBytes('function ownerOf(uint256 tokenId)')).slice(0, 10)).toBe('0xa761a7bb')
  })
})
