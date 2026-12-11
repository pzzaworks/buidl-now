import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BlockTimestampConverterTool, chains } from '../block-timestamp-converter'

// Every number quoted in src/guides/en/block-timestamp-converter.tsx. The reference
// pair is Ethereum block 20,000,000 and its header timestamp 1717281407; block
// 21,000,000 really has timestamp 1729345547 and block 18,000,000 has 1693066895
// (all read with eth_getBlockByNumber).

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
const convert = () => fireEvent.click(screen.getByRole('button', { name: 'Convert' }))

describe('block timestamp converter guide examples', () => {
  it('converts block 21,000,000 from the block 20,000,000 reference', () => {
    render(<BlockTimestampConverterTool />)
    setReference('20000000', '1717281407')
    fireEvent.change(field('Block Number'), { target: { value: '21000000' } })
    convert()
    expect(output('Unix Timestamp')).toBe('1729281407')
    expect(screen.getByText(/ISO:/).textContent).toContain('2024-10-18T19:56:47.000Z')
    // 64,140 seconds earlier than the real header timestamp.
    expect(1729345547 - 1729281407).toBe(64140)
    expect(document.body.textContent).toContain('7,200')
    // A user reference replaces the built-in one, so its note is not shown.
    expect(document.body.textContent).not.toContain('built-in Ethereum reference')
  })

  it('converts the real timestamp of block 21,000,000 back to a block', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('Timestamp → Block'))
    setReference('20000000', '1717281407')
    fireEvent.change(field('Target Timestamp (Unix)'), { target: { value: '1729345547' } })
    convert()
    expect(output('Estimated Block Number')).toBe('21,005,345')
  })

  it('reads a date as midnight UTC', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('Timestamp → Block'))
    setReference('20000000', '1717281407')
    fireEvent.change(field('Target Date'), { target: { value: '2024-10-19' } })
    convert()
    expect(output('Unix Timestamp')).toBe('1729296000')
    expect(output('Estimated Block Number')).toBe('21,001,216')
  })

  it('accepts thousands separators in every number field', () => {
    for (const [block, timestamp, target] of [
      ['20,000,000', '1,717,281,407', '21,000,000'],
      ['20_000_000', '1_717_281_407', '21_000_000'],
      ['20 000 000', '1 717 281 407', '21 000 000'],
    ]) {
      render(<BlockTimestampConverterTool />)
      setReference(block, timestamp)
      fireEvent.change(field('Block Number'), { target: { value: target } })
      convert()
      expect(output('Unix Timestamp')).toBe('1729281407')
      document.body.innerHTML = ''
    }
  })

  it('rejects malformed numbers instead of reading a prefix', () => {
    for (const value of ['20abc', '1,0000', '2,000,000.5', '-5', '0x10']) {
      render(<BlockTimestampConverterTool />)
      fireEvent.change(field('Block Number'), { target: { value } })
      convert()
      expect(screen.getByText('Error: Invalid block number')).toBeInTheDocument()
      expect(screen.queryByText('Conversion Results')).not.toBeInTheDocument()
      document.body.innerHTML = ''
    }
    render(<BlockTimestampConverterTool />)
    setReference('20,00,000', '1717281407')
    fireEvent.change(field('Block Number'), { target: { value: '21000000' } })
    convert()
    expect(screen.getByText('Error: Invalid reference values')).toBeInTheDocument()
  })

  it('asks for the missing half of a reference point', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.change(field('Reference Timestamp'), { target: { value: '1717281407' } })
    fireEvent.change(field('Block Number'), { target: { value: '21000000' } })
    convert()
    expect(
      screen.getByText(
        'Error: Enter both a reference block and a reference timestamp, or leave both empty to use the built-in reference.',
      ),
    ).toBeInTheDocument()
  })

  it('keeps the reference point when switching modes', () => {
    render(<BlockTimestampConverterTool />)
    setReference('20000000', '1717281407')
    fireEvent.click(screen.getByText('Timestamp → Block'))
    expect(output('Reference Block')).toBe('20000000')
    expect(output('Reference Timestamp')).toBe('1717281407')
    fireEvent.click(screen.getByText('Block → Timestamp'))
    expect(output('Reference Block')).toBe('20000000')
    expect(output('Reference Timestamp')).toBe('1717281407')
  })

  it('lists blocks per day from the chain block times', () => {
    const perDay: Record<string, string> = {
      Ethereum: '7,200',
      Polygon: '57,600',
      BSC: '192,000',
      Arbitrum: '345,600',
      Optimism: '43,200',
    }
    for (const [chain, expected] of Object.entries(perDay)) {
      render(<BlockTimestampConverterTool />)
      fireEvent.click(screen.getByText(chain))
      setReference('100', '1700000000')
      fireEvent.change(field('Block Number'), { target: { value: '100' } })
      convert()
      const box = screen.getByText('Blocks per Day').parentElement
      expect(box?.textContent).toBe(`Blocks per Day${expected}`)
      document.body.innerHTML = ''
    }
  })
})

describe('block timestamp converter without a reference point', () => {
  it('counts from the built-in Ethereum block 26,600,000', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.change(field('Block Number'), { target: { value: '18000000' } })
    convert()
    // 1796908139 - (26,600,000 - 18,000,000) * 12
    expect(output('Unix Timestamp')).toBe('1693708139')
    expect(screen.getByText(/ISO:/).textContent).toContain('2023-09-03T02:28:59.000Z')
    // 641,244 seconds (about 7.4 days) later than the real header timestamp.
    expect(1693708139 - 1693066895).toBe(641244)
    expect(document.body.textContent).toContain(
      'Note: Estimated from the built-in Ethereum reference, block 26,600,000 at timestamp 1796908139.',
    )
  })

  it('estimates a block from the built-in reference', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('Timestamp → Block'))
    fireEvent.change(field('Target Timestamp (Unix)'), { target: { value: '1729345547' } })
    convert()
    expect(output('Estimated Block Number')).toBe('20,969,784')
  })

  it('rejects a time before the first block', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('Timestamp → Block'))
    fireEvent.change(field('Target Timestamp (Unix)'), { target: { value: '1000000000' } })
    convert()
    expect(screen.getByText("Error: That time is before the chain's first block.")).toBeInTheDocument()
  })
})

describe('block timestamp converter built-in references', () => {
  it('matches the table in the guide', () => {
    expect(
      chains.map((c) => [c.name, c.blockTime, c.anchor.block, c.anchor.timestamp]),
    ).toEqual([
      ['Ethereum', 12, 26_600_000, 1796908139],
      ['Polygon', 1.5, 98_800_000, 1796905507],
      ['BSC', 0.45, 138_000_000, 1796666834],
      ['Arbitrum', 0.25, 530_000_000, 1796360537],
      ['Optimism', 2, 160_000_000, 1795598777],
    ])
  })

  it('names the built-in reference of the selected chain and clears the result on chain change', () => {
    render(<BlockTimestampConverterTool />)
    fireEvent.click(screen.getByText('BSC'))
    fireEvent.change(field('Block Number'), { target: { value: '138,000,000' } })
    convert()
    expect(output('Unix Timestamp')).toBe('1796666834')
    expect(document.body.textContent).toContain(
      'Note: Estimated from the built-in BSC reference, block 138,000,000 at timestamp 1796666834.',
    )
    fireEvent.click(screen.getByText('Polygon'))
    expect(screen.queryByText('Conversion Results')).not.toBeInTheDocument()
    expect(output('Block Number')).toBe('138,000,000')
  })
})
