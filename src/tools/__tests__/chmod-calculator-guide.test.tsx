import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ChmodCalculatorTool } from '../chmod-calculator'

// Asserts every conversion shown in src/guides/en/chmod-calculator.tsx.

function setup() {
  const { container } = render(<ChmodCalculatorTool />)
  const numeric = screen.getByPlaceholderText('755')
  const symbolic = screen.getByPlaceholderText('rwxr-xr-x')
  const values = () =>
    [...container.querySelectorAll('input:not([type=checkbox])')].map((input) => (input as HTMLInputElement).value)
  return { numeric, symbolic, values }
}

describe('chmod-calculator guide examples', () => {
  it('starts at 755 with the command line', () => {
    const { values } = setup()
    expect(values()).toEqual(['755', 'rwxr-xr-x', 'chmod 755 filename'])
  })

  it('maps every octal digit to its rwx triplet', () => {
    const { numeric, values } = setup()
    const expected = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx']
    for (let digit = 0; digit <= 7; digit++) {
      fireEvent.change(numeric, { target: { value: `${digit}00` } })
      expect(values()[1]).toBe(`${expected[digit]}------`)
    }
  })

  it('converts 640 and rwxr-x---', () => {
    const { numeric, symbolic, values } = setup()
    fireEvent.change(numeric, { target: { value: '640' } })
    expect(values()).toEqual(['640', 'rw-r-----', 'chmod 640 filename'])
    fireEvent.change(symbolic, { target: { value: 'rwxr-x---' } })
    expect(values()).toEqual(['750', 'rwxr-x---', 'chmod 750 filename'])
  })

  it('has the documented presets', () => {
    setup()
    for (const label of ['755 (rwxr-xr-x)', '644 (rw-r--r--)', '777 (rwxrwxrwx)', '700 (rwx------)', '600 (rw-------)', '444 (r--r--r--)']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Reset to Default (755)' })).toBeInTheDocument()
  })

  it('reads 4-digit modes with setuid, setgid and sticky', () => {
    const { numeric, values } = setup()
    const cases: [string, string, string][] = [
      ['4755', 'rwsr-xr-x', 'chmod 4755 filename'],
      ['2755', 'rwxr-sr-x', 'chmod 2755 filename'],
      ['1777', 'rwxrwxrwt', 'chmod 1777 filename'],
      ['6755', 'rwsr-sr-x', 'chmod 6755 filename'],
      ['4644', 'rwSr--r--', 'chmod 4644 filename'],
      ['1776', 'rwxrwxrwT', 'chmod 1776 filename'],
    ]
    for (const [mode, symbolic, command] of cases) {
      fireEvent.change(numeric, { target: { value: mode } })
      expect(values()).toEqual([mode, symbolic, command])
    }
    // A leading 0 clears the special bits and stays in the field as typed.
    fireEvent.change(numeric, { target: { value: '0755' } })
    expect(values()).toEqual(['0755', 'rwxr-xr-x', 'chmod 755 filename'])
  })

  it('reads s, S, t and T in the execute positions', () => {
    const { symbolic, values } = setup()
    const cases: [string, string][] = [
      ['rwsr-xr-x', '4755'],
      ['rwxrwsr-x', '2775'],
      ['rwxrwxrwt', '1777'],
      ['rwSr--r--', '4644'],
      ['rwxrwxrwT', '1776'],
    ]
    for (const [text, mode] of cases) {
      fireEvent.change(symbolic, { target: { value: text } })
      expect(values()).toEqual([mode, text, `chmod ${mode} filename`])
    }
  })

  it('sets the special bits with checkboxes', () => {
    const { values } = setup()
    fireEvent.click(screen.getByLabelText('Setuid (4)'))
    expect(values()).toEqual(['4755', 'rwsr-xr-x', 'chmod 4755 filename'])
    fireEvent.click(screen.getByLabelText('Setuid (4)'))
    fireEvent.click(screen.getByLabelText('Setgid (2)'))
    expect(values()).toEqual(['2755', 'rwxr-sr-x', 'chmod 2755 filename'])
    fireEvent.click(screen.getByLabelText('Setgid (2)'))
    fireEvent.click(screen.getByLabelText('Sticky (1)'))
    expect(values()).toEqual(['1755', 'rwxr-xr-t', 'chmod 1755 filename'])
  })

  it('shows an error for invalid numeric input and keeps the last valid mode', () => {
    const { numeric, values } = setup()
    fireEvent.change(numeric, { target: { value: '640' } })
    for (const value of ['8', '75', '789', '47555', '']) {
      fireEvent.change(numeric, { target: { value } })
      expect(values().slice(1)).toEqual(['rw-r-----', 'chmod 640 filename'])
      expect(screen.getByText('Invalid mode: enter 3 or 4 octal digits (0-7), such as 755 or 4755.')).toBeInTheDocument()
    }
    fireEvent.change(numeric, { target: { value: '644' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('rejects letters in the wrong position with an error', () => {
    const { symbolic, values } = setup()
    const message =
      'Invalid permissions: enter 9 characters such as rwxr-xr-x. Each position takes only its own letter (r, w, x) or -, the owner and group execute positions also take s or S, and the last position t or T.'
    for (const value of ['wr-r--r--', 'rwtr-xr-x', 'rwxr-xr-s', 'RWXR-XR-X', 'rwxr-x']) {
      fireEvent.change(symbolic, { target: { value } })
      expect(values()).toEqual(['755', value, 'chmod 755 filename'])
      expect(screen.getByText(message)).toBeInTheDocument()
    }
    fireEvent.change(symbolic, { target: { value: 'rw-r--r--' } })
    expect(values()).toEqual(['644', 'rw-r--r--', 'chmod 644 filename'])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
