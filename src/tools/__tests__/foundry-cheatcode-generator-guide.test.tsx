import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { FoundryCheatcodeGeneratorTool } from '../foundry-cheatcode-generator'

// Every generated line quoted in src/guides/en/foundry-cheatcode-generator.tsx,
// including the lines the guide flags as not valid Solidity.

function select(name: string) {
  const label = screen
    .getAllByText(name, { exact: true })
    .find((element) => element.closest('button') !== null)
  if (!label) throw new Error(`No cheatcode button for ${name}`)
  fireEvent.click(label.closest('button') as HTMLButtonElement)
}

function fill(paramLabel: string, value: string) {
  const input = screen.getByText(paramLabel, { exact: true }).parentElement?.querySelector('input')
  if (!input) throw new Error(`No input for ${paramLabel}`)
  fireEvent.change(input, { target: { value } })
}

function generate(): string {
  fireEvent.click(screen.getByRole('button', { name: 'Generate Code' }))
  const heading = screen.getByText('Generated Code', { exact: true })
  return heading.parentElement?.nextElementSibling?.textContent ?? ''
}

function syntaxBox(): string {
  return screen.getByText('Syntax', { exact: true }).nextElementSibling?.textContent ?? ''
}

describe('Foundry cheatcode generator guide examples', () => {
  it('lists 17 cheatcodes and filters by name or description', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    expect(screen.getByText(/Available Cheatcodes \(17\)/)).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText('Search cheatcodes...'), { target: { value: 'timestamp' } })
    // warp, skip and rewind mention block.timestamp in their descriptions.
    expect(screen.getByText(/Available Cheatcodes \(3\)/)).toBeInTheDocument()
  })

  it('counts each category', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    const counts: Record<string, number> = {}
    for (const category of ['Pranking', 'Balance', 'Time', 'Block', 'Mock']) {
      fireEvent.click(screen.getAllByRole('button', { name: category })[0])
      const text = screen.getByText(/Available Cheatcodes \(\d+\)/).textContent ?? ''
      counts[category] = Number(text.match(/\((\d+)\)/)?.[1])
    }
    expect(counts).toEqual({ Pranking: 4, Balance: 2, Time: 3, Block: 4, Mock: 4 })
  })

  it('pastes typed values as written', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.prank')
    fill('sender (address)', 'alice')
    expect(generate()).toBe('vm.prank(alice);')
  })

  it('accepts Solidity expressions such as 100 ether', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.deal')
    fill('account (address)', 'alice')
    fill('amount (uint256)', '100 ether')
    expect(generate()).toBe('vm.deal(alice, 100 ether);')
  })

  it('falls back to the placeholder for empty fields', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.deal')
    expect(generate()).toBe('vm.deal(0x..., 1000000000000000000);')
  })

  it('generates a call with no arguments', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.stopPrank')
    expect(generate()).toBe('vm.stopPrank();')
  })

  it('generates vm.warp and vm.roll from the placeholders', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.warp')
    expect(generate()).toBe('vm.warp(1640000000);')
    select('vm.roll')
    expect(generate()).toBe('vm.roll(15000000);')
  })

  it('builds broken lines for the two variant entries', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.pranks with origin')
    expect(syntaxBox()).toBe('vm.prank(address sender, address origin)')
    fill('sender (address)', 'alice')
    fill('origin (address)', 'bob')
    expect(generate()).toBe('vm.pranks with origin(alice, bob);')

    select('vm.mockCall with value')
    expect(syntaxBox()).toBe('vm.mockCall(address, uint256, bytes, bytes)')
    expect(generate()).toBe('vm.mockCall with value(0x..., 1000000000000000000, 0x..., 0x...);')
  })

  it('prefixes the forge-std helpers skip, rewind and hoax with vm.', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.skip')
    expect(syntaxBox()).toBe('skip(uint256)')
    expect(generate()).toBe('vm.skip(86400);')
    select('vm.rewind')
    expect(generate()).toBe('vm.rewind(3600);')
    select('vm.hoax')
    expect(syntaxBox()).toBe('vm.hoax(address, uint256)')
    fill('account (address)', 'alice')
    fill('amount (uint256)', '10 ether')
    expect(generate()).toBe('vm.hoax(alice, 10 ether);')
  })

  it('shows the example usage block of the selected entry', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.skip')
    const example = screen.getByText('Example Usage', { exact: true }).parentElement?.parentElement
    expect(within(example as HTMLElement).getByText(/skip\(1 days\);/)).toBeInTheDocument()
  })
})
