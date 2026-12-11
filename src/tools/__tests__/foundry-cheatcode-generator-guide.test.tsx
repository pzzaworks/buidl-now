import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { FoundryCheatcodeGeneratorTool } from '../foundry-cheatcode-generator'

// Every generated line and message quoted in src/guides/en/foundry-cheatcode-generator.tsx.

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
    fill('msgSender (address)', 'alice')
    expect(generate()).toBe('vm.prank(alice);')
  })

  it('accepts Solidity expressions such as 100 ether', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.deal')
    fill('account (address)', 'alice')
    fill('newBalance (uint256)', '100 ether')
    expect(generate()).toBe('vm.deal(alice, 100 ether);')
  })

  it('reports empty fields instead of filling them with placeholders', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.deal')
    fireEvent.click(screen.getByRole('button', { name: 'Generate Code' }))
    expect(screen.getByRole('alert').textContent).toBe('Fill in every parameter: account, newBalance')
    expect(screen.queryByText('Generated Code', { exact: true })).not.toBeInTheDocument()
    fill('account (address)', 'alice')
    fireEvent.click(screen.getByRole('button', { name: 'Generate Code' }))
    expect(screen.getByRole('alert').textContent).toBe('Fill in every parameter: newBalance')
  })

  it('generates a call with no arguments', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.stopPrank')
    expect(generate()).toBe('vm.stopPrank();')
  })

  it('checksums hex addresses and rejects malformed ones', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.prank')
    fill('msgSender (address)', '0x' + 'ab'.repeat(20))
    expect(generate()).toBe('vm.prank(0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB);')
    fill('msgSender (address)', '0x' + 'AB'.repeat(20))
    expect(generate()).toBe('vm.prank(0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB);')
    fill('msgSender (address)', '0x1234')
    fireEvent.click(screen.getByRole('button', { name: 'Generate Code' }))
    expect(screen.getByRole('alert').textContent).toBe(
      'msgSender must be a 20-byte address (0x followed by 40 hex digits) or a Solidity expression such as alice or address(token).',
    )
    fill('msgSender (address)', '0xAb' + 'ab'.repeat(19))
    fireEvent.click(screen.getByRole('button', { name: 'Generate Code' }))
    expect(screen.getByRole('alert').textContent).toBe(
      'msgSender has mixed-case letters that do not match its EIP-55 checksum. Check the address for typos, or enter it in lowercase.',
    )
  })

  it('writes 0x hex for bytes parameters as a hex literal', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.mockCall')
    fill('callee (address)', 'address(token)')
    fill('data (bytes)', '0x70A08231')
    fill('returnData (bytes)', 'abi.encode(1000)')
    expect(generate()).toBe('vm.mockCall(address(token), hex"70a08231", abi.encode(1000));')
    fill('data (bytes)', '0x123')
    fireEvent.click(screen.getByRole('button', { name: 'Generate Code' }))
    expect(screen.getByRole('alert').textContent).toBe('data must have an even number of hex digits after 0x.')
  })

  it('generates the overloads behind the two variant entries', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('vm.prank with origin')
    expect(syntaxBox()).toBe('vm.prank(address msgSender, address txOrigin)')
    fill('msgSender (address)', 'alice')
    fill('txOrigin (address)', 'bob')
    expect(generate()).toBe('vm.prank(alice, bob);')

    select('vm.mockCall with value')
    expect(syntaxBox()).toBe(
      'vm.mockCall(address callee, uint256 msgValue, bytes calldata data, bytes calldata returnData)',
    )
    fill('callee (address)', 'address(vault)')
    fill('msgValue (uint256)', '1 ether')
    fill('data (bytes)', 'abi.encodeCall(vault.deposit, ())')
    fill('returnData (bytes)', 'abi.encode(true)')
    expect(generate()).toBe('vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));')
  })

  it('calls the forge-std helpers skip, rewind and hoax without vm.', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('skip')
    expect(syntaxBox()).toBe('skip(uint256 time)')
    fill('time (uint256)', '1 days')
    expect(generate()).toBe('skip(1 days);')
    select('rewind')
    expect(syntaxBox()).toBe('rewind(uint256 time)')
    fill('time (uint256)', '3600')
    expect(generate()).toBe('rewind(3600);')
    select('hoax')
    expect(syntaxBox()).toBe('hoax(address msgSender, uint256 give)')
    fill('msgSender (address)', 'alice')
    fill('give (uint256)', '10 ether')
    expect(generate()).toBe('hoax(alice, 10 ether);')
  })

  it('shows the example usage block of the selected entry', () => {
    render(<FoundryCheatcodeGeneratorTool />)
    select('skip')
    const example = screen.getByText('Example Usage', { exact: true }).parentElement?.parentElement
    expect(within(example as HTMLElement).getByText(/skip\(1 days\);/)).toBeInTheDocument()
  })
})
