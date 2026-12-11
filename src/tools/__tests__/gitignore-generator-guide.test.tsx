import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GitignoreGeneratorTool } from '../gitignore-generator'

// Pins the outputs and counts quoted in src/guides/en/gitignore-generator.tsx.

function output(): string {
  const area = document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
  return area?.value ?? ''
}

function generate() {
  fireEvent.click(screen.getByRole('button', { name: 'Generate .gitignore' }))
}

function toggle(label: string) {
  fireEvent.click(screen.getByLabelText(label))
}

describe('gitignore generator guide examples', () => {
  it('lists 16 templates in five groups', () => {
    render(<GitignoreGeneratorTool />)
    expect(screen.getAllByRole('checkbox')).toHaveLength(16)
  })

  it('default selection is Node.js, macOS and VS Code in that order', () => {
    render(<GitignoreGeneratorTool />)
    generate()
    const headers = output().split('\n').filter((line) => /^# (Node\.js|macOS|VS Code)$/.test(line))
    expect(headers).toEqual(['# Node.js', '# macOS', '# VS Code'])
  })

  it('order follows the order you tick boxes', () => {
    render(<GitignoreGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    toggle('VS Code')
    toggle('Linux')
    generate()
    expect(output()).toBe(`# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*`)
  })

  it('removes rules an earlier template already added', () => {
    render(<GitignoreGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Select All' }))
    generate()
    const lines = output().split('\n')
    for (const rule of ['.idea/', '/build', '*.iml', '.DS_Store', '*.so', '*~']) {
      expect(lines.filter((l) => l === rule)).toHaveLength(1)
    }
  })

  it('Node.js then Next.js drops the repeated debug-log block', () => {
    render(<GitignoreGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    toggle('Node.js')
    toggle('Next.js')
    generate()
    expect(output().split('# Next.js\n')[1]).toBe(`/.next/
/out/

# Production
/build

# Vercel
.vercel`)
  })

  it('keeps a repeated rule when a negation in between could change its result', () => {
    render(<GitignoreGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    toggle('Vue')
    toggle('VS Code')
    generate()
    const lines = output().split('\n')
    expect(lines.filter((l) => l === '.vscode/*')).toHaveLength(2)
    expect(lines.filter((l) => l === '!.vscode/extensions.json')).toHaveLength(2)
  })

  it('empty selection shows no output', () => {
    render(<GitignoreGeneratorTool />)
    generate()
    expect(output()).not.toBe('')
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    generate()
    expect(output()).toBe('')
  })

  it('output does not follow the checkboxes until Generate is pressed again', () => {
    render(<GitignoreGeneratorTool />)
    generate()
    toggle('Go')
    expect(output()).not.toContain('# Go')
    generate()
    expect(output()).toContain('# Go')
  })

  it('template contents worth calling out', () => {
    render(<GitignoreGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    toggle('Rust')
    toggle('Docker')
    toggle('Python')
    generate()
    const lines = output().split('\n')
    expect(lines).not.toContain('Cargo.lock')
    expect(lines).toContain('/target/')
    expect(lines).toContain('/debug/')
    expect(lines.some((l) => l.includes('docker-compose') && !l.includes('override'))).toBe(false)
    expect(lines).toEqual(expect.arrayContaining(['compose.override.yaml', 'docker-compose.override.yml']))
    expect(lines).toContain('.env')
    expect(lines).toContain('lib/')
  })

  it('Go keeps vendor/ tracked', () => {
    render(<GitignoreGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }))
    toggle('Go')
    generate()
    expect(output().split('\n')).not.toContain('vendor/')
    expect(output().split('\n')).toContain('go.work.sum')
  })

  it('Node.js template ignores env files', () => {
    render(<GitignoreGeneratorTool />)
    generate()
    const lines = output().split('\n')
    for (const name of ['.env', '.env.local', '.env.development.local', '.env.test.local', '.env.production.local']) {
      expect(lines).toContain(name)
    }
  })
})
