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

  it('ignores 4-digit modes, digits above 7 and uppercase symbolic input', () => {
    const { numeric, symbolic, values } = setup()
    fireEvent.change(numeric, { target: { value: '640' } })
    for (const value of ['4755', '8', '75']) {
      fireEvent.change(numeric, { target: { value } })
      expect(values().slice(1)).toEqual(['rw-r-----', 'chmod 640 filename'])
    }
    fireEvent.change(symbolic, { target: { value: 'RWXR-XR-X' } })
    expect(values()[2]).toBe('chmod 640 filename')
  })

  it('treats letters in the wrong position as no permission', () => {
    const { symbolic, values } = setup()
    fireEvent.change(symbolic, { target: { value: 'wr-r--r--' } })
    expect(values()).toEqual(['044', '---r--r--', 'chmod 044 filename'])
  })
})
