import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import { SafeBatchBuilderTool } from '../safe-batch-builder'
import {
  calculateSafeBatchChecksum,
  serializeForChecksum,
  type ChecksumJson,
} from '@/lib/web3/safe-batch'

const ALICE = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'

function card(index: number) {
  const heading = screen.getByText(`Transaction #${index}`)
  const box = heading.closest('div.p-4')
  if (!(box instanceof HTMLElement)) throw new Error(`card ${index} not found`)
  const inputs = box.querySelectorAll('input')
  const textarea = box.querySelector('textarea')
  if (inputs.length < 2 || !textarea) throw new Error(`card ${index} fields not found`)
  return { to: inputs[0], value: inputs[1], data: textarea }
}

function fill(index: number, to: string, value = '0', data = '0x') {
  const fields = card(index)
  fireEvent.change(fields.to, { target: { value: to } })
  fireEvent.change(fields.value, { target: { value } })
  fireEvent.change(fields.data, { target: { value: data } })
}

function generate() {
  fireEvent.click(screen.getByRole('button', { name: 'Generate Batch' }))
}

async function output(): Promise<string> {
  const writeText = vi.mocked(navigator.clipboard.writeText)
  writeText.mockClear()
  await act(async () => {
    fireEvent.click(screen.getByTitle(/^(Copy to clipboard|Copied!)$/))
  })
  return String(writeText.mock.calls[0]?.[0] ?? '')
}

// The fixture of safe-global/safe-react-apps apps/tx-builder/src/lib/checksum.test.js,
// whose expected checksum the app's own test asserts. Note meta.checksum is ''
// there when the checksum is computed, and some transactions omit data.
const upstreamFixture = {
  version: '1.0',
  chainId: '4',
  createdAt: 1646321521061,
  meta: {
    name: 'test batch file',
    txBuilderVersion: '1.4.0',
    checksum: '',
    createdFromSafeAddress: '0xDF8a1Ce35c9a6ACE153B4e0767942f1E2291a1Aa',
    createdFromOwnerAddress: '0x49d4450977E2c95362C13D3a31a09311E0Ea26A6',
  },
  transactions: [
    {
      to: '0x49d4450977E2c95362C13D3a31a09311E0Ea26A6',
      value: '0',
      contractMethod: {
        inputs: [{ internalType: 'address', name: 'paramAddress', type: 'address' }],
        name: 'testAddress',
        payable: false,
      },
      contractInputsValues: { paramAddress: '0x49d4450977E2c95362C13D3a31a09311E0Ea26A6' },
    },
    {
      to: '0x49d4450977E2c95362C13D3a31a09311E0Ea26A6',
      value: '0',
      contractMethod: {
        inputs: [{ internalType: 'bool', name: 'paramBool', type: 'bool' }],
        name: 'testBool',
        payable: false,
      },
      contractInputsValues: { paramAddress: '', paramBool: 'false' },
    },
    {
      to: '0x49d4450977E2c95362C13D3a31a09311E0Ea26A6',
      value: '2000000000000000000',
      data: '0x42f4579000000000000000000000000049d4450977e2c95362c13d3a31a09311e0ea26a6',
    },
  ],
}
const UPSTREAM_CHECKSUM = '0x4ecbfd364aa6759983915644e73f8bd411e85a2dc306f252a387c2728c4db64c'

/** The import check of the app (validateChecksum): drop meta.checksum, recompute, compare. */
function importValidates(fileText: string): boolean {
  const parsed: { meta: { checksum?: string; [key: string]: ChecksumJson }; [key: string]: ChecksumJson } =
    JSON.parse(fileText)
  const { checksum, ...metaWithoutChecksum } = parsed.meta
  return calculateSafeBatchChecksum({ ...parsed, meta: metaWithoutChecksum }) === checksum
}

afterEach(() => {
  vi.useRealTimers()
})

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(blob)
  })
}

