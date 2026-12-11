import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LicenseGeneratorTool } from '../license-generator'

// Pins the license output and summaries quoted in src/guides/en/license-generator.tsx.

function output(): string {
  const area = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return area?.value ?? ''
}

function setup(license: string, year?: string, author?: string) {
  render(<LicenseGeneratorTool />)
  fireEvent.change(screen.getByRole('combobox'), { target: { value: license } })
  const [yearInput, authorInput] = screen.getAllByRole('textbox')
  if (year !== undefined) fireEvent.change(yearInput, { target: { value: year } })
  if (author !== undefined) fireEvent.change(authorInput, { target: { value: author } })
  fireEvent.click(screen.getByRole('button', { name: 'Generate License' }))
}

describe('license generator guide examples', () => {
  it('lists eight licenses', () => {
    render(<LicenseGeneratorTool />)
    const names = screen.getAllByRole('option').map((o) => o.textContent)
    expect(names).toEqual([
      'MIT License',
      'Apache License 2.0',
      'GNU General Public License v3.0',
      'BSD 3-Clause License',
      'BSD 2-Clause License',
      'ISC License',
      'The Unlicense',
      'Mozilla Public License 2.0',
    ])
  })

  it('MIT header', () => {
    setup('mit', '2024', 'Example Labs')
    expect(output().split('\n').slice(0, 3)).toEqual(['MIT License', '', 'Copyright (c) 2024 Example Labs'])
  })

  it('BSD and ISC put a comma after the year', () => {
    setup('isc', '2024', 'Example Labs')
    expect(output()).toContain('Copyright (c) 2024, Example Labs')
  })

  it('Apache puts the notice at the end, with all nine sections', () => {
    setup('apache-2.0', '2024', 'Example Labs')
    const text = output()
    expect(text).toContain('   9. Accepting Warranty or Additional Liability.')
    expect(text).toContain('   Copyright 2024 Example Labs')
    expect(text).not.toContain('APPENDIX')
  })

  it('empty author falls back to a placeholder', () => {
    setup('mit', '2024', '   ')
    expect(output()).toContain('Copyright (c) 2024 [Author Name]')
  })

  it('empty year falls back to the current year', () => {
    setup('mit', '', 'Example Labs')
    expect(output()).toContain(`Copyright (c) ${new Date().getFullYear()} Example Labs`)
  })

  it('year range is kept as typed', () => {
    setup('mit', '2019-2024', 'Example Labs')
    expect(output()).toContain('Copyright (c) 2019-2024 Example Labs')
  })

  it('GPL-3.0 is abbreviated', () => {
    setup('gpl-3.0', '2024', 'Example Labs')
    expect(output()).toContain('[Full GPL-3.0 text would go here - abbreviated for space]')
    expect(output()).toContain('\nCopyright 2024 Example Labs\n')
  })

  it('MPL-2.0 is abbreviated', () => {
    setup('mpl-2.0', '2024', 'Example Labs')
    expect(output()).toContain('[Full MPL-2.0 text would go here - abbreviated for space]')
  })

  it('Unlicense ignores year and author', () => {
    setup('unlicense', '2024', 'Example Labs')
    expect(output()).not.toContain('Example Labs')
    expect(output()).not.toContain('2024')
    expect(output().startsWith('This is free and unencumbered software released into the public domain.')).toBe(true)
  })

  it('Unlicense summary has no conditions', () => {
    render(<LicenseGeneratorTool />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'unlicense' } })
    expect(screen.getByText('None')).toBeInTheDocument()
  })

  it('Apache summary lists patent use and trademark limitation', () => {
    render(<LicenseGeneratorTool />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'apache-2.0' } })
    expect(screen.getByText('+ Patent use')).toBeInTheDocument()
    expect(screen.getByText('= State changes')).toBeInTheDocument()
    expect(screen.getByText('- Trademark use')).toBeInTheDocument()
  })

  it('switching license does not regenerate', () => {
    setup('mit', '2024', 'Example Labs')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'isc' } })
    expect(output().startsWith('MIT License')).toBe(true)
  })
})
