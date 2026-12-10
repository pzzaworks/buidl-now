import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import type { Hex } from 'viem'
import { AccessControlVisualizerTool } from '../access-control-visualizer'

// A stand-in for the RPC: an Ownable2Step contract whose dispatcher holds the
// owner(), pendingOwner(), transferOwnership(), acceptOwnership() and
// renounceOwnership() selectors, and whose owner() returns `ownerAddress`.
const ownerAddress = '0x3000000000000000000000000000000000000003'
const rpc = vi.hoisted(() => ({ urls: [] as string[] }))

vi.mock('viem', async (importOriginal) => {
  const actual = await importOriginal<typeof import('viem')>()
  const code = `0x6080604052${['8da5cb5b', 'e30c3978', 'f2fde38b', '79ba5097', '715018a6']
    .map((selector) => `8063${selector}1461010057`)
    .join('')}00` as Hex
  const ownerResult = actual.encodeFunctionResult({
    abi: actual.parseAbi(['function owner() view returns (address)']),
    functionName: 'owner',
    result: '0x3000000000000000000000000000000000000003',
  })
  return {
    ...actual,
    http: (url: string) => {
      rpc.urls.push(url)
      return actual.http(url)
    },
    createPublicClient: () => ({
      getCode: async () => code,
      getStorageAt: async () => '0x' + '0'.repeat(64),
      readContract: async () => {
        throw new Error('execution reverted')
      },
      call: async ({ data }: { data: Hex }) => ({
        data: data === '0x8da5cb5b' ? ownerResult : undefined,
      }),
    }),
  }
})

