import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReadmeGeneratorTool } from '../readme-generator'

// Pins the README output quoted in src/guides/en/readme-generator.tsx.

function output(): string {
  const area = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return area?.value ?? ''
}

function fill(values: {
  name: string
  description?: string
  features?: string
  install?: string
  usage?: string
  author?: string
  license?: string
}) {
  fireEvent.change(screen.getByPlaceholderText('My Awesome Project'), { target: { value: values.name } })
  if (values.description !== undefined)
    fireEvent.change(screen.getByPlaceholderText(/brief description/i), { target: { value: values.description } })
  if (values.features !== undefined)
    fireEvent.change(screen.getByPlaceholderText(/Fast and lightweight/i), { target: { value: values.features } })
  if (values.install !== undefined)
    fireEvent.change(screen.getByPlaceholderText('npm install'), { target: { value: values.install } })
  if (values.usage !== undefined)
    fireEvent.change(screen.getByPlaceholderText('npm start'), { target: { value: values.usage } })
  if (values.author !== undefined)
    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: values.author } })
  if (values.license !== undefined)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: values.license } })
}

function generate() {
  fireEvent.click(screen.getByRole('button', { name: 'Generate README' }))
}

describe('readme generator guide examples', () => {
  it('minimal README', () => {
    render(<ReadmeGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Minimal' }))
    fill({
      name: 'Transfer Indexer',
      description: 'Indexes ERC-20 Transfer events into Postgres.',
      install: 'pnpm install',
      usage: 'pnpm dev',
    })
    generate()
    expect(output()).toBe(`# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`)
  })

  it('standard README features, license sentence and author fallback', () => {
    render(<ReadmeGeneratorTool />)
    fill({ name: 'Transfer Indexer', features: '  Backfills from any block\n\nLive mode  ', license: 'Apache-2.0' })
    generate()
    const text = output()
    expect(text).toContain('## Features\n\n- Backfills from any block\n- Live mode\n')
    expect(text).toContain('This project is licensed under the Apache License 2.0.')
    expect(text).toContain('## Author\n\nYour Name\n')
    const headings = text.split('\n').filter((l) => l.startsWith('## '))
    expect(headings).toEqual([
      '## Features',
      '## Installation',
      '## Usage',
      '## Contributing',
      '## License',
      '## Author',
    ])
  })

  it('standard README with no features uses placeholders', () => {
    render(<ReadmeGeneratorTool />)
    fill({ name: 'X' })
    generate()
    expect(output()).toContain('- Feature 1\n- Feature 2\n- Feature 3')
  })

  it('detailed README slug, badge and sections', () => {
    render(<ReadmeGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Detailed' }))
    fill({ name: 'Transfer Indexer', license: 'Apache-2.0' })
    generate()
    const text = output()
    expect(text).toContain('git clone https://github.com/username/transfer-indexer.git')
    expect(text).toContain('cd transfer-indexer')
    expect(text).toContain(
      '[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)',
    )
    const headings = text.split('\n').filter((l) => l.startsWith('## '))
    expect(headings).toEqual([
      '## Table of Contents',
      '## Features',
      '## Prerequisites',
      '## Installation',
      '## Usage',
      '## Configuration',
      '## API Reference',
      '## Contributing',
      '## Testing',
      '## License',
      '## Author',
    ])
    expect(text).toContain('- Node.js >= 18.0.0')
  })

  it('MIT badge URL', () => {
    render(<ReadmeGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Detailed' }))
    fill({ name: 'A' })
    generate()
    expect(output()).toContain('https://img.shields.io/badge/license-MIT-blue.svg')
  })

  it.each([
    ['GPL-3.0', 'license-GPL--3.0-blue.svg', 'GNU General Public License v3.0 - see'],
    ['BSD-3-Clause', 'license-BSD--3--Clause-blue.svg', 'BSD 3-Clause License - see'],
    ['ISC', 'license-ISC-blue.svg', 'ISC License - see'],
    ['Unlicense', 'license-Unlicense-blue.svg', 'licensed under the Unlicense - see'],
  ])('detailed README badge and sentence for %s', (license, badge, sentence) => {
    render(<ReadmeGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Detailed' }))
    fill({ name: 'A', license })
    generate()
    expect(output()).toContain(`https://img.shields.io/badge/${badge}`)
    expect(output()).toContain(sentence)
  })

  it('license options', () => {
    render(<ReadmeGeneratorTool />)
    const options = screen.getAllByRole('option').map((o) => (o as HTMLOptionElement).value)
    expect(options).toEqual(['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'ISC', 'Unlicense'])
  })

  it('Unlicense wording in Standard', () => {
    render(<ReadmeGeneratorTool />)
    fill({ name: 'A', license: 'Unlicense' })
    generate()
    expect(output()).toContain('This project is licensed under the Unlicense.')
    expect(output()).not.toContain('Unlicense License')
  })

  it('empty project name clears output and style change needs regenerate', () => {
    render(<ReadmeGeneratorTool />)
    fill({ name: 'A' })
    generate()
    expect(output()).toContain('## Features')
    fireEvent.click(screen.getByRole('button', { name: 'Minimal' }))
    expect(output()).toContain('## Features')
    fill({ name: '   ' })
    generate()
    expect(output()).toBe('')
  })

  it('reset keeps the selected style', () => {
    render(<ReadmeGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Minimal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByText('Simple and concise')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('npm install')).toHaveValue('npm install')
  })
})
