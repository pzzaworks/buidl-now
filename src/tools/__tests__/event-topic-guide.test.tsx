import { describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  encodeAbiParameters,
  encodeEventTopics,
  keccak256,
  pad,
  parseAbi,
  parseAbiParameters,
  stringToBytes,
  toEventSelector,
} from 'viem'
import { EventTopicTool } from '../event-topic'

// Every topic quoted in src/guides/en/event-topic.tsx, produced by typing the
// signature into the real component and reading its output fields.

type Output = { canonical: string; topic: string; error: string | null }

function run(signature: string): Output {
  render(<EventTopicTool />)
  fireEvent.change(screen.getByPlaceholderText('Transfer(address,address,uint256)'), {
    target: { value: signature },
  })
  const field = (label: string) =>
    (screen.getByText(label).parentElement?.querySelector('input') as HTMLInputElement).value
  const out = {
    canonical: field('Canonical signature'),
    topic: field('Event Topic (Topic0 - 32 bytes)'),
    error: screen.queryByRole('alert')?.textContent ?? null,
  }
  cleanup()
  return out
}

const topicOf = (signature: string) => run(signature).topic

const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
const from = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
const to = '0x1111111111111111111111111111111111111111'

describe('event topic guide: the tool UI', () => {
  it('shows the labels and buttons the guide names', () => {
    render(<EventTopicTool />)
    expect(screen.getByText('Event Signature')).toBeInTheDocument()
    expect(screen.getByText('Canonical signature')).toBeInTheDocument()
    expect(screen.getByText('Event Topic (Topic0 - 32 bytes)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Calculate' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('shows an error instead of a topic for input it cannot parse', () => {
    expect(run('Transfer')).toEqual({
      canonical: '',
      topic: '',
      error:
        'Not a valid event signature. Use a form like Transfer(address,address,uint256) or event Transfer(address indexed from, address indexed to, uint256 value).',
    })
  })
})

describe('event topic guide: token event table', () => {
  it.each([
    ['Transfer(address,address,uint256)', transferTopic],
    ['Approval(address,address,uint256)', '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925'],
    ['ApprovalForAll(address,address,bool)', '0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31'],
    ['TransferSingle(address,address,address,uint256,uint256)', '0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62'],
    ['TransferBatch(address,address,address,uint256[],uint256[])', '0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb'],
  ])('%s', (signature, topic) => {
    expect(topicOf(signature)).toBe(topic)
  })
})

describe('event topic guide: declarations are canonicalised', () => {
  it.each([
    'event Transfer(address indexed from, address indexed to, uint256 value)',
    'Transfer(address indexed,address indexed,uint256)',
    'Transfer(address, address, uint256)',
    'Transfer(address,address,uint)',
    'event Transfer(address indexed from, address indexed to, uint256 value);',
  ])('%s', (signature) => {
    expect(run(signature)).toEqual({
      canonical: 'Transfer(address,address,uint256)',
      topic: transferTopic,
      error: null,
    })
  })

  it('hashing the raw declaration text would give a useless topic', () => {
    expect(keccak256(stringToBytes('event Transfer(address indexed from, address indexed to, uint256 value)'))).toBe(
      '0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe',
    )
  })

  it('expands inline tuples and keeps arrays', () => {
    const out = run('event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)')
    expect(out.canonical).toBe('OrderFilled((address,uint256)[],bytes32)')
    expect(out.topic).toBe(toEventSelector('OrderFilled((address,uint256)[],bytes32)'))
    expect(out.topic).toBe('0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d')
  })

  it('refuses functions, errors and struct names', () => {
    expect(run('function transfer(address to, uint256 amount)').error).toBe(
      'Only events have a topic. For a function or custom error, use the function selector tool.',
    )
    expect(run('error InsufficientBalance(uint256 available, uint256 required)').error).toBe(
      'Only events have a topic. For a function or custom error, use the function selector tool.',
    )
    expect(run('event Deposited(Order order)').error).toBe(
      'Unknown type "Order". Write a struct as a tuple of its member types, such as (address,uint256), and an enum as uint8.',
    )
  })
})

describe('event topic guide: log layout', () => {
  const erc20 = parseAbi(['event Transfer(address indexed from, address indexed to, uint256 value)'])
  const erc721 = parseAbi(['event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'])

  it('matches the annotated ERC-20 Transfer log', () => {
    expect(encodeEventTopics({ abi: erc20, eventName: 'Transfer', args: { from, to } })).toEqual([
      transferTopic,
      '0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045',
      '0x0000000000000000000000001111111111111111111111111111111111111111',
    ])
    expect(encodeAbiParameters(parseAbiParameters('uint256'), [10n ** 18n])).toBe(
      '0x0000000000000000000000000000000000000000000000000de0b6b3a7640000',
    )
  })

  it('gives ERC-721 Transfer the same topic0 and a fourth topic', () => {
    const topics = encodeEventTopics({ abi: erc721, eventName: 'Transfer', args: { from, to, tokenId: 1n } })
    expect(topics).toHaveLength(4)
    expect(topics[0]).toBe(transferTopic)
  })

  it('stores an indexed string as its keccak256 hash', () => {
    const abi = parseAbi(['event Named(string indexed name)'])
    const [, nameTopic] = encodeEventTopics({ abi, eventName: 'Named', args: { name: 'hello' } })
    expect(nameTopic).toBe(keccak256(stringToBytes('hello')))
    expect(nameTopic).toBe('0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8')
  })

  it('pads the address used in the eth_getLogs filter', () => {
    expect(pad(from.toLowerCase() as `0x${string}`)).toBe(
      '0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045',
    )
  })

  it('matches the viem snippet: toEventSelector normalises a declaration', () => {
    expect(toEventSelector('event Transfer(address indexed from, address indexed to, uint256 value)')).toBe(transferTopic)
  })
})
