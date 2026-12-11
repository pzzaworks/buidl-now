import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BlockTimestampConverterTool } from '../block-timestamp-converter'

// Every number quoted in src/guides/en/block-timestamp-converter.tsx. The reference
// pair is Ethereum block 20,000,000 and its header timestamp 1717281407; block
// 21,000,000 really has timestamp 1729345547 (both read with eth_getBlockByNumber).

vi.mock('next/image', () => ({
  // Chain icons are decoration; the tests find chains by their names.
  default: () => null,
}))

const field = (label: string) =>
  screen.getByText(label, { selector: 'label' }).parentElement?.querySelector('input') as HTMLInputElement

function setReference(block: string, timestamp: string) {
  fireEvent.change(field('Reference Block'), { target: { value: block } })
  fireEvent.change(field('Reference Timestamp'), { target: { value: timestamp } })
}

const output = (label: string) => field(label).value

describe('block timestamp converter guide examples', () => {
  it('converts block 21,000,000 from the block 20,000,000 reference', () => {
    render(<BlockTimestampConverterTool />)
    setReference('20000000', '1717281407')
    fireEvent.change(field('Block Number'), { target: { value: '21000000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
    expect(output('Unix Timestamp')).toBe('1729281407')
    expect(screen.getByText(/ISO:/).textContent).toContain('2024-10-18T19:56:47.000Z')
    // 64,140 seconds earlier than the real header timestamp.
    expect(1729345547 - 1729281407).toBe(64140)
    expect(document.body.textContent).toContain('7,200')
  })

  it('converts the real timestamp of block 21,000,000 back to a block', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('Timestamp → Block'))
    setReference('20000000', '1717281407')
    fireEvent.change(field('Target Timestamp (Unix)'), { target: { value: '1729345547' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
    expect(output('Estimated Block Number')).toBe('21,005,345')
  })

  it('reads a date as midnight UTC', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('Timestamp → Block'))
    setReference('20000000', '1717281407')
    fireEvent.change(field('Target Date'), { target: { value: '2024-10-19' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
    expect(output('Unix Timestamp')).toBe('1729296000')
    expect(output('Estimated Block Number')).toBe('21,001,216')
  })

  it('stops reading a reference block at the first comma', () => {
    render(<BlockTimestampConverterTool />)
    setReference('20,000,000', '1717281407')
    fireEvent.change(field('Block Number'), { target: { value: '21000000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
    // parseInt('20,000,000') is 20, so the block difference is 20,999,980.
    expect(output('Unix Timestamp')).toBe(String(1717281407 + 20999980 * 12))
  })

  it('lists blocks per day from the fixed block times', () => {
    const perDay: Record<string, string> = {
      Ethereum: '7,200',
      Polygon: '43,200',
      BSC: '28,800',
      Arbitrum: '345,600',
      Optimism: '43,200',
    }
    for (const [chain, expected] of Object.entries(perDay)) {
      render(<BlockTimestampConverterTool />)
      fireEvent.click(screen.getByText(chain))
      setReference('100', '1700000000')
      fireEvent.change(field('Block Number'), { target: { value: '100' } })
      fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
      const box = screen.getByText('Blocks per Day').parentElement
      expect(box?.textContent).toBe(`Blocks per Day${expected}`)
      document.body.innerHTML = ''
    }
  })
})

describe('block timestamp converter without a reference point', () => {
  it('assumes the chain is at block 1,000,000,000 right now', () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_800_000_000_000)
    render(<BlockTimestampConverterTool />)
    fireEvent.change(field('Block Number'), { target: { value: '18000000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
    // 1,800,000,000 - (1,000,000,000 - 18,000,000) * 12: a negative Unix time.
    expect(output('Unix Timestamp')).toBe('-9984000000')
    expect(document.body.textContent).toContain('Note: This is an estimate.')
    now.mockRestore()
  })
})
