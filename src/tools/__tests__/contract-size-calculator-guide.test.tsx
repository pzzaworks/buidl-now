import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { ContractSizeCalculatorTool } from '../contract-size-calculator'

// Every number and message quoted in src/guides/en/contract-size-calculator.tsx.

/** Result text between the buttons and the code samples. */
function run(hex: string): string {
  render(<ContractSizeCalculatorTool />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: hex } })
  fireEvent.click(screen.getByRole('button', { name: 'Calculate Size' }))
  const all = document.body.textContent ?? ''
  const end = all.indexOf('Get Contract')
  const text = all.slice(all.indexOf('Reset') + 'Reset'.length, end === -1 ? undefined : end)
  cleanup()
  return text
}

const bytes = (n: number) => '0x' + '60'.repeat(n)

describe('contract size calculator guide examples', () => {
  it('measures the 45-byte ERC-1167 runtime code', () => {
    const clone = '0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3'
    const text = run(clone)
    expect(text).toContain('Contract size is within safe limits')
    expect(text).toContain('45 bytes (0.04 KB)')
    expect(text).toContain('0.2%')
    expect(text).toContain('Remaining24531 bytes')
  })

  it('uses the documented thresholds, with the EIP-170 limit inclusive', () => {
    expect(run(bytes(20479))).toContain('Contract size is within safe limits20,479 bytes (20.00 KB)')
    expect(run(bytes(20480))).toContain('Contract is approaching the size limit - consider optimization20,480 bytes')
    expect(run(bytes(23553))).toContain('Contract is approaching the size limit - consider optimization23,553 bytes')
    const atLimit = run(bytes(24576))
    expect(atLimit).toContain('Contract is approaching the size limit - consider optimization24,576 bytes (24.00 KB)')
    expect(atLimit).toContain('100.0%')
    expect(atLimit).toContain('Remaining0 bytes')
    const over = run(bytes(24577))
    expect(over).toContain('Contract exceeds the 24KB limit and will fail to deploy!24,577 bytes')
    expect(over).toContain('100.0%')
    expect(over).toContain('Remaining0 bytes')
  })

  it('shows optimization tips only outside the safe range', () => {
    expect(run(bytes(20479))).not.toContain('Optimization Tips')
    expect(run(bytes(20480))).toContain('Optimization Tips')
  })

  it('rejects non-hex input, including link placeholders and inner spaces', () => {
    expect(run('0x6080 6040')).toContain('Bytecode must be valid hexadecimal')
    expect(run('0x6080__$1234567890abcdef1234567890abcdef12$__')).toContain('Bytecode must be valid hexadecimal')
  })

  it('rejects an odd number of hex digits', () => {
    const text = run('0x123')
    expect(text).toContain(
      'Bytecode has an odd number of hex digits. Each byte is two hex digits, so part of the bytecode is probably missing.',
    )
    expect(text).not.toContain('bytes (')
  })

  it('only measures pasted bytecode', () => {
    render(<ContractSizeCalculatorTool />)
    expect(screen.queryByRole('button', { name: 'Solidity Code' })).not.toBeInTheDocument()
  })

  it('shows a Hardhat sample that measures deployedBytecode without the 0x', () => {
    render(<ContractSizeCalculatorTool />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: bytes(10) } })
    fireEvent.click(screen.getByRole('button', { name: 'Calculate Size' }))
    const text = document.body.textContent ?? ''
    expect(text).toContain('artifact.deployedBytecode.replace(/^0x/, "")')
    expect(text).toContain('forge build --sizes')
    expect(text).not.toContain('MyContract.bytecode')
  })
})
