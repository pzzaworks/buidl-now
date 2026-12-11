import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { CidrCalculatorTool } from '../cidr-calculator'

// Every example in src/guides/en/cidr-calculator.tsx comes from these runs.

function setup() {
  cleanup()
  render(<CidrCalculatorTool />)
}

function toRange(cidr: string): [string, string][] {
  setup()
  fireEvent.change(screen.getByPlaceholderText('192.168.1.0/24'), { target: { value: cidr } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to Range' }))
  return Array.from(document.querySelectorAll('label + .font-mono')).map((value) => [
    value.previousElementSibling?.textContent ?? '',
    value.textContent ?? '',
  ])
}

function toCidr(start: string, end: string): string[] {
  setup()
  fireEvent.change(screen.getByPlaceholderText('192.168.1.0'), { target: { value: start } })
  fireEvent.change(screen.getByPlaceholderText('192.168.1.255'), { target: { value: end } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to CIDR' }))
  return Array.from(document.querySelectorAll('.font-mono.text-sm.p-2')).map((row) => row.textContent ?? '')
}

function split(cidr: string, prefix: string): string[] {
  setup()
  fireEvent.change(screen.getByPlaceholderText('10.0.0.0/16'), { target: { value: cidr } })
  fireEvent.change(screen.getAllByPlaceholderText('24').at(-1)!, { target: { value: prefix } })
  fireEvent.click(screen.getByRole('button', { name: 'Split Subnet' }))
  return Array.from(document.querySelectorAll('.font-mono.text-xs.p-2')).map((row) =>
    Array.from(row.children).map((child) => child.textContent).join(' '),
  )
}

describe('CIDR calculator guide examples', () => {
  it('CIDR to IP Range', () => {
    expect(toRange('10.0.0.0/8')).toEqual([
      ['Start IP', '10.0.0.0'],
      ['End IP', '10.255.255.255'],
      ['Subnet Mask', '255.0.0.0'],
      ['Total Addresses', '16,777,216'],
    ])
    expect(toRange('192.168.1.77/26')).toEqual([
      ['Start IP', '192.168.1.64'],
      ['End IP', '192.168.1.127'],
      ['Subnet Mask', '255.255.255.192'],
      ['Total Addresses', '64'],
    ])
    toRange('192.168.1.0')
    expect(screen.getByText('Invalid CIDR notation. Use format: x.x.x.x/prefix')).toBeInTheDocument()
  })

  it('IP Range to CIDR', () => {
    expect(toCidr('10.0.0.0', '10.0.3.255')).toEqual(['10.0.0.0/22 (1,024 addresses)'])
    expect(toCidr('10.0.0.5', '10.0.0.20')).toEqual([
      '10.0.0.5/32 (1 address)',
      '10.0.0.6/31 (2 addresses)',
      '10.0.0.8/29 (8 addresses)',
      '10.0.0.16/30 (4 addresses)',
      '10.0.0.20/32 (1 address)',
    ])
    expect(screen.getByText('CIDR Blocks (5)')).toBeInTheDocument()
    expect(toCidr('192.168.0.0', '192.168.3.255')).toEqual(['192.168.0.0/22 (1,024 addresses)'])
    expect(toCidr('127.255.255.254', '128.0.0.1')).toEqual([
      '127.255.255.254/31 (2 addresses)',
      '128.0.0.0/31 (2 addresses)',
    ])
    expect(toCidr('0.0.0.0', '255.255.255.255')).toEqual(['0.0.0.0/0 (4,294,967,296 addresses)'])
    toCidr('10.0.0.20', '10.0.0.5')
    expect(screen.getByText('Invalid IP range')).toBeInTheDocument()
    toCidr('10.0.0.1', '')
    expect(screen.getByText('Please enter both start and end IP addresses')).toBeInTheDocument()
  })

  it('Split CIDR into Smaller Subnets', () => {
    expect(split('192.168.1.0/24', '26')).toEqual([
      '192.168.1.0/26 192.168.1.0 - 192.168.1.63 (62 usable)',
      '192.168.1.64/26 192.168.1.64 - 192.168.1.127 (62 usable)',
      '192.168.1.128/26 192.168.1.128 - 192.168.1.191 (62 usable)',
      '192.168.1.192/26 192.168.1.192 - 192.168.1.255 (62 usable)',
    ])
    expect(screen.getByText('Resulting Subnets (4)')).toBeInTheDocument()
    expect(split('10.0.0.0/16', '18')).toEqual([
      '10.0.0.0/18 10.0.0.0 - 10.0.63.255 (16,382 usable)',
      '10.0.64.0/18 10.0.64.0 - 10.0.127.255 (16,382 usable)',
      '10.0.128.0/18 10.0.128.0 - 10.0.191.255 (16,382 usable)',
      '10.0.192.0/18 10.0.192.0 - 10.0.255.255 (16,382 usable)',
    ])
    expect(split('10.0.0.0/29', '31')).toEqual([
      '10.0.0.0/31 10.0.0.0 - 10.0.0.1 (2 usable)',
      '10.0.0.2/31 10.0.0.2 - 10.0.0.3 (2 usable)',
      '10.0.0.4/31 10.0.0.4 - 10.0.0.5 (2 usable)',
      '10.0.0.6/31 10.0.0.6 - 10.0.0.7 (2 usable)',
    ])
    split('10.0.0.0/24', '24')
    expect(screen.getByText('Invalid CIDR or prefix. New prefix must be larger than current prefix.')).toBeInTheDocument()
    split('10.0.0.0/24', '')
    expect(screen.getByText('Please enter a valid prefix length')).toBeInTheDocument()
  })

  it('splits from the network of a host address', () => {
    expect(split('10.0.0.77/24', '25')).toEqual([
      '10.0.0.0/25 10.0.0.0 - 10.0.0.127 (126 usable)',
      '10.0.0.128/25 10.0.0.128 - 10.0.0.255 (126 usable)',
    ])
  })

  it('pages through a large split 256 subnets at a time', () => {
    const rows = split('10.0.0.0/8', '30')
    expect(rows).toHaveLength(256)
    expect(rows[0]).toBe('10.0.0.0/30 10.0.0.0 - 10.0.0.3 (2 usable)')
    expect(rows[255]).toBe('10.0.3.252/30 10.0.3.252 - 10.0.3.255 (2 usable)')
    expect(screen.getByText('Resulting Subnets (4,194,304)')).toBeInTheDocument()
    expect(screen.getByText('Showing 1 to 256 of 4,194,304')).toBeInTheDocument()
    expect(screen.getByText('of 16,384')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Showing 257 to 512 of 4,194,304')).toBeInTheDocument()
    expect(screen.getByText('10.0.4.0/30')).toBeInTheDocument()

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Page' }), { target: { value: '16384' } })
    expect(screen.getByText('Showing 4,194,049 to 4,194,304 of 4,194,304')).toBeInTheDocument()
    expect(screen.getByText('10.255.255.252/30')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('shows no pager for 256 subnets or fewer', () => {
    expect(split('10.0.0.0/16', '24')).toHaveLength(256)
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
  })

  it('rejects addresses with extra characters', () => {
    toRange('192.168.1.1abc/24')
    expect(screen.getByText('Invalid CIDR notation. Use format: x.x.x.x/prefix')).toBeInTheDocument()
  })
})

describe('CIDR calculator guide prefix table', () => {
  it.each([
    ['/8', '255.0.0.0', '16,777,216'],
    ['/16', '255.255.0.0', '65,536'],
    ['/20', '255.255.240.0', '4,096'],
    ['/22', '255.255.252.0', '1,024'],
    ['/24', '255.255.255.0', '256'],
    ['/26', '255.255.255.192', '64'],
    ['/28', '255.255.255.240', '16'],
    ['/29', '255.255.255.248', '8'],
    ['/30', '255.255.255.252', '4'],
    ['/31', '255.255.255.254', '2'],
    ['/32', '255.255.255.255', '1'],
  ])('%s has mask %s and %s addresses', (prefix, mask, total) => {
    expect(toRange(`10.0.0.0${prefix}`)).toEqual(
      expect.arrayContaining([
        ['Subnet Mask', mask],
        ['Total Addresses', total],
      ]),
    )
  })
})
