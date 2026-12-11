import { describe, it, expect } from 'vitest'
import type { ReactNode } from 'react'
import { render, screen, fireEvent, getDefaultNormalizer } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import messages from '@/i18n/messages/en.json'
import { CidrCalculatorTool } from '../cidr-calculator'

describe('CidrCalculatorTool', () => {
  it('renders without crashing', () => {
    render(<CidrCalculatorTool />)
    expect(screen.getByText('CIDR to IP Range')).toBeInTheDocument()
    expect(screen.getByText('IP Range to CIDR')).toBeInTheDocument()
    expect(screen.getByText('Split CIDR into Smaller Subnets')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset All' })).toBeInTheDocument()
  })

  it('displays quick reference section', () => {
    render(<CidrCalculatorTool />)
    expect(screen.getByText('Quick Reference')).toBeInTheDocument()
    expect(screen.getByText('/8 = 16.7M hosts')).toBeInTheDocument()
    expect(screen.getByText('/16 = 65,534 hosts')).toBeInTheDocument()
    expect(screen.getByText('/24 = 254 hosts')).toBeInTheDocument()
    expect(screen.getByText('/32 = 1 host')).toBeInTheDocument()
  })

  // CIDR to Range tests
  it('converts CIDR to IP range correctly', () => {
    render(<CidrCalculatorTool />)
    const cidrInput = screen.getByPlaceholderText('192.168.1.0/24')
    const convertButton = screen.getByRole('button', { name: 'Convert to Range' })

    fireEvent.change(cidrInput, { target: { value: '192.168.1.0/24' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('192.168.1.0')).toBeInTheDocument() // Start IP
    expect(screen.getByText('192.168.1.255')).toBeInTheDocument() // End IP
    expect(screen.getByText('255.255.255.0')).toBeInTheDocument() // Subnet Mask
    expect(screen.getByText('256')).toBeInTheDocument() // Total Addresses
  })

  it('shows error for invalid CIDR notation', () => {
    render(<CidrCalculatorTool />)
    const cidrInput = screen.getByPlaceholderText('192.168.1.0/24')
    const convertButton = screen.getByRole('button', { name: 'Convert to Range' })

    fireEvent.change(cidrInput, { target: { value: 'invalid' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('Invalid CIDR notation. Use format: x.x.x.x/prefix')).toBeInTheDocument()
  })

  it('handles /8 CIDR block', () => {
    render(<CidrCalculatorTool />)
    const cidrInput = screen.getByPlaceholderText('192.168.1.0/24')
    const convertButton = screen.getByRole('button', { name: 'Convert to Range' })

    fireEvent.change(cidrInput, { target: { value: '10.0.0.0/8' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('10.0.0.0')).toBeInTheDocument() // Start IP
    expect(screen.getByText('10.255.255.255')).toBeInTheDocument() // End IP
    expect(screen.getByText('255.0.0.0')).toBeInTheDocument() // Subnet Mask
  })

  // Range to CIDR tests
  it('converts IP range to CIDR correctly', () => {
    render(<CidrCalculatorTool />)
    const startInput = screen.getByPlaceholderText('192.168.1.0')
    const endInput = screen.getByPlaceholderText('192.168.1.255')
    const convertButton = screen.getByRole('button', { name: 'Convert to CIDR' })

    fireEvent.change(startInput, { target: { value: '192.168.1.0' } })
    fireEvent.change(endInput, { target: { value: '192.168.1.255' } })
    fireEvent.click(convertButton)

    // Check that CIDR Blocks result section appears
    expect(screen.getByText(/CIDR Blocks/)).toBeInTheDocument()
  })

  it('shows error when start or end IP is missing', () => {
    render(<CidrCalculatorTool />)
    const convertButton = screen.getByRole('button', { name: 'Convert to CIDR' })

    fireEvent.click(convertButton)

    expect(screen.getByText('Please enter both start and end IP addresses')).toBeInTheDocument()
  })

  it('converts an aligned range at or above 128.0.0.0 to a single block', () => {
    render(<CidrCalculatorTool />)
    const startInput = screen.getByPlaceholderText('192.168.1.0')
    const endInput = screen.getByPlaceholderText('192.168.1.255')
    const convertButton = screen.getByRole('button', { name: 'Convert to CIDR' })

    fireEvent.change(startInput, { target: { value: '192.168.0.0' } })
    fireEvent.change(endInput, { target: { value: '192.168.3.255' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('CIDR Blocks (1)')).toBeInTheDocument()
    expect(screen.getByText('192.168.0.0/22 (1,024 addresses)')).toBeInTheDocument()
  })

  it('covers a range that crosses 128.0.0.0 with the minimal block list', () => {
    render(<CidrCalculatorTool />)
    fireEvent.change(screen.getByPlaceholderText('192.168.1.0'), { target: { value: '100.0.0.0' } })
    fireEvent.change(screen.getByPlaceholderText('192.168.1.255'), { target: { value: '200.0.0.0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert to CIDR' }))

    const blocks = Array.from(document.querySelectorAll('.font-mono.text-sm.p-2')).map((row) => row.textContent)
    expect(blocks).toEqual([
      '100.0.0.0/6 (67,108,864 addresses)',
      '104.0.0.0/5 (134,217,728 addresses)',
      '112.0.0.0/4 (268,435,456 addresses)',
      '128.0.0.0/2 (1,073,741,824 addresses)',
      '192.0.0.0/5 (134,217,728 addresses)',
      '200.0.0.0/32 (1 address)',
    ])
  })

  // Split CIDR tests
  it('splits CIDR into smaller subnets', () => {
    render(<CidrCalculatorTool />)
    const splitInput = screen.getByPlaceholderText('10.0.0.0/16')
    const prefixInput = screen.getByPlaceholderText('24')
    const splitButton = screen.getByRole('button', { name: 'Split Subnet' })

    fireEvent.change(splitInput, { target: { value: '192.168.0.0/24' } })
    fireEvent.change(prefixInput, { target: { value: '26' } })
    fireEvent.click(splitButton)

    expect(screen.getByText(/Resulting Subnets/)).toBeInTheDocument()
    // /24 split into /26 gives 4 subnets
    expect(screen.getByText(/192\.168\.0\.0\/26/)).toBeInTheDocument()
  })

  it('shows error when new prefix is smaller or equal', () => {
    render(<CidrCalculatorTool />)
    const splitInput = screen.getByPlaceholderText('10.0.0.0/16')
    const prefixInput = screen.getByPlaceholderText('24')
    const splitButton = screen.getByRole('button', { name: 'Split Subnet' })

    fireEvent.change(splitInput, { target: { value: '192.168.0.0/24' } })
    fireEvent.change(prefixInput, { target: { value: '20' } })
    fireEvent.click(splitButton)

    expect(screen.getByText('Invalid CIDR or prefix. New prefix must be larger than current prefix.')).toBeInTheDocument()
  })

  it('shows error when prefix is invalid', () => {
    render(<CidrCalculatorTool />)
    const splitInput = screen.getByPlaceholderText('10.0.0.0/16')
    const splitButton = screen.getByRole('button', { name: 'Split Subnet' })

    fireEvent.change(splitInput, { target: { value: '192.168.0.0/24' } })
    fireEvent.click(splitButton)

    expect(screen.getByText('Please enter a valid prefix length')).toBeInTheDocument()
  })

  it('resets all fields when reset button is clicked', () => {
    render(<CidrCalculatorTool />)
    const cidrInput = screen.getByPlaceholderText('192.168.1.0/24')
    const convertButton = screen.getByRole('button', { name: 'Convert to Range' })
    const resetButton = screen.getByRole('button', { name: 'Reset All' })

    fireEvent.change(cidrInput, { target: { value: '192.168.1.0/24' } })
    fireEvent.click(convertButton)
    fireEvent.click(resetButton)

    expect(cidrInput).toHaveValue('')
    // After reset, only form labels should exist, not result labels
    expect(screen.getAllByText('Start IP').length).toBe(1)
  })

  it('shows Start IP and End IP labels in result', () => {
    render(<CidrCalculatorTool />)
    const cidrInput = screen.getByPlaceholderText('192.168.1.0/24')
    const convertButton = screen.getByRole('button', { name: 'Convert to Range' })

    fireEvent.change(cidrInput, { target: { value: '10.0.0.0/24' } })
    fireEvent.click(convertButton)

    expect(screen.getAllByText('Start IP').length).toBeGreaterThan(0)
    expect(screen.getAllByText('End IP').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Subnet Mask').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Total Addresses').length).toBeGreaterThan(0)
  })

  it('handles /32 single host CIDR', () => {
    render(<CidrCalculatorTool />)
    const cidrInput = screen.getByPlaceholderText('192.168.1.0/24')
    const convertButton = screen.getByRole('button', { name: 'Convert to Range' })

    fireEvent.change(cidrInput, { target: { value: '192.168.1.100/32' } })
    fireEvent.click(convertButton)

    expect(screen.getAllByText('192.168.1.100').length).toBeGreaterThan(0) // Both start and end
    expect(screen.getAllByText('255.255.255.255').length).toBeGreaterThan(0) // /32 mask
    expect(screen.getAllByText('1').length).toBeGreaterThan(0) // 1 address
  })

  it('handles invalid IP range (start > end)', () => {
    render(<CidrCalculatorTool />)
    const startInput = screen.getByPlaceholderText('192.168.1.0')
    const endInput = screen.getByPlaceholderText('192.168.1.255')
    const convertButton = screen.getByRole('button', { name: 'Convert to CIDR' })

    fireEvent.change(startInput, { target: { value: '192.168.2.0' } })
    fireEvent.change(endInput, { target: { value: '192.168.1.0' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('Invalid IP range')).toBeInTheDocument()
  })

  // The English catalog keeps the queries stable; only the provider locale
  // changes, which is what the number grouping must follow.
  function renderInLocale(locale: string) {
    render(<CidrCalculatorTool />, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
          {children}
        </NextIntlClientProvider>
      ),
    })
    fireEvent.change(screen.getByPlaceholderText('192.168.1.0/24'), { target: { value: '10.0.0.0/10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Convert to Range' }))
  }

  it('groups the total address count with the German page locale', () => {
    renderInLocale('de')
    expect(screen.getByText('4.194.304')).toBeInTheDocument()
  })

  it('groups the total address count with the French page locale', () => {
    renderInLocale('fr')
    // The default normalizer folds U+202F into a plain space; keep it intact.
    expect(
      screen.getByText('4 194 304', { normalizer: getDefaultNormalizer({ collapseWhitespace: false }) }),
    ).toBeInTheDocument()
  })
})
