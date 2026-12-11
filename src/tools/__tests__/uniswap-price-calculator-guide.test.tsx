import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { formatUnits, parseUnits } from 'viem'
import { UniswapPriceCalculatorTool } from '../uniswap-price-calculator'

// Every value quoted in src/guides/en/uniswap-price-calculator.tsx: swap results read from the
// rendered tool and checked against the Uniswap V2 getAmountOut integer formula, and the V3
// sqrtPriceX96 and tick examples computed with the V3 price formulas.

type Fee = '0.01%' | '0.05%' | '0.3%' | '1.0%'

function result(label: string) {
  const input = screen.queryByLabelText(label) as HTMLInputElement | null
  if (input) return input.value
  const labelEl = screen.queryByText(label)
  return (labelEl?.parentElement?.querySelector('input') as HTMLInputElement | null)?.value
}

function swap(reserve0: string, reserve1: string, amountIn: string, fee: Fee = '0.3%') {
  cleanup()
  render(<UniswapPriceCalculatorTool />)
  fireEvent.change(screen.getByPlaceholderText('10000'), { target: { value: reserve0 } })
  fireEvent.change(screen.getByPlaceholderText('20000'), { target: { value: reserve1 } })
  fireEvent.change(screen.getByPlaceholderText('100'), { target: { value: amountIn } })
  fireEvent.click(screen.getByRole('button', { name: fee }))
  fireEvent.click(screen.getByRole('button', { name: 'Calculate Price & Output' }))
  return {
    price: result('Price (Token1 per Token0)'),
    amountOut: result('Amount Out (Token1)'),
    fee: result('Fee (Token0)'),
    priceImpact: result('Price Impact (%)'),
    impermanentLoss: result('Impermanent Loss (%)'),
  }
}

// UniswapV2Library.getAmountOut, on 18-decimal integers.
function getAmountOut(amountIn: bigint, reserveIn: bigint, reserveOut: bigint) {
  const amountInWithFee = amountIn * 997n
  return (amountInWithFee * reserveOut) / (reserveIn * 1000n + amountInWithFee)
}

describe('uniswap guide: worked example', () => {
  it('10,000 / 20,000, swap 100 at 0.3%', () => {
    expect(swap('10000', '20000', '100')).toEqual({
      price: '2.000000',
      amountOut: '197.431607',
      fee: '0.300000',
      priceImpact: '0.9872',
      impermanentLoss: '0.0049',
    })
    expect((200 - 197.431607).toFixed(2)).toBe('2.57')
    // The fee in token1 at the mid price, and the rest of the shortfall.
    expect((0.3 * 2).toFixed(2)).toBe('0.60')
    expect((200 - 197.431607 - 0.6).toFixed(2)).toBe('1.97')
  })

  it('matches the V2 contract integer formula', () => {
    const out = getAmountOut(parseUnits('100', 18), parseUnits('10000', 18), parseUnits('20000', 18))
    expect(formatUnits(out, 18).slice(0, 8)).toBe('197.4316')
  })

  it('price impact is the execution price after the fee against the mid price', () => {
    // 99.7 token0 reach the pool and buy 197.431607 token1: 1.980257 per token0 against 2.
    const out = getAmountOut(parseUnits('100', 18), parseUnits('10000', 18), parseUnits('20000', 18))
    const afterFee = parseUnits('99.7', 18)
    const executionPrice = Number(formatUnits((out * 10n ** 18n) / afterFee, 18))
    expect(executionPrice.toFixed(6)).toBe('1.980257')
    expect((((2 - executionPrice) / 2) * 100).toFixed(4)).toBe('0.9872')
  })

  it.each([
    ['0.01%', '998.901199', '0.100000', '0.0999'],
    ['0.05%', '998.501997', '0.500000', '0.0999'],
    ['0.3%', '996.006981', '3.000000', '0.0996'],
    ['1.0%', '989.020869', '10.000000', '0.0989'],
  ] as const)('deep pool at %s', (feeTier, amountOut, fee, priceImpact) => {
    expect(swap('1000000', '1000000', '1000', feeTier)).toEqual({
      price: '1.000000',
      amountOut,
      fee,
      priceImpact,
      impermanentLoss: '0.0000',
    })
  })

  it('a trade as large as the pool', () => {
    expect(swap('1000', '1000', '1000')).toEqual({
      price: '1.000000',
      amountOut: '499.248873',
      fee: '3.000000',
      priceImpact: '49.9249',
      impermanentLoss: '19.9640',
    })
  })

  it('hides the results for empty, zero or negative input', () => {
    swap('10000', '20000', '100')
    fireEvent.change(screen.getByPlaceholderText('100'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Calculate Price & Output' }))
    expect(screen.queryByText('Price (Token1 per Token0)')).not.toBeInTheDocument()
    expect(swap('-10000', '20000', '100').price).toBeUndefined()
    expect(swap('', '20000', '100').price).toBeUndefined()
  })

  it('price impact and IL are the same with raw 18/6-decimal reserves', () => {
    const human = swap('10000', '20000', '100')
    const raw = swap('10000000000000000000000', '20000000000', '100000000000000000000')
    expect(raw.priceImpact).toBe(human.priceImpact)
    expect(raw.impermanentLoss).toBe(human.impermanentLoss)
  })

  it('states that it uses V2 math only', () => {
    render(<UniswapPriceCalculatorTool />)
    expect(
      screen.getByText(
        'Uses Uniswap V2 constant product math (x * y = k) on the reserves you enter. Uniswap V3 and V4 concentrated liquidity is not modeled, so results for those pools are estimates.'
      )
    ).toBeInTheDocument()
  })
})

describe('uniswap guide: V3 sqrtPriceX96 and ticks', () => {
  const Q96 = 2n ** 96n
  const sqrtPriceX96 = 1771595571142957102961017161607260n

  it('USDC sorts below WETH, so USDC is token0', () => {
    const usdc = BigInt('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48')
    const weth = BigInt('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2')
    expect(usdc < weth).toBe(true)
  })

  it('sqrtPriceX96 is the square root of 500000000 in Q64.96', () => {
    // Integer square root of 500000000 * 2^192, the value quoted in the guide.
    expect(sqrtPriceX96 * sqrtPriceX96 <= 500000000n * Q96 * Q96).toBe(true)
    expect((sqrtPriceX96 + 1n) * (sqrtPriceX96 + 1n) > 500000000n * Q96 * Q96).toBe(true)
    const rawPrice = (Number(sqrtPriceX96) / 2 ** 96) ** 2
    expect(Math.round(rawPrice)).toBe(500000000)
    const human = rawPrice * 10 ** (6 - 18)
    expect(human.toFixed(4)).toBe('0.0005')
    expect((1 / human).toFixed(2)).toBe('2000.00')
  })

  it('ticks 200311 and 200312', () => {
    const usdcPerWeth = (tick: number) => 1 / (1.0001 ** tick * 10 ** (6 - 18))
    expect(Math.floor(Math.log(500000000) / Math.log(1.0001))).toBe(200311)
    expect(usdcPerWeth(200311).toFixed(2)).toBe('2000.04')
    expect(usdcPerWeth(200312).toFixed(2)).toBe('1999.84')
  })
})
