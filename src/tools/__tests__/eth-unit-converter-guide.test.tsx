import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { formatEther, formatGwei, parseEther, parseGwei } from 'viem'
import { EthUnitConverterTool } from '../eth-unit-converter'

// Every value quoted in src/guides/en/eth-unit-converter.tsx, read from the rendered
// tool and cross-checked against viem where the guide quotes viem itself.

const placeholders = { wei: '1000000000000000000', gwei: '1', eth: '1.0' } as const
type Field = keyof typeof placeholders

function field(name: Field) {
  return screen.getByPlaceholderText(placeholders[name]) as HTMLInputElement
}

function values() {
  return { wei: field('wei').value, gwei: field('gwei').value, eth: field('eth').value }
}

function type(name: Field, value: string) {
  fireEvent.change(field(name), { target: { value } })
  return values()
}

describe('ETH unit converter guide: common conversions table', () => {
  it.each([
    ['eth', '1', { eth: '1', gwei: '1000000000', wei: '1000000000000000000' }],
    ['eth', '0.01', { eth: '0.01', gwei: '10000000', wei: '10000000000000000' }],
    ['gwei', '20', { eth: '0.00000002', gwei: '20', wei: '20000000000' }],
    ['wei', '21000000000000', { eth: '0.000021', gwei: '21000', wei: '21000000000000' }],
    ['wei', '1', { eth: '0.000000000000000001', gwei: '0.000000001', wei: '1' }],
  ] as const)('%s %s', (name, input, expected) => {
    render(<EthUnitConverterTool />)
    expect(type(name, input)).toEqual(expected)
  })

  it('agrees with viem for every row', () => {
    expect(parseEther('1')).toBe(10n ** 18n)
    expect(formatGwei(parseEther('1'))).toBe('1000000000')
    expect(parseEther('0.01')).toBe(10000000000000000n)
    expect(formatGwei(parseEther('0.01'))).toBe('10000000')
    expect(parseGwei('20')).toBe(20000000000n)
    expect(formatEther(parseGwei('20'))).toBe('0.00000002')
    expect(21000n * parseGwei('1')).toBe(21000000000000n)
    expect(formatEther(21000000000000n)).toBe('0.000021')
    expect(formatGwei(1n)).toBe('0.000000001')
    expect(formatEther(1n)).toBe('0.000000000000000001')
  })
})

describe('ETH unit converter guide: what the fields accept', () => {
  it('accepts partial decimals while typing', () => {
    render(<EthUnitConverterTool />)
    expect(type('eth', '1.')).toEqual({ eth: '1.', gwei: '1000000000', wei: '1000000000000000000' })
    expect(type('eth', '.5')).toEqual({ eth: '.5', gwei: '500000000', wei: '500000000000000000' })
  })

  it.each([
    ['eth', '1e18'],
    ['eth', '1,5'],
    ['eth', ' 1'],
    ['wei', '1.5'],
  ] as const)('ignores %s input %j and keeps the previous values', (name, input) => {
    render(<EthUnitConverterTool />)
    const before = type('eth', '0.01')
    expect(type(name, input)).toEqual(before)
  })

  it('reads 0x hex in the Wei field', () => {
    render(<EthUnitConverterTool />)
    expect(type('wei', '0x10')).toEqual({ wei: '0x10', gwei: '0.000000016', eth: '0.000000000000000016' })
  })

  it('rounds extra decimals to the nearest wei', () => {
    render(<EthUnitConverterTool />)
    expect(type('eth', '0.0000000000000000015').wei).toBe('2')
    expect(type('eth', '0.0000000000000000014').wei).toBe('1')
    expect(type('gwei', '0.0000000005')).toEqual({ gwei: '0.0000000005', wei: '1', eth: '0.000000000000000001' })
    expect(parseEther('0.0000000000000000015')).toBe(2n)
    expect(parseGwei('0.0000000005')).toBe(1n)
  })

  it('converts negative values', () => {
    render(<EthUnitConverterTool />)
    expect(type('eth', '-1').wei).toBe('-1000000000000000000')
  })

  it('converts the uint256 maximum without losing digits', () => {
    render(<EthUnitConverterTool />)
    const max = (2n ** 256n - 1n).toString()
    expect(type('wei', max).eth).toBe('115792089237316195423570985008687907853269984665640564039457.584007913129639935')
  })

  it('clearing a field or pressing Reset sets every field to 0', () => {
    render(<EthUnitConverterTool />)
    type('eth', '1')
    expect(type('eth', '')).toEqual({ wei: '0', gwei: '0', eth: '0' })
    type('gwei', '20')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(values()).toEqual({ wei: '0', gwei: '0', eth: '0' })
  })
})

describe('ETH unit converter guide: floats vs integers', () => {
  it('a float loses precision past 2^53 and on decimal fractions', () => {
    expect(Number.MAX_SAFE_INTEGER).toBe(9007199254740991)
    expect(Number('1000000000000000001')).toBe(1000000000000000000)
    expect(BigInt(1.1 * 1e18)).toBe(1100000000000000128n)
    expect(parseEther('1.1')).toBe(1100000000000000000n)
    // 2^53 wei is about 0.009 ETH.
    expect(formatEther(2n ** 53n).slice(0, 5)).toBe('0.009')
  })

  it('denominations quoted in the guide', () => {
    expect(parseEther('1') / parseGwei('1')).toBe(10n ** 9n)
    expect(parseGwei('1')).toBe(10n ** 9n)
  })
})
