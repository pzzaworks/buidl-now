import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import {
  encodeAbiParameters,
  encodeFunctionData,
  erc20Abi,
  maxUint256,
  parseAbi,
  parseAbiParameters,
  toFunctionSelector,
  zeroHash,
} from 'viem'
import { TimelockTransactionBuilderTool } from '../timelock-transaction-builder'

// ABIs written from the contracts' own declarations (Compound Timelock.sol and
// OpenZeppelin TimelockController.sol), independent of the tool's copies.
const compoundTimelock = parseAbi([
  'function queueTransaction(address target, uint value, string memory signature, bytes memory data, uint eta) public returns (bytes32)',
  'function executeTransaction(address target, uint value, string memory signature, bytes memory data, uint eta) public payable returns (bytes memory)',
])
const timelockController = parseAbi([
  'function schedule(address target, uint256 value, bytes calldata data, bytes32 predecessor, bytes32 salt, uint256 delay) public',
  'function execute(address target, uint256 value, bytes calldata payload, bytes32 predecessor, bytes32 salt) public payable',
])

const NOW_MS = 1767225600000
const NOW = 1767225600n
const USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'
const BOB = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
const TWO_DAYS = 172800n

function control(label: string): HTMLInputElement | HTMLTextAreaElement | null {
  const labelElement = screen.queryByText(label, { selector: 'label' })
  const element = labelElement?.parentElement?.querySelector('input, textarea')
  return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element : null
}

function field(label: string): string | null {
  return control(label)?.value ?? null
}

function setField(label: string, value: string) {
  const element = control(label)
  if (!element) throw new Error(`no control for ${label}`)
  fireEvent.change(element, { target: { value } })
}

function build(inputs: Record<string, string>, kind: 'Compound Timelock' | 'OpenZeppelin TimelockController' = 'Compound Timelock') {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW_MS)
  render(<TimelockTransactionBuilderTool />)
  fireEvent.click(screen.getByRole('button', { name: kind }))
  for (const [label, value] of Object.entries(inputs)) setField(label, value)
  fireEvent.click(screen.getByRole('button', { name: 'Generate Timelock Data' }))
}

const transferInputs = {
  'Target Contract Address': USDC,
  'Function Signature': 'transfer(address,uint256)',
  'Parameters (comma-separated)': `${BOB}, 1000000`,
  'Delay (Days)': '2',
}

const transferCalldata = encodeFunctionData({ abi: erc20Abi, functionName: 'transfer', args: [BOB, 1_000_000n] })
const transferArgs = encodeAbiParameters(parseAbiParameters('address, uint256'), [BOB, 1_000_000n])

afterEach(() => {
  vi.useRealTimers()
})

