import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { DelegatecallAnalyzerTool } from '../delegatecall-analyzer'

// Every verdict, slot and message quoted in src/guides/en/delegatecall-analyzer.tsx.

async function analyze(proxy: string, impl: string): Promise<string> {
  render(<DelegatecallAnalyzerTool />)
  const [first, second] = screen.getAllByRole('textbox')
  fireEvent.change(first, { target: { value: proxy } })
  fireEvent.change(second, { target: { value: impl } })
  fireEvent.click(screen.getByRole('button', { name: 'Analyze Storage Layout' }))
  await waitFor(() => expect(screen.getByText('Safety Score')).toBeInTheDocument())
  const all = document.body.textContent ?? ''
  const text = all.slice(all.indexOf('Safety Score'))
  cleanup()
  return text
}

describe('delegatecall analyzer guide examples', () => {
  it('flags the classic proxy storage collision', async () => {
    const text = await analyze(
      'contract Proxy {\n    address private _implementation;\n    address private _owner;\n}',
      'contract Implementation {\n    uint256 private _value;\n    address private _admin;\n}',
    )
    expect(text).toContain('Safety ScoreDangerousStorage Conflicts (3)')
    expect(text).toContain('Storage collision at slot 0: _implementation (proxy) conflicts with _value (implementation)')
    expect(text).toContain('Storage collision at slot 1: _owner (proxy) conflicts with _admin (implementation)')
    expect(text).toContain('Type mismatch at slot 0: _implementation (address) vs _value (uint256)')
    expect(text).toContain('Critical: Storage collisions detected. Do not deploy this configuration.')
  })

  it('rates an implementation with a gap behind a proxy without state as safe', async () => {
    const text = await analyze(
      'contract Proxy {\n}',
      'contract Implementation {\n    uint256 public total;\n    uint256[50] private __gap;\n}',
    )
    expect(text).toContain('Safety ScoreSafeStorage gap detected: 50 slots reserved for future variables')
    expect(text).toContain('totalSlot 0Type: uint256 | Offset: 0 | Size: 32__gapSlot 1Type: uint256[50]')
    expect(text).toContain('Storage layout appears safe for upgradeable proxy pattern')
  })

  it('warns when the implementation has no gap', async () => {
    const text = await analyze('contract Proxy {\n}', 'contract Implementation {\n    uint256 public total;\n}')
    expect(text).toContain('Safety ScoreWarning')
    expect(text).toContain('Add a storage gap (e.g., uint256[50] private __gap)')
  })

  it('packs small types into one slot', async () => {
    const text = await analyze(
      'contract Proxy {\n}',
      'contract Implementation {\n    uint128 private a;\n    uint128 private b;\n    uint256[50] private __gap;\n}',
    )
    expect(text).toContain('aSlot 0Type: uint128 | Offset: 0 | Size: 16bSlot 0Type: uint128 | Offset: 16 | Size: 16')
  })

  it('shows the parser limits', async () => {
    const text = await analyze(
      'contract Proxy {\n}',
      [
        'contract Implementation {',
        '    uint256 value;',
        '    uint256 public constant FEE = 1;',
        '    mapping(address => uint256) public balances;',
        '    bool public paused;',
        '    uint256[49] private __gap;',
        '}',
      ].join('\n'),
    )
    // No visibility keyword: skipped. A constant takes a slot, named after the keyword.
    expect(text).not.toContain('value')
    expect(text).toContain('constantSlot 0Type: uint256')
    expect(text).not.toContain('balances')
    // The gap starts in the slot paused already uses.
    expect(text).toContain('pausedSlot 1Type: bool | Offset: 0 | Size: 1__gapSlot 1Type: uint256[49]')
    expect(text).toContain('Safety ScoreSafe')
  })

  it('reports a collision for identical layouts', async () => {
    const text = await analyze(
      'contract V1 {\n    address public owner;\n}',
      'contract V2 {\n    address public owner;\n}',
    )
    expect(text).toContain('Safety ScoreDangerous')
    expect(text).toContain('Storage collision at slot 0: owner (proxy) conflicts with owner (implementation)')
  })

  it('finds no storage in an ABI', async () => {
    const abi = '[{"type":"function","name":"owner","inputs":[],"outputs":[{"type":"address"}],"stateMutability":"view"}]'
    const text = await analyze(abi, abi)
    expect(text).toContain('Proxy ContractNo storage variablesImplementation ContractNo storage variables')
  })
})
