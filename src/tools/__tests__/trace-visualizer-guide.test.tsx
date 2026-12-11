import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { TraceVisualizerTool } from '../trace-visualizer'

// The statistics, node labels and messages quoted in src/guides/en/trace-visualizer.tsx.

// A callTracer result: the root CALL used 50000 gas in total, which already
// includes the gas of its three nested frames.
const sampleTrace = {
  type: 'CALL',
  from: '0x1111111111111111111111111111111111111111',
  to: '0x2222222222222222222222222222222222222222',
  value: '0xde0b6b3a7640000',
  gas: '0x30d40',
  gasUsed: '0xc350',
  input: '0xa9059cbb0000000000000000000000003333333333333333333333333333333333333333',
  output: '0x',
  calls: [
    {
      type: 'STATICCALL',
      from: '0x2222222222222222222222222222222222222222',
      to: '0x4444444444444444444444444444444444444444',
      gas: '0x2710',
      gasUsed: '0xa28',
      input: '0x70a082310000000000000000000000002222222222222222222222222222222222222222',
      output: '0x0000000000000000000000000000000000000000000000000000000000000064',
    },
    {
      type: 'DELEGATECALL',
      from: '0x2222222222222222222222222222222222222222',
      to: '0x5555555555555555555555555555555555555555',
      gas: '0x7530',
      gasUsed: '0x2710',
      input: '0x12345678',
      calls: [
        {
          type: 'CALL',
          from: '0x2222222222222222222222222222222222222222',
          to: '0x4444444444444444444444444444444444444444',
          value: '0x0',
          gas: '0x2710',
          gasUsed: '0x1388',
          input: '0x23b872dd',
          error: 'execution reverted',
        },
      ],
    },
  ],
}

function parse(json: string) {
  fireEvent.change(screen.getByPlaceholderText(/{"type":"CALL"/), { target: { value: json } })
  fireEvent.click(screen.getByRole('button', { name: 'Parse & Visualize' }))
}

function stat(label: string): string {
  return screen.getByText(label, { exact: true }).nextElementSibling?.textContent ?? ''
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Trace visualizer guide examples', () => {
  it('computes the statistics, summing gasUsed over every frame', () => {
    render(<TraceVisualizerTool />)
    parse(JSON.stringify(sampleTrace))
    expect(stat('Total Calls')).toBe('4')
    expect(stat('Max Depth')).toBe('2')
    // 50000 + 2600 + 10000 + 5000: nested gas is counted twice.
    expect(stat('Total Gas')).toBe('67,600')
  })

  it('labels each node with its type, selector, gas, raw value and error', () => {
    render(<TraceVisualizerTool />)
    parse(JSON.stringify(sampleTrace))
    expect(screen.getByText('0xa9059cbb')).toBeInTheDocument()
    expect(screen.getByText('0x70a08231')).toBeInTheDocument()
    expect(screen.getByText('50000 / 200000')).toBeInTheDocument()
    expect(screen.getByText('0xde0b6b3a7640000')).toBeInTheDocument()
    expect(screen.getAllByText('0x111111...111111').length).toBe(1)
    expect(screen.getByText('Error: execution reverted')).toBeInTheDocument()
    expect(screen.getAllByText('FAILED').length).toBeGreaterThan(0)
  })

  it('shows the parser message for invalid JSON and asks for input when empty', () => {
    render(<TraceVisualizerTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Parse & Visualize' }))
    expect(screen.getByText('Error: Please enter trace JSON')).toBeInTheDocument()
    parse('{"type":"CALL",}')
    expect(screen.getByText(/^Error: Expected double-quoted property name in JSON/)).toBeInTheDocument()
  })

  it('posts debug_traceTransaction with the callTracer and reports RPC errors', async () => {
    const fetchMock = vi.fn(async () => ({
      json: async () => ({ jsonrpc: '2.0', id: 1, error: { code: -32601, message: 'the method debug_traceTransaction does not exist/is not available' } }),
    }))
    vi.stubGlobal('fetch', fetchMock)
    render(<TraceVisualizerTool />)
    fireEvent.click(screen.getAllByText('Transaction Hash')[0])
    fireEvent.change(screen.getByPlaceholderText('0x...'), { target: { value: '0xabc' } })
    fireEvent.change(screen.getByPlaceholderText(/alchemy/), { target: { value: 'https://rpc.example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Fetch & Visualize' }))
    await waitFor(() =>
      expect(
        screen.getByText('Error: RPC Error: the method debug_traceTransaction does not exist/is not available'),
      ).toBeInTheDocument(),
    )
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://rpc.example.com')
    expect(JSON.parse(String(init.body))).toEqual({
      jsonrpc: '2.0',
      method: 'debug_traceTransaction',
      params: ['0xabc', { tracer: 'callTracer' }],
      id: 1,
    })
  })

  it('clears a fetched tree when Refresh is pressed in Transaction Hash mode', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ jsonrpc: '2.0', id: 1, result: sampleTrace }) })))
    render(<TraceVisualizerTool />)
    fireEvent.click(screen.getAllByText('Transaction Hash')[0])
    fireEvent.change(screen.getByPlaceholderText('0x...'), { target: { value: '0xabc' } })
    fireEvent.change(screen.getByPlaceholderText(/alchemy/), { target: { value: 'https://rpc.example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Fetch & Visualize' }))
    await waitFor(() => expect(screen.getByText('Total Calls')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(screen.queryByText('Total Calls')).not.toBeInTheDocument()
  })
})