describe('TimelockTransactionBuilderTool', () => {
  it('renders the inputs and both timelock types', () => {
    render(<TimelockTransactionBuilderTool />)
    for (const label of ['Target Contract Address', 'Function Signature', 'Parameters (comma-separated)', 'Value (ETH)', 'Delay (Days)', 'Delay (Hours)', 'ETA Safety Margin (Minutes)']) {
      expect(control(label)).not.toBeNull()
    }
    expect(field('ETA Safety Margin (Minutes)')).toBe('10')
    expect(screen.getByRole('button', { name: 'Compound Timelock' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'OpenZeppelin TimelockController' })).toHaveAttribute('aria-pressed', 'false')
  })

  describe('Compound Timelock', () => {
    it('encodes the parameters: full calldata and args-only data', () => {
      build(transferInputs)
      expect(field('Function Calldata')).toBe(transferCalldata)
      expect(field('data Argument (Encoded Parameters)')).toBe(transferArgs)
      // The timelock runs abi.encodePacked(bytes4(keccak256(signature)), data):
      // that must be exactly the target calldata, with the selector once.
      expect(`${toFunctionSelector('transfer(address,uint256)')}${transferArgs.slice(2)}`).toBe(transferCalldata)
    })

    it('adds the default 10-minute safety margin to the ETA', () => {
      build(transferInputs)
      expect(field('ETA Timestamp (Unix)')).toBe(String(NOW + TWO_DAYS + 600n))
    })

    it('matches queueTransaction and executeTransaction calldata byte for byte', () => {
      build({ ...transferInputs, 'Value (ETH)': '0.5', 'ETA Safety Margin (Minutes)': '30' })
      const eta = NOW + TWO_DAYS + 1800n
      const args = [USDC, 500000000000000000n, 'transfer(address,uint256)', transferArgs, eta] as const
      expect(field('queueTransaction Calldata')).toBe(
        encodeFunctionData({ abi: compoundTimelock, functionName: 'queueTransaction', args }),
      )
      expect(field('executeTransaction Calldata')).toBe(
        encodeFunctionData({ abi: compoundTimelock, functionName: 'executeTransaction', args }),
      )
      expect(JSON.parse(field('Queue Transaction Data') ?? '')).toEqual({
        target: USDC,
        value: '500000000000000000',
        signature: 'transfer(address,uint256)',
        data: transferArgs,
        eta: eta.toString(),
      })
      expect(field('Execute Transaction Data')).toBe(field('Queue Transaction Data'))
      expect(screen.getByText('Send this to the timelock address once it is ready, with 500000000000000000 wei attached')).toBeInTheDocument()
    })

    it('normalises the signature to its canonical form', () => {
      build({ ...transferInputs, 'Function Signature': 'function transfer(address to, uint256 amount)' })
      expect(JSON.parse(field('Queue Transaction Data') ?? '').signature).toBe('transfer(address,uint256)')
      expect(field('Function Calldata')).toBe(transferCalldata)
    })

    it('accepts a margin of 0 and adds hours to days', () => {
      build({ ...transferInputs, 'Delay (Hours)': '12', 'ETA Safety Margin (Minutes)': '0' })
      expect(field('ETA Timestamp (Unix)')).toBe(String(NOW + TWO_DAYS + 12n * 3600n))
    })

    it('shows the workflow', () => {
      build(transferInputs)
      expect(screen.getByText('Timelock Workflow')).toBeInTheDocument()
      expect(screen.getAllByText(/call queueTransaction/i).length).toBeGreaterThan(0)
      expect(screen.getByText(/wait for the delay period/i)).toBeInTheDocument()
    })
  })

  describe('OpenZeppelin TimelockController', () => {
    it('puts the full calldata in data and matches schedule/execute byte for byte', () => {
      build({ ...transferInputs, 'Value (ETH)': '1' }, 'OpenZeppelin TimelockController')
      expect(control('ETA Safety Margin (Minutes)')).toBeNull()
      expect(control('data Argument (Encoded Parameters)')).toBeNull()
      expect(field('schedule Calldata')).toBe(
        encodeFunctionData({
          abi: timelockController,
          functionName: 'schedule',
          args: [USDC, 10n ** 18n, transferCalldata, zeroHash, zeroHash, TWO_DAYS],
        }),
      )
      expect(field('execute Calldata')).toBe(
        encodeFunctionData({
          abi: timelockController,
          functionName: 'execute',
          args: [USDC, 10n ** 18n, transferCalldata, zeroHash, zeroHash],
        }),
      )
      expect(JSON.parse(field('Schedule Transaction Data') ?? '')).toEqual({
        target: USDC,
        value: '1000000000000000000',
        data: transferCalldata,
        predecessor: zeroHash,
        salt: zeroHash,
        delay: '172800',
      })
      expect(field('Ready Timestamp (Unix)')).toBe(String(NOW + TWO_DAYS))
      expect(screen.getByText(/call schedule\(\) on the TimelockController/i)).toBeInTheDocument()
    })

    it('uses the given predecessor and salt', () => {
      const predecessor = `0x${'01'.repeat(32)}` as const
      const salt = `0x${'00'.repeat(31)}2a` as const
      build({ ...transferInputs, 'Predecessor (bytes32)': predecessor, 'Salt (bytes32)': salt }, 'OpenZeppelin TimelockController')
      expect(field('schedule Calldata')).toBe(
        encodeFunctionData({
          abi: timelockController,
          functionName: 'schedule',
          args: [USDC, 0n, transferCalldata, predecessor, salt, TWO_DAYS],
        }),
      )
    })

    it('rejects a salt that is not 32 bytes', () => {
      build({ ...transferInputs, 'Salt (bytes32)': '0x1234' }, 'OpenZeppelin TimelockController')
      expect(screen.getByRole('alert')).toHaveTextContent('Salt must be 32 bytes of hex (0x followed by 64 hex characters)')
    })
  })

  describe('parameter encoding', () => {
    it('keeps uint256 values exact (no number precision loss)', () => {
      build({
        ...transferInputs,
        'Function Signature': 'approve(address,uint256)',
        'Parameters (comma-separated)': `${BOB}, ${maxUint256}`,
      })
      expect(field('Function Calldata')).toBe(
        encodeFunctionData({ abi: erc20Abi, functionName: 'approve', args: [BOB, maxUint256] }),
      )
    })

    it('encodes arrays, tuples, strings, bools, bytes and hex integers', () => {
      build({
        ...transferInputs,
        'Function Signature': 'f(address[] to, (uint8 a, bool b) t, string s, bytes d, bytes4 sel, int256 n)',
        'Parameters (comma-separated)': `[${BOB}, ${USDC}], (0xff, true), "a, b", 0xdeadbeef, 0xa9059cbb, -42`,
      })
      const abi = parseAbi(['function f(address[] to, (uint8 a, bool b) t, string s, bytes d, bytes4 sel, int256 n)'])
      expect(field('Function Calldata')).toBe(
        encodeFunctionData({
          abi,
          functionName: 'f',
          args: [[BOB, USDC], { a: 255, b: true }, 'a, b', '0xdeadbeef', '0xa9059cbb', -42n],
        }),
      )
    })

    it('encodes a function without parameters', () => {
      build({ ...transferInputs, 'Function Signature': 'pause()', 'Parameters (comma-separated)': '' })
      expect(field('Function Calldata')).toBe(toFunctionSelector('pause()'))
      expect(field('data Argument (Encoded Parameters)')).toBe('0x')
    })
  })

  describe('validation errors are shown in the UI', () => {
    const cases: [string, Record<string, string>, string][] = [
      ['missing target', { 'Target Contract Address': '' }, 'Target address and function signature are required'],
      ['bad target', { 'Target Contract Address': '0x1234' }, 'Invalid target address'],
      ['bad signature', { 'Function Signature': 'transfer(address,' }, 'Invalid function signature. Use the form name(type1,type2), e.g. transfer(address,uint256)'],
      ['too few parameters', { 'Parameters (comma-separated)': BOB }, 'The signature takes 2 parameters, but 1 were given'],
      ['bad address parameter', { 'Parameters (comma-separated)': '0x1234, 1' }, 'Parameter 1 (address) is invalid: 0x1234'],
      ['negative uint', { 'Parameters (comma-separated)': `${BOB}, -1` }, 'Parameter 2 (uint256) is invalid: -1'],
      ['exponent uint', { 'Parameters (comma-separated)': `${BOB}, 1e6` }, 'Parameter 2 (uint256) is invalid: 1e6'],
      ['uint overflow', { 'Function Signature': 'f(uint8)', 'Parameters (comma-separated)': '256' }, 'Parameter 1 (uint8) is invalid: 256'],
      ['unbalanced', { 'Function Signature': 'f(uint256[])', 'Parameters (comma-separated)': '[1, 2' }, 'The parameters have unbalanced brackets, parentheses or quotes'],
      ['comma decimal value', { 'Value (ETH)': '1,5' }, 'Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5'],
      ['exponent value', { 'Value (ETH)': '1e3' }, 'Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5'],
      ['negative value', { 'Value (ETH)': '-1' }, 'Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5'],
      ['19 decimals', { 'Value (ETH)': '0.0000000000000000001' }, 'Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5'],
      ['fractional days', { 'Delay (Days)': '1.5' }, 'Delay days and hours must be whole non-negative numbers'],
      ['zero delay', { 'Delay (Days)': '0' }, 'Delay must be greater than 0'],
      ['bad margin', { 'ETA Safety Margin (Minutes)': '-5' }, 'The safety margin must be a whole non-negative number of minutes'],
    ]
    it.each(cases)('%s', (_name, overrides, message) => {
      build({ ...transferInputs, ...overrides })
      expect(screen.getByRole('alert')).toHaveTextContent(message)
      expect(control('Function Calldata')).toBeNull()
    })

    it('clears the error after a successful build', () => {
      build({ ...transferInputs, 'Target Contract Address': '0x1234' })
      expect(screen.getByRole('alert')).toBeInTheDocument()
      setField('Target Contract Address', USDC)
      fireEvent.click(screen.getByRole('button', { name: 'Generate Timelock Data' }))
      expect(screen.queryByRole('alert')).toBeNull()
      expect(field('Function Calldata')).toBe(transferCalldata)
    })
  })

  it('handles reset correctly', () => {
    build(transferInputs)
    fireEvent.click(screen.getByRole('button', { name: /reset builder/i }))
    expect(field('Target Contract Address')).toBe('')
    expect(field('Function Signature')).toBe('')
    expect(field('ETA Safety Margin (Minutes)')).toBe('10')
    expect(control('Function Calldata')).toBeNull()
  })
})
