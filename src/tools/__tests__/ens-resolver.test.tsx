import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { EnsResolverTool } from '../ens-resolver'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EnsResolverTool', () => {
  it('renders without crashing', () => {
    render(<EnsResolverTool />)
    expect(screen.getByText('ENS Name')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Resolve Address' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('shows placeholder text', () => {
    render(<EnsResolverTool />)
    expect(screen.getByPlaceholderText('vitalik.eth')).toBeInTheDocument()
  })

  it('shows error when input is empty', () => {
    render(<EnsResolverTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Resolve Address' }))
    expect(screen.getByText(/Please enter an ENS name/)).toBeInTheDocument()
  })

  it('shows error when ENS name does not end with .eth', () => {
    render(<EnsResolverTool />)
    const input = screen.getByPlaceholderText('vitalik.eth')
    fireEvent.change(input, { target: { value: 'vitalik' } })
    fireEvent.click(screen.getByRole('button', { name: 'Resolve Address' }))
    expect(screen.getByText(/ENS name must end with .eth/)).toBeInTheDocument()
  })

  it('handles input changes', () => {
    render(<EnsResolverTool />)
    const input = screen.getByPlaceholderText('vitalik.eth')
    fireEvent.change(input, { target: { value: 'test.eth' } })
    expect(input).toHaveValue('test.eth')
  })

  it('resets the form', () => {
    render(<EnsResolverTool />)
    const input = screen.getByPlaceholderText('vitalik.eth')
    fireEvent.change(input, { target: { value: 'test.eth' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(input).toHaveValue('')
  })

  it('shows advanced settings toggle', () => {
    render(<EnsResolverTool />)
    expect(screen.getByRole('button', { name: /Advanced Settings/ })).toBeInTheDocument()
  })

  it('toggles advanced settings', () => {
    render(<EnsResolverTool />)
    const advancedButton = screen.getByRole('button', { name: /Advanced Settings/ })
    fireEvent.click(advancedButton)
    expect(screen.getByText('Custom RPC URL (optional)')).toBeInTheDocument()
  })

  it('shows live data info box', () => {
    render(<EnsResolverTool />)
    expect(screen.getByText(/Live Data:/)).toBeInTheDocument()
  })

  it('treats a whitespace-only name as empty', () => {
    render(<EnsResolverTool />)
    fireEvent.change(screen.getByPlaceholderText('vitalik.eth'), { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Resolve Address' }))
    expect(screen.getByText(/Please enter an ENS name/)).toBeInTheDocument()
  })

  it('normalizes an upper-case name before the .eth check and the request', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    render(<EnsResolverTool />)
    fireEvent.change(screen.getByPlaceholderText('vitalik.eth'), { target: { value: ' VITALIK.ETH ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Resolve Address' }))
    await waitFor(() =>
      expect(screen.getByDisplayValue('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045')).toBeInTheDocument(),
    )
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/ens',
      expect.objectContaining({ body: JSON.stringify({ ensName: 'vitalik.eth' }) }),
    )
  })

  it('shows a clear error for a name that fails ENSIP-15 normalization', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<EnsResolverTool />)
    fireEvent.change(screen.getByPlaceholderText('vitalik.eth'), { target: { value: 'a_b.eth' } })
    fireEvent.click(screen.getByRole('button', { name: 'Resolve Address' }))
    expect(screen.getByText(/Invalid ENS name, it fails ENSIP-15 normalization/)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
