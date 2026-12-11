import { describe, it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { render, screen, fireEvent } from '@testing-library/react'
import { LicenseGeneratorTool, generateLicense } from '../license-generator'
import { LICENSE_TEXTS } from '@/lib/license-texts'

describe('LicenseGeneratorTool', () => {
  it('renders without crashing', () => {
    render(<LicenseGeneratorTool />)
    expect(screen.getByText('Select License')).toBeInTheDocument()
    expect(screen.getByText('Year')).toBeInTheDocument()
    expect(screen.getByText('Author / Copyright Holder')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate License' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('has license selector with all license options', () => {
    render(<LicenseGeneratorTool />)
    const licenseSelect = screen.getByRole('combobox')
    expect(licenseSelect).toHaveValue('mit')

    expect(screen.getByRole('option', { name: 'MIT License' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Apache License 2.0' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'GNU General Public License v3.0' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'BSD 3-Clause License' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'ISC License' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'The Unlicense' })).toBeInTheDocument()
  })

  it('displays license description', () => {
    render(<LicenseGeneratorTool />)
    expect(screen.getByText(/short and simple permissive license/i)).toBeInTheDocument()
  })

  it('displays permissions, conditions, and limitations', () => {
    render(<LicenseGeneratorTool />)
    expect(screen.getByText('Permissions')).toBeInTheDocument()
    expect(screen.getByText('Conditions')).toBeInTheDocument()
    expect(screen.getByText('Limitations')).toBeInTheDocument()

    // MIT permissions
    expect(screen.getByText('+ Commercial use')).toBeInTheDocument()
    expect(screen.getByText('+ Modification')).toBeInTheDocument()
    expect(screen.getByText('+ Distribution')).toBeInTheDocument()
    expect(screen.getByText('+ Private use')).toBeInTheDocument()

    // MIT limitations
    expect(screen.getByText('- Liability')).toBeInTheDocument()
    expect(screen.getByText('- Warranty')).toBeInTheDocument()
  })

  it('has current year as default', () => {
    render(<LicenseGeneratorTool />)
    const currentYear = new Date().getFullYear().toString()
    const yearInput = screen.getByPlaceholderText(currentYear)
    expect(yearInput).toHaveValue(currentYear)
  })

  it('generates MIT license', () => {
    render(<LicenseGeneratorTool />)

    const authorInput = screen.getByPlaceholderText('John Doe')
    fireEvent.change(authorInput, { target: { value: 'Test Author' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    expect(screen.getByText('Generated LICENSE')).toBeInTheDocument()
    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('MIT License')
    expect(output.value).toContain('Test Author')
    expect(output.value).toContain('Permission is hereby granted')
  })

  it('generates Apache 2.0 license', () => {
    render(<LicenseGeneratorTool />)

    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'apache-2.0' } })

    const authorInput = screen.getByPlaceholderText('John Doe')
    fireEvent.change(authorInput, { target: { value: 'Test Author' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('Apache License')
    expect(output.value).toContain('Version 2.0')
  })

  it('generates GPL 3.0 license', () => {
    render(<LicenseGeneratorTool />)

    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'gpl-3.0' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('GNU GENERAL PUBLIC LICENSE')
    expect(output.value).toContain('Version 3')
  })

  it('generates ISC license', () => {
    render(<LicenseGeneratorTool />)

    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'isc' } })

    const authorInput = screen.getByPlaceholderText('John Doe')
    fireEvent.change(authorInput, { target: { value: 'Test Author' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('ISC License')
    expect(output.value).toContain('Test Author')
  })

  it('generates Unlicense', () => {
    render(<LicenseGeneratorTool />)

    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'unlicense' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('public domain')
  })

  it('uses default author placeholder when author is empty', () => {
    render(<LicenseGeneratorTool />)

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('[Author Name]')
  })

  it('includes custom year in generated license', () => {
    render(<LicenseGeneratorTool />)

    const yearInput = screen.getByPlaceholderText(new Date().getFullYear().toString())
    fireEvent.change(yearInput, { target: { value: '2020' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    const textareas = document.querySelectorAll('textarea')
    const output = Array.from(textareas).find(t => t.readOnly) as HTMLTextAreaElement
    expect(output.value).toContain('2020')
  })

  it('updates license info when changing license type', () => {
    render(<LicenseGeneratorTool />)

    // Initially MIT
    expect(screen.getByText(/short and simple permissive license/i)).toBeInTheDocument()

    // Change to Apache
    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'apache-2.0' } })

    expect(screen.getByText(/patent rights/i)).toBeInTheDocument()
  })

  it('resets all fields when reset button is clicked', () => {
    render(<LicenseGeneratorTool />)

    // Change values
    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'apache-2.0' } })

    const authorInput = screen.getByPlaceholderText('John Doe')
    fireEvent.change(authorInput, { target: { value: 'Test Author' } })

    const generateButton = screen.getByRole('button', { name: 'Generate License' })
    fireEvent.click(generateButton)

    // Reset
    const resetButton = screen.getByRole('button', { name: 'Reset' })
    fireEvent.click(resetButton)

    expect(licenseSelect).toHaveValue('mit')
    expect(authorInput).toHaveValue('')
    expect(screen.queryByText('Generated LICENSE')).not.toBeInTheDocument()
  })

  it('shows different conditions for different licenses', () => {
    render(<LicenseGeneratorTool />)

    // Change to GPL
    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'gpl-3.0' } })

    expect(screen.getByText('= Disclose source')).toBeInTheDocument()
    expect(screen.getByText('= Same license')).toBeInTheDocument()
  })

  it('shows None for conditions when license has no conditions', () => {
    render(<LicenseGeneratorTool />)

    // Change to Unlicense
    const licenseSelect = screen.getByRole('combobox')
    fireEvent.change(licenseSelect, { target: { value: 'unlicense' } })

    expect(screen.getByText('None')).toBeInTheDocument()
  })
})

describe('license texts', () => {
  const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex')

  // Digests of the files as published: gnu.org/licenses/gpl-3.0.txt,
  // mozilla.org/media/MPL/2.0/index.txt and apache.org/licenses/LICENSE-2.0.txt,
  // and GitHub's choosealicense.com templates for the short licenses.
  it.each([
    ['gpl-3.0', '3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986'],
    ['mpl-2.0', '3f3d9e0024b1921b067d6f7f88deb4a60cbe7a78e76c64e3f1d7fc3b779b9d04'],
    ['apache-2.0', 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30'],
    ['mit', '002c2696d92b5c8cf956c11072baa58eaf9f6ade995c031ea635c6a1ee342ad1'],
    ['bsd-3-clause', 'f24d1328dbfffe7bf66aa877957db75e60629358357d8c366ccab616fef487ab'],
    ['bsd-2-clause', '8116e572e44a918ea5f1b589024fbc673ccddde7a53b3bf95b4eafab0fdcd41e'],
    ['isc', '4aca3373f1677ae2cba83e44f30b313992fbce6727ce2e172907d56ac43b0137'],
    ['unlicense', '6b0382b16279f26ff69014300541967a356a666eb0b91b422f6862f6b7dad17e'],
  ] as const)('ships the verbatim %s text', (id, digest) => {
    expect(sha256(LICENSE_TEXTS[id])).toBe(digest)
  })

  it('outputs GPL-3.0 and MPL-2.0 unchanged, whatever the year and author', () => {
    expect(generateLicense('gpl-3.0', '2024', 'Example Labs').text).toBe(LICENSE_TEXTS['gpl-3.0'])
    expect(generateLicense('mpl-2.0', '2024', 'Example Labs').text).toBe(LICENSE_TEXTS['mpl-2.0'])
  })

  it('contains no abbreviation markers', () => {
    for (const id of Object.keys(LICENSE_TEXTS) as (keyof typeof LICENSE_TEXTS)[]) {
      expect(generateLicense(id, '2024', 'Example Labs').text).not.toMatch(/would go here|abbreviated/i)
    }
  })

  it('changes only the template fields of the short licenses', () => {
    const { text } = generateLicense('bsd-3-clause', '2024', 'Example Labs')
    expect(text).toBe(LICENSE_TEXTS['bsd-3-clause'].replace('[year], [fullname]', '2024, Example Labs'))
  })

  it('fills the Apache appendix fields and keeps the rest of the text', () => {
    const { text } = generateLicense('apache-2.0', '2024', 'Example Labs')
    expect(text).toBe(
      LICENSE_TEXTS['apache-2.0'].replace('Copyright [yyyy] [name of copyright owner]', 'Copyright 2024 Example Labs'),
    )
  })

  it('inserts names literally, even with replacement patterns or the other placeholder', () => {
    const { text } = generateLicense('mit', '[fullname]', '$& Co')
    expect(text).toContain('Copyright (c) [fullname] $& Co\n')
  })

  // Each notice is copied from the license's own appendix. Filled with the appendix's
  // own placeholders and re-indented, it must appear verbatim in the license text.
  it.each([
    ['apache-2.0', 3, '[yyyy]', '[name of copyright owner]'],
    ['gpl-3.0', 4, '<year>', '<name of author>'],
  ] as const)('takes the %s notice from the license text', (id, indent, year, author) => {
    const notice = generateLicense(id, year, author).notice ?? ''
    expect(notice.split('\n').length).toBeGreaterThan(10)
    const indented = notice
      .split('\n')
      .map((line) => (line ? ' '.repeat(indent) + line : line))
      .join('\n')
    expect(LICENSE_TEXTS[id]).toContain(indented)
  })

  it('takes the MPL-2.0 notice from Exhibit A and adds the copyright line', () => {
    const notice = generateLicense('mpl-2.0', '2024', 'Example Labs').notice ?? ''
    const [copyright, blank, ...exhibitA] = notice.split('\n')
    expect(copyright).toBe('Copyright 2024 Example Labs')
    expect(blank).toBe('')
    expect(LICENSE_TEXTS['mpl-2.0']).toContain(exhibitA.map((line) => `  ${line}`).join('\n'))
  })

  it('has no per-file notice for the short licenses', () => {
    for (const id of ['mit', 'bsd-3-clause', 'bsd-2-clause', 'isc', 'unlicense'] as const) {
      expect(generateLicense(id, '2024', 'Example Labs').notice).toBeNull()
    }
  })

  it('shows the per-file notice under the license text', () => {
    render(<LicenseGeneratorTool />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'gpl-3.0' } })
    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Example Labs' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate License' }))
    const areas = Array.from(document.querySelectorAll('textarea')).filter((t) => t.readOnly)
    expect(areas).toHaveLength(2)
    expect(areas[0].value).toBe(LICENSE_TEXTS['gpl-3.0'])
    expect(screen.getByText('Notice for the top of each source file')).toBeInTheDocument()
    expect(areas[1].value).toContain(`Copyright (C) ${new Date().getFullYear()}  Example Labs`)
  })
})
