import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { parseUnits } from 'viem'
import { TokenLaunchCalculatorTool } from '../token-launch-calculator'

// Every value quoted in src/guides/en/token-launch-calculator.tsx, read from the rendered tool.
// Supplies, ETH amounts and prices are example inputs.

const labels = {
  tokensForPool: 'Tokens for Liquidity Pool',
  price: 'Actual Price per Token (ETH)',
  marketCap: 'Initial Market Cap (ETH)',
  fdv: 'Fully Diluted Value (ETH)',
  lpValue: 'LP Token Value (ETH)',
} as const

function output(label: string) {
  const labelEl = screen.queryByText(label)
  return (labelEl?.parentElement?.querySelector('input') as HTMLInputElement | null)?.value
}

function launch(supply: string, allocation: string, eth: string, desiredPrice = '0.00000003') {
  cleanup()
  render(<TokenLaunchCalculatorTool />)
  fireEvent.change(screen.getByPlaceholderText('1000000000'), { target: { value: supply } })
  fireEvent.change(screen.getByPlaceholderText('30'), { target: { value: allocation } })
  fireEvent.change(screen.getByPlaceholderText('10'), { target: { value: eth } })
  fireEvent.change(screen.getByPlaceholderText('0.00001'), { target: { value: desiredPrice } })
  fireEvent.click(screen.getByRole('button', { name: 'Calculate Launch Metrics' }))
  return {
    tokensForPool: output(labels.tokensForPool),
    price: output(labels.price),
    marketCap: output(labels.marketCap),
    fdv: output(labels.fdv),
    lpValue: output(labels.lpValue),
  }
}

describe('token launch guide: worked examples', () => {
  it.each([
    ['1000000000', '30', '10', ['300,000,000', '0.0000000333', '10.00', '33.33', '20.0000']],
    ['100000000', '40', '75', ['40,000,000', '0.0000018750', '75.00', '187.50', '150.0000']],
    ['1000000', '35', '10', ['350,000', '0.0000285714', '10.00', '28.57', '20.0000']],
  ] as const)('%s supply, %s%%, %s ETH', (supply, allocation, eth, [tokensForPool, price, marketCap, fdv, lpValue]) => {
    expect(launch(supply, allocation, eth)).toEqual({ tokensForPool, price, marketCap, fdv, lpValue })
  })

  it('shows the distribution bar as soon as the allocation is typed', () => {
    render(<TokenLaunchCalculatorTool />)
    fireEvent.change(screen.getByPlaceholderText('30'), { target: { value: '30' } })
    expect(screen.getByText('Liquidity Pool: 30%')).toBeInTheDocument()
    expect(screen.getByText('Remaining: 70.0%')).toBeInTheDocument()
  })
})

describe('token launch guide: desired price', () => {
  it('is required', () => {
    expect(launch('1000000000', '30', '10', '').price).toBeUndefined()
    expect(launch('1000000000', '30', '10', '0').price).toBeUndefined()
  })

  it('does not change any result', () => {
    expect(launch('1000000000', '30', '10', '999')).toEqual(launch('1000000000', '30', '10', '0.00000003'))
  })

  it('15 ETH puts 300,000,000 pool tokens at 0.00000005 ETH', () => {
    expect(0.00000005 * 300000000).toBeCloseTo(15, 10)
    expect(launch('1000000000', '30', '15').price).toBe('0.0000000500')
  })
})

describe('token launch guide: assumptions and limits', () => {
  it('FDV is 3.33 times the ETH at 30% and equals market cap at 100%', () => {
    expect((100 / 30).toFixed(2)).toBe('3.33')
    const full = launch('1000000000', '100', '10')
    expect(full.fdv).toBe(full.marketCap)
  })

  it('very cheap tokens round to zero, market cap and FDV stay right', () => {
    expect(launch('1000000000000', '50', '1')).toMatchObject({ price: '0.0000000000', marketCap: '1.00', fdv: '2.00' })
  })

  it('pool tokens keep up to 3 decimals', () => {
    expect(launch('1000', '33.3333', '1').tokensForPool).toBe('333.333')
  })

  it('an allocation above 100 gives no results but still draws the bar', () => {
    expect(launch('1000000000', '101', '10').price).toBeUndefined()
    expect(screen.getByText('Remaining: -1.0%')).toBeInTheDocument()
    expect(launch('1000000000', '0', '10').price).toBeUndefined()
  })

  it('300,000,000 tokens with 18 decimals', () => {
    expect(parseUnits('300000000', 18).toString()).toBe(`300000000${'0'.repeat(18)}`)
  })

  it('Reset Calculator clears the inputs and results', () => {
    launch('1000000000', '30', '10')
    fireEvent.click(screen.getByRole('button', { name: 'Reset Calculator' }))
    expect(screen.queryByText(labels.price)).not.toBeInTheDocument()
    expect(screen.getByPlaceholderText('1000000000')).toHaveValue(null)
  })
})
