import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { DelegatecallAnalyzerTool, parseStorageLayout } from '../delegatecall-analyzer'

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

  it('only recommends a gap when the implementation has none', async () => {
    const text = await analyze('contract Proxy {\n}', 'contract Implementation {\n    uint256 public total;\n}')
    expect(text).toContain('Safety ScoreSafe')
    expect(text).toContain('Add a storage gap (e.g., uint256[50] private __gap)')
  })

  it('packs small types into one slot', async () => {
    const text = await analyze(
      'contract Proxy {\n}',
      'contract Implementation {\n    uint128 private a;\n    uint128 private b;\n    uint256[50] private __gap;\n}',
    )
    expect(text).toContain('aSlot 0Type: uint128 | Offset: 0 | Size: 16bSlot 0Type: uint128 | Offset: 16 | Size: 16')
  })

  it('follows the Solidity layout rules for the declarations in the guide', async () => {
    const text = await analyze(
      'contract Proxy {\n}',
      [
        'contract Implementation {',
        '    uint256 value;',
        '    uint256 public constant FEE = 1;',
        '    address public immutable token;',
        '    mapping(address => uint256) public balances;',
        '    bool public paused;',
        '    uint256[49] private __gap;',
        '}',
      ].join('\n'),
    )
    expect(text).toContain('valueSlot 0Type: uint256 | Offset: 0 | Size: 32')
    expect(text).not.toContain('FEE')
    expect(text).not.toContain('token')
    expect(text).toContain('balancesSlot 1Type: mapping(address => uint256) | Offset: 0 | Size: 32')
    // The gap starts a new slot after the partly filled slot of paused.
    expect(text).toContain('pausedSlot 2Type: bool | Offset: 0 | Size: 1__gapSlot 3Type: uint256[49] | Offset: 0 | Size: 1568')
    expect(text).toContain('Storage gap detected: 49 slots reserved for future variables')
    expect(text).toContain('Safety ScoreSafe')
  })

  it('rates identical layouts as safe', async () => {
    const text = await analyze(
      'contract V1 {\n    address public owner;\n    uint256 public total;\n}',
      'contract V2 {\n    address public owner;\n    uint256 public total;\n}',
    )
    expect(text).toContain('Safety ScoreSafe')
    expect(text).not.toContain('Storage Conflicts')
  })

  it('flags a variable inserted before existing ones', async () => {
    const text = await analyze(
      'contract V1 {\n    address public owner;\n    uint256 public total;\n}',
      'contract V2 {\n    uint256 public fee;\n    address public owner;\n    uint256 public total;\n}',
    )
    expect(text).toContain('Safety ScoreDangerous')
    expect(text).toContain('Storage collision at slot 0: owner (proxy) conflicts with fee (implementation)')
    expect(text).toContain('Storage collision at slot 1: total (proxy) conflicts with owner (implementation)')
  })

  it('lists declarations it cannot size', async () => {
    const text = await analyze(
      'contract Proxy {\n}',
      'contract Implementation {\n    Checkpoints.Trace224 private _history;\n    uint256 public total;\n}',
    )
    expect(text).toContain(
      'Not laid out: _history. Their size is unknown here, so the slots after them may be wrong.',
    )
  })

  it('finds no storage in an ABI', async () => {
    const abi = '[{"type":"function","name":"owner","inputs":[],"outputs":[{"type":"address"}],"stateMutability":"view"}]'
    const text = await analyze(abi, abi)
    expect(text).toContain('Proxy ContractNo storage variablesImplementation ContractNo storage variables')
  })
})

describe('storage layout rules', () => {
  const layout = (source: string) =>
    parseStorageLayout(source).slots.map(({ name, slot, offset, size }) => [name, slot, offset, size])

  it('sizes structs, fixed arrays, dynamic types, enums and contract types', () => {
    const source = [
      'struct Position { address owner; uint96 amount; uint256 debt; }',
      'enum Status { Active, Paused }',
      'type Price is uint128;',
      'contract Vault {',
      '    bool flag;',
      '    Position pos;',
      '    uint8 small;',
      '    uint128[3] pairs;',
      '    bytes32 hash;',
      '    string name;',
      '    uint256[] list;',
      '    IERC20 asset;',
      '    Status status;',
      '    Price price;',
      '    uint8[2][3] grid;',
      '    bool last;',
      '}',
    ].join('\n')
    expect(layout(source)).toEqual([
      ['flag', 0, 0, 1],
      ['pos', 1, 0, 64],
      ['small', 3, 0, 1],
      ['pairs', 4, 0, 64],
      ['hash', 6, 0, 32],
      ['name', 7, 0, 32],
      ['list', 8, 0, 32],
      ['asset', 9, 0, 20],
      ['status', 9, 20, 1],
      ['price', 10, 0, 16],
      ['grid', 11, 0, 96],
      ['last', 14, 0, 1],
    ])
  })

  it('skips functions, comments, strings and no-storage variables', () => {
    const source = [
      '// uint256 commented;',
      'contract A {',
      '    /* uint256 alsoCommented; */',
      '    string public url = "https://example.com/{a};b";',
      '    uint256 public constant LIMIT = 10;',
      '    uint256[LIMIT] public history;',
      '    uint256 transient lock;',
      '    function f() public { uint256 local = 1; }',
      '    event Moved(uint256 amount);',
      '    using SafeCast for uint256;',
      '    uint256 public x;',
      '}',
    ].join('\n')
    expect(layout(source)).toEqual([
      ['url', 0, 0, 32],
      ['history', 1, 0, 320],
      ['x', 11, 0, 32],
    ])
  })

  it('reads bare declarations and inherited contracts in order', () => {
    expect(layout('address owner;\nuint96 fee;\nbool paused;')).toEqual([
      ['owner', 0, 0, 20],
      ['fee', 0, 20, 12],
      ['paused', 1, 0, 1],
    ])
    expect(layout('contract Base { uint256 a; }\ncontract Child is Base { uint256 b; }')).toEqual([
      ['a', 0, 0, 32],
      ['b', 1, 0, 32],
    ])
  })
})
