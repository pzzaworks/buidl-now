import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AccessControlVisualizerTool } from '../access-control-visualizer'
import { analyzeAbi, parseAbiJson, AccessControlInputError } from '@/lib/web3/access-control'

// Every result quoted in src/guides/en/access-control-visualizer.tsx.

const fn = (name: string, inputs: [string, string][] = [], stateMutability = 'nonpayable') => ({
  type: 'function',
  name,
  stateMutability,
  inputs: inputs.map(([type, inputName]) => ({ type, name: inputName })),
  outputs: [],
})

const ownableAbi = [
  fn('owner', [], 'view'),
  fn('transferOwnership', [['address', 'newOwner']]),
  fn('renounceOwnership'),
  fn('mint', [['address', 'to'], ['uint256', 'amount']]),
  fn('setFee', [['uint256', 'fee']]),
  fn('withdraw'),
]

const accessControlAbi = [
  fn('hasRole', [['bytes32', 'role'], ['address', 'account']], 'view'),
  fn('getRoleAdmin', [['bytes32', 'role']], 'view'),
  fn('grantRole', [['bytes32', 'role'], ['address', 'account']]),
  fn('revokeRole', [['bytes32', 'role'], ['address', 'account']]),
  fn('renounceRole', [['bytes32', 'role'], ['address', 'callerConfirmation']]),
  fn('MINTER_ROLE', [], 'view'),
  fn('PAUSER_ROLE', [], 'view'),
  fn('mint', [['address', 'to'], ['uint256', 'amount']]),
  fn('pause'),
  fn('unpause'),
  fn('transfer', [['address', 'to'], ['uint256', 'value']]),
]

describe('access control visualizer guide examples', () => {
  it('analyzes an Ownable ABI in the page', async () => {
    render(<AccessControlVisualizerTool />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: JSON.stringify(ownableAbi) } })
    fireEvent.click(screen.getByRole('button', { name: 'Analyze Access Control' }))
    await waitFor(() => expect(screen.getByText('Access Control Type')).toBeInTheDocument())
    const text = document.body.textContent ?? ''
    expect(text).toContain('Access Control TypeOwnable')
    expect(text).toContain('Single-step ownership transfer detected - consider using two-step transfer')
    expect(text).toContain("renounceOwnership() present - ensure it's intentional to allow abandoning the contract")
    expect(text).toContain('transferOwnership()setFee()withdraw()')
  })

  it('groups an Ownable contract by owner and conventional role names', () => {
    const result = analyzeAbi(parseAbiJson(JSON.stringify(ownableAbi)))
    expect(result.roles.map((role) => [role.name, role.functions, role.adminRole])).toEqual([
      ['OWNER', ['transferOwnership', 'renounceOwnership'], undefined],
      ['MINTER_ROLE', ['mint'], undefined],
    ])
  })

  it('builds a role hierarchy for an AccessControl ABI', () => {
    const result = analyzeAbi(parseAbiJson(JSON.stringify(accessControlAbi)))
    expect(result.type).toBe('AccessControl')
    expect(result.hierarchy).toEqual([
      { role: 'MINTER_ROLE', admin: 'DEFAULT_ADMIN_ROLE', level: 1 },
      { role: 'PAUSER_ROLE', admin: 'DEFAULT_ADMIN_ROLE', level: 1 },
      { role: 'ROLE_BASED_ACCESS', admin: 'None', level: 0 },
      { role: 'DEFAULT_ADMIN_ROLE', admin: 'None', level: 0 },
    ])
    expect(result.roles.find((role) => role.name === 'PAUSER_ROLE')?.functions).toEqual(['pause', 'unpause'])
    expect(result.warnings).toEqual([])
    expect(result.publicAdminFunctions).toEqual(['grantRole', 'revokeRole', 'transfer'])
  })

  it('warns about missing access control when privileged functions have no owner or roles', () => {
    const noAccessControl = [{ key: 'warningNoAccessControl' }]
    const mintOnly = analyzeAbi(parseAbiJson(JSON.stringify([fn('mint', [['address', 'to'], ['uint256', 'amount']])])))
    expect(mintOnly.type).toBe('Unknown')
    expect(mintOnly.roles.map((role) => role.name)).toEqual(['MINTER_ROLE'])
    expect(mintOnly.warnings).toEqual(noAccessControl)
    for (const name of ['pause', 'upgradeTo', 'withdraw']) {
      expect(analyzeAbi(parseAbiJson(JSON.stringify([fn(name)]))).warnings).toEqual(noAccessControl)
    }
    // A privileged-looking burn(address,uint256) is flagged too.
    const burnAny = analyzeAbi(parseAbiJson(JSON.stringify([fn('burn', [['address', 'from'], ['uint256', 'amount']])])))
    expect(burnAny.warnings).toEqual(noAccessControl)
  })

  it('does not warn when an owner, roles or a self-service burn are present', () => {
    const mint = fn('mint', [['address', 'to'], ['uint256', 'amount']])
    expect(analyzeAbi(parseAbiJson(JSON.stringify(ownableAbi)))).toMatchObject({ type: 'Ownable' })
    expect(analyzeAbi(parseAbiJson(JSON.stringify(ownableAbi))).warnings).not.toContainEqual({ key: 'warningNoAccessControl' })
    expect(analyzeAbi(parseAbiJson(JSON.stringify(accessControlAbi))).warnings).toEqual([])
    for (const extra of [
      fn('owner', [], 'view'),
      fn('hasRole', [['bytes32', 'role'], ['address', 'account']], 'view'),
      fn('isMinter', [['address', 'account']], 'view'),
    ]) {
      expect(analyzeAbi(parseAbiJson(JSON.stringify([mint, extra]))).warnings).toEqual([])
    }
    // ERC20Burnable: burn(uint256) and burnFrom(address,uint256) burn the caller's own or approved tokens.
    const burnable = [fn('burn', [['uint256', 'amount']]), fn('burnFrom', [['address', 'account'], ['uint256', 'amount']])]
    expect(analyzeAbi(parseAbiJson(JSON.stringify(burnable))).warnings).toEqual([])
  })

  it('shows the missing access control warning in the page', async () => {
    render(<AccessControlVisualizerTool />)
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: JSON.stringify([fn('mint', [['address', 'to'], ['uint256', 'amount']]), fn('withdraw')]) },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Analyze Access Control' }))
    await waitFor(() => expect(screen.getByText('Privileged functions detected but no access control found')).toBeInTheDocument())
  })

  it('needs a bare ABI array, not a whole artifact', () => {
    expect(() => parseAbiJson('{"abi": []}')).toThrow(AccessControlInputError)
  })
})
