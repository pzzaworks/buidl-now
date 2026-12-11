import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { WhitespaceRemoverTool } from '../whitespace-remover'
import { whitespaceExample } from '@/guides/en/whitespace-remover'

// Checks the examples in src/guides/en/whitespace-remover.tsx against the tool.

function run(input: string, button: string) {
  cleanup()
  render(<WhitespaceRemoverTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text with whitespace...'), { target: { value: input } })
  fireEvent.click(screen.getByRole('button', { name: button }))
  return (document.querySelector('textarea[readonly]') as HTMLTextAreaElement | null)?.value
}

describe('whitespace-remover guide examples', () => {
  it('matches the worked example for each button', () => {
    expect(run(whitespaceExample.input, 'Trim Lines')).toBe(whitespaceExample.trimLines)
    expect(run(whitespaceExample.input, 'Remove All')).toBe(whitespaceExample.removeAll)
    expect(run(whitespaceExample.input, 'Normalize')).toBe(whitespaceExample.normalize)
  })

  it('treats non-breaking spaces as whitespace but keeps zero-width spaces', () => {
    expect(run('a  b​c', 'Normalize')).toBe('a b​c')
    expect(run('a  b​c', 'Remove All')).toBe('ab​c')
  })
})
