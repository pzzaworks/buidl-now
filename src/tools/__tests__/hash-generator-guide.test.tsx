import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HashGeneratorTool } from '../hash-generator'

// Backs the example digests and edge cases in src/guides/en/hash-generator.tsx.

function hashFor(value: string) {
  render(<HashGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text to hash...'), { target: { value } })
  return (screen.getAllByRole('textbox') as HTMLInputElement[])
    .filter((el) => el.hasAttribute('readonly'))
    .map((el) => el.value)
}

describe('hash generator guide examples', () => {
  it('hashes Hello, World! with all four algorithms', () => {
    expect(hashFor('Hello, World!')).toEqual([
      '65a8e27d8879283831b664bd8b7f0ad4',
      '0a0a9f2a6772942557ab5355d76af442f8f65e01',
      'dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f',
      '374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387',
    ])
  })

  it('hashes hello the same way as printf hello | shasum -a 256', () => {
    expect(hashFor('hello')[2]).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
  })

  it('treats a trailing newline as part of the input', () => {
    expect(hashFor('hello\n')[2]).toBe('5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03')
  })

  it('changes every digest for a one-letter change', () => {
    expect(hashFor('Hello, world!')[2]).toBe('315f5bdb76d078c43b8ac0064e4a0164612b1fce77c869345bfc94c75894edd3')
  })

  it('encodes text as UTF-8 before hashing', () => {
    expect(hashFor('é')[2]).toBe('4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c')
  })

  it('outputs hex digests of 32, 40, 64 and 128 characters', () => {
    expect(hashFor('abc').map((h) => h.length)).toEqual([32, 40, 64, 128])
  })

  it('shows no digest for empty input', () => {
    expect(hashFor('')).toEqual(['', '', '', ''])
  })
})
