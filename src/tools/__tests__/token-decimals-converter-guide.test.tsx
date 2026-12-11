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

function alertText() {
  return screen.queryByRole('alert')?.textContent ?? null
}

describe('token decimals guide: edge cases', () => {
  it('rejects extra decimal places instead of truncating or rounding', () => {
    expect(toRaw('6', '1.2345678')).toBe('')
    expect(alertText()).toBe(
      'Too many decimal places: this token has 6 decimals. Remove the extra digits; the converter does not round.'
    )
    // viem's parseUnits would round the same input.
    expect(parseUnits('1.2345678', 6)).toBe(1234568n)
    expect(toRaw('0', '1.9')).toBe('')
    expect(alertText()).toBe(
      'Too many decimal places: this token has 0 decimals. Remove the extra digits; the converter does not round.'
    )
  })

  it('trailing zeros past the decimals are not extra digits', () => {
    expect(toRaw('6', '1.50000000')).toBe('1500000')
    expect(parseUnits('1.50000000', 6)).toBe(1500000n)
  })

  it('accepts partial forms like 1. and .5', () => {
    expect(toRaw('6', '1.')).toBe('1000000')
    expect(toRaw('6', '.5')).toBe('500000')
    expect(parseUnits('.5', 6)).toBe(500000n)
  })

  it('trims zeros when converting to human form', () => {
    expect(toHuman('6', '1000000')).toBe('1')
    expect(toHuman('2', '000123')).toBe('1.23')
    expect(formatUnits(123n, 2)).toBe('1.23')
  })

  it('accepts whole decimals 0 to 77 only', () => {
    expect(toRaw('78', '1')).toBe('')
    expect(alertText()).toBe('Invalid decimals (0-77)')
    expect(toRaw('-1', '1')).toBe('')
    expect(alertText()).toBe('Invalid decimals (0-77)')
    expect(toRaw('6.5', '1')).toBe('')
    expect(alertText()).toBe('Invalid decimals (0-77)')
    expect(toRaw('77', '1')).toBe(`1${'0'.repeat(77)}`)
    expect(parseUnits('1', 77).toString()).toBe(`1${'0'.repeat(77)}`)
  })

  it('uint256 max has 78 digits, about 1.16 tokens at 77 decimals', () => {
    const max = 2n ** 256n - 1n
    expect(max.toString().length).toBe(78)
    expect(formatUnits(max, 77).slice(0, 4)).toBe('1.15')
    expect(Number(formatUnits(max, 77)).toFixed(2)).toBe('1.16')
  })

  it.each(['1,5', '1e3', '1.2.3', '-0.5'])('rejects the amount %j with an error', (amount) => {
    expect(toRaw('18', amount)).toBe('')
    expect(alertText()).toBe(
      'Enter a non-negative decimal number using only digits and at most one dot, for example 1.5.'
    )
  })

  it.each(['1.5', '-1', '0x10'])('rejects the raw amount %j with an error', (raw) => {
    expect(toHuman('18', raw)).toBe('')
    expect(alertText()).toBe('Enter the raw amount as a non-negative whole number using only digits.')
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
