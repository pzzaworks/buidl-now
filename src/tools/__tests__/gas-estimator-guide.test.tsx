import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { formatEther, formatGwei, formatUnits, parseGwei } from 'viem'
import { GasEstimatorTool } from '../gas-estimator'

// Every result quoted in src/guides/en/gas-estimator.tsx, read from the rendered tool.
// ETH prices are example inputs; the tool never fetches one.

interface Inputs {
  type?: string
  gwei?: string
  ethPrice?: string
  customLimit?: string
}

function results() {
  const read = (label: string) => screen.getByText(label).nextElementSibling?.textContent
  return {
    gasLimit: read('Gas Limit'),
    totalGwei: read('Total Gwei'),
    totalEth: read('Total ETH'),
    totalUsd: read('Total USD'),
  }
}

function estimate({ type, gwei, ethPrice, customLimit }: Inputs) {
  cleanup()
  render(<GasEstimatorTool />)
  if (type) fireEvent.click(screen.getByRole('button', { name: type }))
  if (gwei !== undefined) fireEvent.change(screen.getByPlaceholderText('20'), { target: { value: gwei } })
  if (ethPrice !== undefined) fireEvent.change(screen.getByPlaceholderText('2500'), { target: { value: ethPrice } })
  if (customLimit !== undefined)
    fireEvent.change(screen.getByPlaceholderText(/^Default:/), { target: { value: customLimit } })
  return results()
}

describe('gas estimator guide: presets', () => {
  it.each([
    ['ETH Transfer', '21,000'],
    ['ERC20 Transfer', '65,000'],
    ['NFT Transfer', '100,000'],
    ['DEX Swap', '150,000'],
    ['Contract Interaction', '200,000'],
  ])('%s uses %s gas and shows it as the custom limit placeholder', (type, limit) => {
    expect(estimate({ type }).gasLimit).toBe(limit)
    expect(screen.getByPlaceholderText(`Default: ${limit}`)).toBeInTheDocument()
  })

  it.each([
    ['Low', '10'],
    ['Medium', '20'],
    ['High', '50'],
    ['Very High', '100'],
  ])('%s fills in %s gwei', (label, gwei) => {
    render(<GasEstimatorTool />)
    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(screen.getByPlaceholderText('20')).toHaveValue(Number(gwei))
  })

  it('starts at an ETH transfer, 20 gwei and $2,500, and Reset goes back there', () => {
    expect(estimate({ type: 'DEX Swap', gwei: '100', ethPrice: '3000', customLimit: '90000' }).gasLimit).toBe('90,000')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByPlaceholderText('20')).toHaveValue(20)
    expect(screen.getByPlaceholderText('2500')).toHaveValue(2500)
    expect(results()).toEqual({ gasLimit: '21,000', totalGwei: '420,000', totalEth: '0.00042', totalUsd: '$1.05' })
  })
})

describe('gas estimator guide: worked examples', () => {
  it.each([
    [{ type: 'ETH Transfer', gwei: '20', ethPrice: '2500' }, ['21,000', '420,000', '0.00042', '$1.05']],
    [{ type: 'ERC20 Transfer', gwei: '50', ethPrice: '2500' }, ['65,000', '3,250,000', '0.00325', '$8.13']],
    [{ type: 'DEX Swap', gwei: '100', ethPrice: '2500' }, ['150,000', '15,000,000', '0.015', '$37.50']],
    [{ type: 'Contract Interaction', gwei: '30', ethPrice: '2000' }, ['200,000', '6,000,000', '0.006', '$12.00']],
  ] as const)('%o', (inputs, [gasLimit, totalGwei, totalEth, totalUsd]) => {
    expect(estimate(inputs)).toEqual({ gasLimit, totalGwei, totalEth, totalUsd })
  })

  it('ETH amounts agree with viem', () => {
    expect(formatGwei(21000n * parseGwei('20'))).toBe('420000')
    expect(formatEther(21000n * parseGwei('20'))).toBe('0.00042')
    expect(formatEther(65000n * parseGwei('50'))).toBe('0.00325')
    expect(formatEther(150000n * parseGwei('100'))).toBe('0.015')
    expect(formatEther(200000n * parseGwei('30'))).toBe('0.006')
  })
})

describe('gas estimator guide: precision and limits', () => {
  it('shows tiny L2 fees exactly in ETH and to 3 significant digits in USD', () => {
    expect(estimate({ gwei: '0.1', ethPrice: '2000' })).toMatchObject({ totalGwei: '2,100', totalEth: '0.0000021', totalUsd: '$0.0042' })
    expect(formatEther(21000n * parseGwei('0.1'))).toBe('0.0000021')
    expect(estimate({ gwei: '0.001', ethPrice: '2500' })).toMatchObject({ totalGwei: '21', totalEth: '0.000000021', totalUsd: '$0.0000525' })
    expect(formatEther(21000n * parseGwei('0.001'))).toBe('0.000000021')
    expect(estimate({ gwei: '0.0003456', ethPrice: '3000' })).toMatchObject({ totalEth: '0.0000000072576', totalUsd: '$0.0000218' })
  })

  it('ETH and USD describe the same exact amount', () => {
    expect(estimate({ gwei: '0.5', ethPrice: '2500' })).toMatchObject({ totalGwei: '10,500', totalEth: '0.0000105', totalUsd: '$0.03' })
    // 0.0000105 ETH x $2,500 = $0.02625, rounded half up to the cent.
    expect(formatEther(21000n * parseGwei('0.5'))).toBe('0.0000105')
    expect(formatUnits(21000n * parseGwei('0.5') * 2500n, 18)).toBe('0.02625')
    expect(estimate({ type: 'ERC20 Transfer', gwei: '50', ethPrice: '2500' }).totalUsd).toBe('$8.13')
    expect(formatUnits(65000n * parseGwei('50') * 2500n, 18)).toBe('8.125')
  })

  it('keeps every decimal of Total Gwei', () => {
    expect(estimate({ gwei: '0.123456' })).toMatchObject({ totalGwei: '2,592.576', totalEth: '0.000002592576' })
    expect(formatGwei(21000n * parseGwei('0.123456'))).toBe('2592.576')
  })

  it('cuts decimals off a custom limit and falls back on empty, zero or negative values', () => {
    expect(estimate({ customLimit: '21000.9' }).gasLimit).toBe('21,000')
    expect(estimate({ type: 'DEX Swap', customLimit: '0' }).gasLimit).toBe('150,000')
    expect(estimate({ type: 'DEX Swap', customLimit: '-5' }).gasLimit).toBe('150,000')
    expect(estimate({ type: 'DEX Swap', customLimit: '' }).gasLimit).toBe('150,000')
  })

  it('treats empty prices as zero', () => {
    expect(estimate({ gwei: '', ethPrice: '' })).toMatchObject({ totalGwei: '0', totalEth: '0', totalUsd: '$0.00' })
    expect(estimate({ ethPrice: '' })).toMatchObject({ totalEth: '0.00042', totalUsd: '$0.00' })
    expect(estimate({ gwei: '-5' })).toMatchObject({ totalGwei: '0', totalEth: '0', totalUsd: '$0.00' })
    expect(estimate({ ethPrice: '-2500' })).toMatchObject({ totalEth: '0.00042', totalUsd: '$0.00' })
  })
})