describe('Safe Transaction Builder checksum', () => {
  it('reproduces the checksum of the upstream test fixture', () => {
    expect(calculateSafeBatchChecksum(upstreamFixture)).toBe(UPSTREAM_CHECKSUM)
  })

  it('ignores key order and meta.name, like the app', () => {
    const reordered = {
      transactions: upstreamFixture.transactions,
      meta: { ...upstreamFixture.meta, name: 'renamed' },
      createdAt: upstreamFixture.createdAt,
      chainId: upstreamFixture.chainId,
      version: upstreamFixture.version,
    }
    expect(calculateSafeBatchChecksum(reordered)).toBe(UPSTREAM_CHECKSUM)
  })

  it('changes when the transaction order changes', () => {
    const reversed = { ...upstreamFixture, transactions: [...upstreamFixture.transactions].reverse() }
    expect(calculateSafeBatchChecksum(reversed)).not.toBe(UPSTREAM_CHECKSUM)
  })

  it('serialises like serializeJSONObject (sorted keys, trailing commas, undefined as null)', () => {
    expect(serializeForChecksum({ b: 1, a: [true, null, undefined], c: { x: 'y' } })).toBe(
      '{["a","b","c"][true,null,null],1,{["x"]"y",},}',
    )
  })
})

describe('SafeBatchBuilderTool', () => {
  it('renders without crashing', () => {
    render(<SafeBatchBuilderTool />)
    expect(screen.getByText('Transaction #1')).toBeInTheDocument()
    expect(screen.getByText('To Address')).toBeInTheDocument()
    expect(screen.getByText('Value (in Wei)')).toBeInTheDocument()
    expect(screen.getByText('Data (Hex)')).toBeInTheDocument()
    expect(screen.getByLabelText('Network')).toHaveValue('1')
  })

  it('has no Call/DelegateCall option (the file format has no operation field)', () => {
    render(<SafeBatchBuilderTool />)
    expect(screen.queryByRole('button', { name: /delegatecall/i })).toBeNull()
    expect(screen.queryByText('Operation')).toBeNull()
  })

  it('adds and removes transactions, but never the last one', () => {
    render(<SafeBatchBuilderTool />)
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    expect(screen.getByText('Transaction #2')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: /remove/i })[0])
    expect(screen.queryByText('Transaction #2')).toBeNull()
  })

  it('writes the Transaction Builder format with a checksum the import accepts', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(1767225600000)
    render(<SafeBatchBuilderTool />)
    fill(1, ALICE, '10000000000000000')
    generate()
    const text = await output()
    const batch = JSON.parse(text)
    expect(Object.keys(batch)).toEqual(['version', 'chainId', 'createdAt', 'meta', 'transactions'])
    expect(Object.keys(batch.meta)).toEqual([
      'name',
      'description',
      'txBuilderVersion',
      'createdFromSafeAddress',
      'createdFromOwnerAddress',
      'checksum',
    ])
    expect(batch.transactions).toEqual([
      { to: ALICE, value: '10000000000000000', data: '0x', contractMethod: null, contractInputsValues: null },
    ])
    expect(text).not.toContain('operation')
    expect(batch.chainId).toBe('1')
    expect(batch.createdAt).toBe(1767225600000)
    expect(importValidates(text)).toBe(true)
    // Any edit of a checksummed field is detected, like the app's warning.
    expect(importValidates(text.replace('"10000000000000000"', '"10000000000000001"'))).toBe(false)
  })

  it('uses the selected network as chainId', async () => {
    render(<SafeBatchBuilderTool />)
    fireEvent.change(screen.getByLabelText('Network'), { target: { value: '8453' } })
    fill(1, ALICE)
    generate()
    const text = await output()
    expect(JSON.parse(text).chainId).toBe('8453')
    expect(importValidates(text)).toBe(true)
  })

  it('accepts a custom chain ID and rejects invalid ones', async () => {
    render(<SafeBatchBuilderTool />)
    fireEvent.change(screen.getByLabelText('Network'), { target: { value: 'custom' } })
    fill(1, ALICE)
    for (const bad of ['', '0', '-1', '1.5', '0x1', '01']) {
      fireEvent.change(screen.getByLabelText('Chain ID'), { target: { value: bad } })
      generate()
      expect(screen.getByRole('alert')).toHaveTextContent(`Invalid chain ID: ${bad}. Enter a positive whole number, e.g. 11155111`)
    }
    fireEvent.change(screen.getByLabelText('Chain ID'), { target: { value: '7777777' } })
    generate()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(JSON.parse(await output()).chainId).toBe('7777777')
  })

  it('rejects values that are not whole wei amounts', () => {
    render(<SafeBatchBuilderTool />)
    for (const bad of ['1e18', '0.5', '-1', '1,000', '1_000', '0x10', '01', (2n ** 256n).toString()]) {
      fill(1, ALICE, bad)
      generate()
      expect(screen.getByRole('alert')).toHaveTextContent(`Invalid value: ${bad}`)
    }
    fill(1, ALICE, (2n ** 256n - 1n).toString())
    generate()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('rejects data that is not even-length hex', () => {
    render(<SafeBatchBuilderTool />)
    for (const bad of ['invalid', 'a9059cbb', '0xzz', '0xabc', '0x 12']) {
      fill(1, ALICE, '0', bad)
      generate()
      expect(screen.getByRole('alert')).toHaveTextContent(`Data must be 0x followed by an even number of hex digits: ${bad}`)
    }
  })

  it('rejects bad addresses, including a wrong checksum', () => {
    render(<SafeBatchBuilderTool />)
    generate()
    expect(screen.getByRole('alert')).toHaveTextContent("All transactions must have a 'to' address")
    for (const bad of ['invalid-address', '0x1234', '0x70997970c51812dc3a010c7d01b50e0d17dc79C8']) {
      fill(1, bad)
      generate()
      expect(screen.getByRole('alert')).toHaveTextContent(`Invalid address: ${bad}`)
    }
    fill(1, ALICE.toLowerCase())
    generate()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  describe('download', () => {
    // jsdom has no object URLs and does not navigate on click; record both.
    const { createObjectURL, revokeObjectURL } = URL
    let blobs: Blob[]
    let downloads: string[]
    let revoked: string[]

    beforeEach(() => {
      blobs = []
      downloads = []
      revoked = []
      URL.createObjectURL = (blob: Blob) => {
        blobs.push(blob)
        return 'blob:batch'
      }
      URL.revokeObjectURL = (url: string) => {
        revoked.push(url)
      }
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        downloads.push(this.download)
      })
    })

    afterEach(() => {
      URL.createObjectURL = createObjectURL
      URL.revokeObjectURL = revokeObjectURL
      vi.restoreAllMocks()
    })

    it('downloads the JSON as safe-batch-<chainId>.json', async () => {
      render(<SafeBatchBuilderTool />)
      fireEvent.change(screen.getByLabelText('Network'), { target: { value: '11155111' } })
      fill(1, ALICE)
      generate()
      const shown = await output()
      fireEvent.click(screen.getByRole('button', { name: 'Download JSON File' }))
      expect(downloads).toEqual(['safe-batch-11155111.json'])
      expect(blobs).toHaveLength(1)
      expect(blobs[0].type).toBe('application/json')
      expect(await readBlob(blobs[0])).toBe(shown)
      // The object URL is released right after the download starts.
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
      expect(revoked).toEqual(['blob:batch'])
    })
  })

  it('describes the file import in the how-to', () => {
    render(<SafeBatchBuilderTool />)
    fill(1, ALICE)
    generate()
    expect(screen.getByText(/how to use with safe ui/i)).toBeInTheDocument()
    expect(screen.getByText('Drag and drop the file onto the Transaction Builder, or click the drop area to choose it')).toBeInTheDocument()
    expect(screen.queryByText(/paste/i)).toBeNull()
  })

  it('handles reset correctly', () => {
    render(<SafeBatchBuilderTool />)
    fireEvent.change(screen.getByLabelText('Network'), { target: { value: '137' } })
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    expect(screen.getByText('Transaction #3')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^reset$/i }))
    expect(screen.queryByText('Transaction #2')).toBeNull()
    expect(screen.getByText('Transaction #1')).toBeInTheDocument()
    expect(screen.getByLabelText('Network')).toHaveValue('1')
  })
})