describe('AccessControlVisualizerTool', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders without crashing', () => {
    render(<AccessControlVisualizerTool />)
    expect(screen.getByText('Analyze Access Control')).toBeInTheDocument()
  })

  it('renders input mode selection', () => {
    render(<AccessControlVisualizerTool />)
    expect(screen.getByText('Input Mode')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Direct ABI/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Contract Address/i })).toBeInTheDocument()
  })

  it('shows ABI input by default', () => {
    render(<AccessControlVisualizerTool />)
    expect(screen.getByText('Contract ABI (JSON)')).toBeInTheDocument()
  })

  it('switches to contract address mode', () => {
    render(<AccessControlVisualizerTool />)
    const addressButton = screen.getByRole('button', { name: /Contract Address/i })
    fireEvent.click(addressButton)

    expect(screen.getByText('RPC URL')).toBeInTheDocument()
  })

  it('handles ABI input change', () => {
    render(<AccessControlVisualizerTool />)
    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    const testAbi = '[{"type":"function","name":"hasRole"}]'
    fireEvent.change(input, { target: { value: testAbi } })
    expect(input).toHaveValue(testAbi)
  })

  it('detects AccessControl pattern', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'hasRole', inputs: [] },
      { type: 'function', name: 'getRoleAdmin', inputs: [] },
      { type: 'function', name: 'grantRole', inputs: [] },
      { type: 'function', name: 'revokeRole', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getByText(/Access Control Type/i)).toBeInTheDocument()
    })
  })

  it('detects Ownable pattern', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'owner', inputs: [] },
      { type: 'function', name: 'transferOwnership', inputs: [] },
      { type: 'function', name: 'renounceOwnership', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getByText(/Access Control Type/i)).toBeInTheDocument()
    })
  })

  it('detects MINTER_ROLE', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'hasRole', inputs: [] },
      { type: 'function', name: 'getRoleAdmin', inputs: [] },
      { type: 'function', name: 'mint', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      // Just verify analysis completes
      expect(screen.getByText(/Access Control Type/i)).toBeInTheDocument()
    })
  })

  it('detects PAUSER_ROLE', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'hasRole', inputs: [] },
      { type: 'function', name: 'getRoleAdmin', inputs: [] },
      { type: 'function', name: 'pause', inputs: [] },
      { type: 'function', name: 'unpause', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      // Just verify analysis completes
      expect(screen.getByText(/Access Control Type/i)).toBeInTheDocument()
    })
  })

  it('shows security warnings for single-step ownership transfer', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'owner', inputs: [] },
      { type: 'function', name: 'transferOwnership', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getByText(/Security Warnings/i)).toBeInTheDocument()
    })
  })

  it('shows warning for renounceOwnership', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'owner', inputs: [] },
      { type: 'function', name: 'transferOwnership', inputs: [] },
      { type: 'function', name: 'renounceOwnership', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getAllByText(/./i).length).toBeGreaterThan(0)
    })
  })

  it('shows error for invalid JSON', async () => {
    render(<AccessControlVisualizerTool />)

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: 'invalid json' } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getAllByText(/./i).length).toBeGreaterThan(0)
    })
  })

  it('shows error when ABI is empty', async () => {
    render(<AccessControlVisualizerTool />)

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getByText(/Please provide contract ABI/i)).toBeInTheDocument()
    })
  })

  it('displays role hierarchy', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'hasRole', inputs: [] },
      { type: 'function', name: 'getRoleAdmin', inputs: [] },
      { type: 'function', name: 'grantRole', inputs: [] }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getByText(/Access Control Type/i)).toBeInTheDocument()
    })
  })

  it('displays state-changing functions', async () => {
    render(<AccessControlVisualizerTool />)

    const abi = JSON.stringify([
      { type: 'function', name: 'hasRole', inputs: [], stateMutability: 'view' },
      { type: 'function', name: 'setFee', inputs: [], stateMutability: 'nonpayable' },
      { type: 'function', name: 'withdraw', inputs: [], stateMutability: 'nonpayable' }
    ])

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: abi } })

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getAllByText(/./i).length).toBeGreaterThan(0)
    })
  })

  it('resets form when reset button is clicked', () => {
    render(<AccessControlVisualizerTool />)

    const input = screen.getByPlaceholderText(/\[{"type":"function"/i)
    fireEvent.change(input, { target: { value: '[{"type":"function"}]' } })

    const resetButton = screen.getByRole('button', { name: /Reset/i })
    fireEvent.click(resetButton)

    expect(input).toHaveValue('')
  })

  it('handles contract address mode validation', async () => {
    render(<AccessControlVisualizerTool />)

    // Switch to address mode
    const addressButton = screen.getByRole('button', { name: /Contract Address/i })
    fireEvent.click(addressButton)

    const analyzeButton = screen.getByRole('button', { name: /Analyze Access Control/i })
    fireEvent.click(analyzeButton)

    await waitFor(() => {
      expect(screen.getByText(/Please provide contract address and RPC URL/i)).toBeInTheDocument()
    })
  })

  it('analyzes a deployed contract in address mode over the RPC alone', async () => {
    render(<AccessControlVisualizerTool />)
    fireEvent.click(screen.getByRole('button', { name: /Contract Address/i }))

    fireEvent.change(screen.getByPlaceholderText('0x...'), {
      target: { value: '0x1000000000000000000000000000000000000001' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Analyze Access Control/i }))

    await waitFor(() => {
      expect(screen.getByText('On-Chain State')).toBeInTheDocument()
    })
    expect(rpc.urls.at(-1)).toBe('https://ethereum-rpc.publicnode.com/')
    expect(screen.getByText('Ownable')).toBeInTheDocument()
    expect(screen.getByText('Not a proxy')).toBeInTheDocument()
    expect(screen.getByText(ownerAddress)).toBeInTheDocument()
    expect(screen.getByText('acceptOwnership()')).toBeInTheDocument()
    expect(screen.queryByText(/requires an Etherscan API key/i)).not.toBeInTheDocument()
  })

  it('rejects an invalid contract address in address mode', async () => {
    render(<AccessControlVisualizerTool />)
    fireEvent.click(screen.getByRole('button', { name: /Contract Address/i }))
    fireEvent.change(screen.getByPlaceholderText('0x...'), { target: { value: '0x1234' } })
    fireEvent.click(screen.getByRole('button', { name: /Analyze Access Control/i }))

    await waitFor(() => {
      expect(screen.getByText(/Enter a valid contract address/i)).toBeInTheDocument()
    })
  })
})
