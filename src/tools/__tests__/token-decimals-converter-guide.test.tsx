import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { formatUnits, parseEther, parseUnits } from 'viem'
import { TokenDecimalsConverterTool } from '../token-decimals-converter'

// Every value quoted in src/guides/en/token-decimals-converter.tsx, read from the
// rendered tool and cross-checked against viem's parseUnits and formatUnits.

function decimalsInput() {
  return screen.getByPlaceholderText('18') as HTMLInputElement
}
function amountInput() {
  return screen.getAllByPlaceholderText('1.0')[0] as HTMLInputElement
}
function rawInput() {
  return screen.getByPlaceholderText('1000000000000000000') as HTMLInputElement
}
function humanOutput() {
  return screen.getAllByPlaceholderText('1.0')[1] as HTMLInputElement
}

function toRaw(decimals: string, amount: string) {
  cleanup()
  render(<TokenDecimalsConverterTool />)
  fireEvent.change(decimalsInput(), { target: { value: decimals } })
  fireEvent.change(amountInput(), { target: { value: amount } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to Raw' }))
  return rawInput().value
}

function toHuman(decimals: string, raw: string) {
  cleanup()
  render(<TokenDecimalsConverterTool />)
  fireEvent.change(decimalsInput(), { target: { value: decimals } })
  fireEvent.change(rawInput(), { target: { value: raw } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to Human Readable' }))
  return humanOutput().value
}

describe('token decimals guide: common tokens table', () => {
  it.each([
    ['6', '100', '100000000'],
    ['8', '0.1', '10000000'],
    ['18', '1.5', '1500000000000000000'],
  ])('%s decimals: %s -> %s', (decimals, human, raw) => {
    expect(toRaw(decimals, human)).toBe(raw)
    expect(parseUnits(human, Number(decimals)).toString()).toBe(raw)
  })

  it('raw back to human', () => {
    expect(toHuman('6', '1234567')).toBe('1.234567')
    expect(formatUnits(1234567n, 6)).toBe('1.234567')
    expect(toHuman('18', '1')).toBe('0.000000000000000001')
    expect(formatUnits(1n, 18)).toBe('0.000000000000000001')
  })
})

describe('token decimals guide: edge cases', () => {
  it('truncates extra decimal places where viem rounds', () => {
    expect(toRaw('6', '1.2345678')).toBe('1234567')
    expect(parseUnits('1.2345678', 6)).toBe(1234568n)
    expect(toRaw('0', '1.9')).toBe('1')
  })

  it('trims zeros when converting to human form', () => {
    expect(toHuman('6', '1000000')).toBe('1')
    expect(toHuman('2', '000123')).toBe('1.23')
  })

  it('accepts decimals 0 to 77 only, and reads 6.5 as 6', () => {
    expect(toRaw('78', '1')).toBe('Invalid decimals (0-77)')
    expect(toRaw('-1', '1')).toBe('Invalid decimals (0-77)')
    expect(toRaw('77', '1')).toBe(`1${'0'.repeat(77)}`)
    expect(toRaw('6.5', '1')).toBe('1000000')
  })

  it('uint256 max has 78 digits, about 1.16 tokens at 77 decimals', () => {
    const max = 2n ** 256n - 1n
    expect(max.toString().length).toBe(78)
    expect(formatUnits(max, 77).slice(0, 4)).toBe('1.15')
    expect(Number(formatUnits(max, 77)).toFixed(2)).toBe('1.16')
  })

  it('does not validate characters', () => {
    expect(toRaw('18', '1,5')).toBe('1,5000000000000000000')
    expect(toRaw('18', '1e3')).toBe('1e3000000000000000000')
    expect(toRaw('6', '1.2.3')).toBe('1200000')
    expect(toRaw('18', '-0.5')).toBe('-0500000000000000000')
    // The correct raw value, for comparison.
    expect(parseUnits('-0.5', 18)).toBe(-500000000000000000n)
  })

  it('Reset empties the amounts and restores 18 decimals', () => {
    toRaw('6', '100')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(decimalsInput()).toHaveValue(18)
    expect(amountInput().value).toBe('')
    expect(rawInput().value).toBe('')
  })
})

describe('token decimals guide: common mistakes', () => {
  it('parseEther for a 6-decimal token asks for 100 x 10^12 tokens', () => {
    expect(parseEther('100') / 10n ** 6n).toBe(100n * 10n ** 12n)
  })

  it('raw 1000000 is 1 USDC but 0.000000000001 WETH', () => {
    expect(formatUnits(1000000n, 6)).toBe('1')
    expect(formatUnits(1000000n, 18)).toBe('0.000000000001')
  })
})
