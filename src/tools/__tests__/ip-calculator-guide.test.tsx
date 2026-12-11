import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { IpCalculatorTool } from '../ip-calculator'

// Every example in src/guides/en/ip-calculator.tsx comes from these runs.

type Pair = [string, string]

function calculate(ip: string, cidr = ''): Pair[] {
  cleanup()
  render(<IpCalculatorTool />)
  fireEvent.change(screen.getByPlaceholderText('192.168.1.100 or 192.168.1.100/24'), { target: { value: ip } })
  if (cidr) fireEvent.change(screen.getByPlaceholderText('24'), { target: { value: cidr } })
  fireEvent.click(screen.getByRole('button', { name: 'Calculate' }))
  // Each result value sits right after its label.
  return Array.from(document.querySelectorAll('label + .font-mono')).map((value) => [
    value.previousElementSibling?.textContent ?? '',
    value.textContent ?? '',
  ])
}

function addressType(): string {
  return screen.getByText('Address Type').nextElementSibling?.textContent ?? ''
}

describe('IP calculator guide examples', () => {
  it('192.168.1.100/24', () => {
    const fields = calculate('192.168.1.100/24')
    expect(fields).toEqual([
      ['IP Address', '192.168.1.100/24'],
      ['Subnet Mask', '255.255.255.0'],
      ['Wildcard Mask', '0.0.0.255'],
      ['Network Address', '192.168.1.0'],
      ['Broadcast Address', '192.168.1.255'],
      ['IP Class', 'Class C'],
      ['First Host', '192.168.1.1'],
      ['Last Host', '192.168.1.254'],
      ['Total Addresses', '256'],
      ['Usable Hosts', '254'],
      ['IP Address', '11000000.10101000.00000001.01100100'],
      ['Subnet Mask', '11111111.11111111.11111111.00000000'],
    ])
    expect(addressType()).toBe('Private (192.168.0.0/16)')
  })

  it('takes the prefix from the CIDR field, defaults to 24, and lets the IP field win', () => {
    expect(calculate('172.20.3.4', '20')).toEqual(
      expect.arrayContaining([
        ['IP Address', '172.20.3.4/20'],
        ['Subnet Mask', '255.255.240.0'],
        ['Network Address', '172.20.0.0'],
        ['Broadcast Address', '172.20.15.255'],
        ['First Host', '172.20.0.1'],
        ['Last Host', '172.20.15.254'],
        ['Total Addresses', '4,096'],
        ['Usable Hosts', '4,094'],
      ]),
    )
  })

  it('defaults to /24 and lets a prefix in the IP field override the CIDR field', () => {
    expect(calculate('8.8.8.8')).toContainEqual(['IP Address', '8.8.8.8/24'])
    expect(calculate('10.1.2.3/8', '16')).toContainEqual(['Subnet Mask', '255.0.0.0'])
  })

  it('/30, /31 and /32', () => {
    expect(calculate('10.0.0.1/30')).toEqual(
      expect.arrayContaining([
        ['Network Address', '10.0.0.0'],
        ['Broadcast Address', '10.0.0.3'],
        ['First Host', '10.0.0.1'],
        ['Last Host', '10.0.0.2'],
        ['Total Addresses', '4'],
        ['Usable Hosts', '2'],
      ]),
    )
    expect(calculate('10.0.0.0/31')).toEqual(
      expect.arrayContaining([
        ['First Host', '10.0.0.0'],
        ['Last Host', '10.0.0.1'],
        ['Total Addresses', '2'],
        ['Usable Hosts', '2'],
      ]),
    )
    expect(calculate('10.0.0.5/32')).toEqual(
      expect.arrayContaining([
        ['Network Address', '10.0.0.5'],
        ['First Host', '10.0.0.5'],
        ['Usable Hosts', '1'],
      ]),
    )
  })

  it.each([
    ['10.20.30.40', 'Private (10.0.0.0/8)'],
    ['172.31.255.255', 'Private (172.16.0.0/12)'],
    ['172.32.0.1', 'Public'],
    ['192.168.0.1', 'Private (192.168.0.0/16)'],
    ['0.0.0.0', 'This network'],
    ['0.1.2.3', 'This network'],
    ['100.64.1.1', 'Shared address space (CGNAT)'],
    ['100.127.255.255', 'Shared address space (CGNAT)'],
    ['100.128.0.1', 'Public'],
    ['127.0.0.1', 'Loopback'],
    ['169.254.10.20', 'Link-local'],
    ['192.0.0.9', 'IETF protocol assignments'],
    ['192.0.2.10', 'Documentation (192.0.2.0/24)'],
    ['198.51.100.10', 'Documentation (198.51.100.0/24)'],
    ['203.0.113.10', 'Documentation (203.0.113.0/24)'],
    ['198.18.0.1', 'Benchmarking'],
    ['198.19.255.255', 'Benchmarking'],
    ['198.20.0.1', 'Public'],
    ['224.0.0.251', 'Multicast'],
    ['239.255.255.250', 'Multicast'],
    ['240.0.0.1', 'Reserved'],
    ['255.255.255.254', 'Reserved'],
    ['255.255.255.255', 'Limited broadcast'],
    ['8.8.8.8', 'Public'],
    ['1.1.1.1', 'Public'],
    ['192.31.196.1', 'Public'],
  ])('labels %s as %s', (ip, label) => {
    calculate(ip)
    expect(addressType()).toBe(label)
  })

  it('reports the CGNAT block', () => {
    calculate('100.64.1.1/10')
    expect(addressType()).toBe('Shared address space (CGNAT)')
    expect(calculate('100.64.1.1/10')).toEqual(
      expect.arrayContaining([
        ['Network Address', '100.64.0.0'],
        ['Broadcast Address', '100.127.255.255'],
        ['Total Addresses', '4,194,304'],
      ]),
    )
  })

  it('reads leading zeros as decimal', () => {
    expect(calculate('010.000.000.001/8')).toContainEqual(['Network Address', '10.0.0.0'])
  })

  it('shows the error messages', () => {
    calculate('192.168.1/24')
    expect(screen.getByText('Invalid IP address format. Use format: x.x.x.x')).toBeInTheDocument()
  })

  it.each(['192.168.1.1abc', '192.168.1.300', '192.168.1.-1', '192.168.1.0x1', '192.168.1. 1', '1.2.3.4.5', '1e2.0.0.1'])(
    'rejects %s',
    (ip) => {
      calculate(ip)
      expect(screen.getByText('Invalid IP address format. Use format: x.x.x.x')).toBeInTheDocument()
    },
  )

  it('rejects a prefix with extra characters', () => {
    calculate('10.1.2.3/24abc')
    expect(screen.getByText('CIDR must be between 0 and 32')).toBeInTheDocument()
  })

  it('rejects a prefix above 32', () => {
    calculate('10.1.2.3/33')
    expect(screen.getByText('CIDR must be between 0 and 32')).toBeInTheDocument()
  })

  it('rejects IPv6 (with a /64 the prefix check fires first)', () => {
    calculate('2001:db8::1')
    expect(screen.getByText('Invalid IP address format. Use format: x.x.x.x')).toBeInTheDocument()
    calculate('2001:db8::1/64')
    expect(screen.getByText('CIDR must be between 0 and 32')).toBeInTheDocument()
  })
})
