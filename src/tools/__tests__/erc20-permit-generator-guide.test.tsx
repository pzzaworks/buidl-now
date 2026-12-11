import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Erc20PermitGeneratorTool } from '../erc20-permit-generator'
import { buildPermitTypedData, hashPermit, type PermitInput } from '@/lib/web3/permit'

// Every hash and error message quoted in src/guides/en/erc20-permit-generator.tsx.

const usdcExample: PermitInput = {
  name: 'USD Coin',
  version: '2',
  chainId: '1',
  verifyingContract: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  owner: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  spender: '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  value: '1000000000',
  nonce: '0',
  deadline: '1893456000',
}

const domainSeparator = (input: PermitInput) => hashPermit(buildPermitTypedData(input)).domainSeparator

describe('ERC-20 permit guide examples', () => {
  it('produces the USDC example hashes shown in the guide', () => {
    const hashes = hashPermit(buildPermitTypedData(usdcExample))
    expect(hashes.typeHash).toBe('0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9')
    expect(hashes.domainSeparator).toBe('0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335')
    expect(hashes.structHash).toBe('0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d')
    expect(hashes.digest).toBe('0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830')
  })

  it('changes the domain separator for a wrong version, name or chain', () => {
    expect(domainSeparator({ ...usdcExample, version: '1' })).toBe(
      '0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717',
    )
    expect(domainSeparator({ ...usdcExample, name: 'USDC' })).toBe(
      '0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5',
    )
    expect(domainSeparator({ ...usdcExample, chainId: '8453' })).toBe(
      '0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11',
    )
  })

  it('shows the example digest in the tool after Load USDC example', () => {
    render(<Erc20PermitGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load USDC example' }))
    expect(screen.getByDisplayValue('0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830')).toBeInTheDocument()
    expect(screen.getByDisplayValue('0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d')).toBeInTheDocument()
  })

  it('names the failing field in the error messages quoted in the guide', () => {
    render(<Erc20PermitGeneratorTool />)
    const setField = (placeholder: string, index: number, value: string) => {
      const inputs = screen.getAllByPlaceholderText(placeholder)
      fireEvent.change(inputs[index], { target: { value } })
    }
    const build = () => fireEvent.click(screen.getByRole('button', { name: 'Build Typed Data and Digest' }))

    fireEvent.click(screen.getByRole('button', { name: 'Load USDC example' }))
    // Spender is the third "0x..." field (token, owner, spender).
    setField('0x...', 2, '0x1234')
    build()
    expect(
      screen.getByText(
        'Spender Address: enter a valid address (0x followed by 40 hex digits, with a correct checksum if mixed case).',
      ),
    ).toBeInTheDocument()

    setField('0x...', 2, usdcExample.spender)
    setField('1000000000000000000', 0, '1.5')
    build()
    expect(screen.getByText('Value (raw units): enter a whole number from 0 to 2^256 - 1.')).toBeInTheDocument()

    setField('1000000000000000000', 0, '1000000000')
    setField('1', 1, '0')
    build()
    expect(screen.getByText('Chain ID: enter a positive whole number, such as 1 for Ethereum.')).toBeInTheDocument()
  })

  it('checksums a lower-case address and rejects a broken checksum', () => {
    expect(buildPermitTypedData({ ...usdcExample, owner: usdcExample.owner.toLowerCase() }).message.owner).toBe(
      usdcExample.owner,
    )
    expect(() => buildPermitTypedData({ ...usdcExample, owner: '0xD8dA6BF26964aF9D7eEd9e03E53415D37aA96045' })).toThrow()
  })
})
