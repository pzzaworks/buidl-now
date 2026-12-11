import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LicenseGeneratorTool } from '../license-generator'

// Pins the license output and summaries quoted in src/guides/en/license-generator.tsx.

function output(): string {
  const area = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return area?.value ?? ''
}

function notice(): string | null {
  const areas = document.querySelectorAll('textarea[readonly]')
  return areas.length > 1 ? (areas[1] as HTMLTextAreaElement).value : null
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

  it('BSD puts a comma after the year', () => {
    setup('bsd-3-clause', '2024', 'Example Labs')
    expect(output()).toContain('Copyright (c) 2024, Example Labs\n')
  })

  it('ISC has no comma after the year', () => {
    setup('isc', '2024', 'Example Labs')
    expect(output()).toContain('Copyright (c) 2024 Example Labs\n')
  })

  it('Apache keeps the appendix and fills in its copyright line', () => {
    setup('apache-2.0', '2024', 'Example Labs')
    const text = output()
    expect(text).toContain('   9. Accepting Warranty or Additional Liability.')
    expect(text).toContain('   APPENDIX: How to apply the Apache License to your work.')
    expect(text).toContain('   Copyright 2024 Example Labs\n')
    expect(notice()?.split('\n').slice(0, 3)).toEqual([
      'Copyright 2024 Example Labs',
      '',
      'Licensed under the Apache License, Version 2.0 (the "License");',
    ])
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

  it('GPL-3.0 is the full text, with the year and author only in the notice', () => {
    setup('gpl-3.0', '2024', 'Example Labs')
    const text = output()
    expect(text.split('\n').slice(0, 2)).toEqual([
      '                    GNU GENERAL PUBLIC LICENSE',
      '                       Version 3, 29 June 2007',
    ])
    expect(text).toContain('  17. Interpretation of Sections 15 and 16.')
    expect(text).toContain('                     END OF TERMS AND CONDITIONS')
    expect(text.split('\n')).toHaveLength(675)
    expect(text).not.toContain('Example Labs')
    expect(notice()?.split('\n').slice(0, 4)).toEqual([
      "<one line to give the program's name and a brief idea of what it does.>",
      'Copyright (C) 2024  Example Labs',
      '',
      'This program is free software: you can redistribute it and/or modify',
    ])
  })

  it('MPL-2.0 is the full text, with Exhibit A as the notice', () => {
    setup('mpl-2.0', '2024', 'Example Labs')
    const text = output()
    expect(text.split('\n').slice(0, 2)).toEqual(['Mozilla Public License Version 2.0', '=================================='])
    expect(text).toContain('10.4. Distributing Source Code Form that is Incompatible With Secondary\nLicenses')
    expect(text).toContain('Exhibit B - "Incompatible With Secondary Licenses" Notice')
    expect(text).not.toContain('Example Labs')
    expect(notice()).toBe(`Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.`)
  })

  it('the short licenses have no notice field', () => {
    setup('mit', '2024', 'Example Labs')
    expect(notice()).toBeNull()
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
