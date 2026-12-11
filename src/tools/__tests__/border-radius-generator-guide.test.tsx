import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BorderRadiusGeneratorTool } from '../border-radius-generator'

// Pins the examples in src/guides/en/border-radius-generator.tsx.
function css() {
  return (screen.getByDisplayValue(/^border-radius:/) as HTMLInputElement).value
}
function tailwind() {
  return (screen.getByDisplayValue(/^rounded-/) as HTMLInputElement).value
}

describe('border radius generator guide examples', () => {
  it('starts at 12px on every corner', () => {
    render(<BorderRadiusGeneratorTool />)
    expect(css()).toBe('border-radius: 12px;')
    expect(tailwind()).toBe('rounded-[12px]')
    expect(screen.getByDisplayValue('border-top-left-radius: 12px;')).toBeInTheDocument()
  })

  it.each([
    ['none', 'border-radius: 0px;'],
    ['sm', 'border-radius: 4px;'],
    ['md', 'border-radius: 8px;'],
    ['lg', 'border-radius: 12px;'],
    ['xl', 'border-radius: 16px;'],
    ['2xl', 'border-radius: 24px;'],
    ['full', 'border-radius: 9999px;'],
    ['pill', 'border-radius: 9999px;'],
    ['blob-1', 'border-radius: 30% 70%;'],
    ['blob-2', 'border-radius: 60% 40%;'],
    ['ticket', 'border-radius: 8px 8px 0px 0px;'],
    ['leaf', 'border-radius: 0% 50%;'],
  ])('preset %s', (name, expected) => {
    render(<BorderRadiusGeneratorTool />)
    // Start from rem so the test also shows each preset sets its own unit.
    fireEvent.click(screen.getByRole('button', { name: 'rem' }))
    fireEvent.click(screen.getByRole('button', { name }))
    expect(css()).toBe(expected)
  })

  it('writes the shortest shorthand and per-corner Tailwind classes', () => {
    render(<BorderRadiusGeneratorTool />)
    fireEvent.click(screen.getByLabelText('Link all corners'))
    const sliders = document.querySelectorAll<HTMLInputElement>('input[type="range"]')
    // Order on screen: top left, top right, bottom left, bottom right.
    fireEvent.change(sliders[0], { target: { value: '20' } })
    fireEvent.change(sliders[3], { target: { value: '4' } })
    expect(css()).toBe('border-radius: 20px 12px 4px;')
    fireEvent.change(sliders[2], { target: { value: '0' } })
    expect(css()).toBe('border-radius: 20px 12px 4px 0px;')
    expect(tailwind()).toBe('rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]')
  })

  it('switching the unit converts the value', () => {
    render(<BorderRadiusGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'rem' }))
    expect(css()).toBe('border-radius: 0.75rem;')
    expect(tailwind()).toBe('rounded-[0.75rem]')
    fireEvent.click(screen.getByRole('button', { name: '%' }))
    expect(css()).toBe('border-radius: 8%;')
    // A larger preview makes the same 12px a smaller percentage.
    fireEvent.click(screen.getByRole('button', { name: 'px' }))
    expect(css()).toBe('border-radius: 12px;')
    const previewSize = document.querySelectorAll<HTMLInputElement>('input[type="range"]')[4]
    fireEvent.change(previewSize, { target: { value: '200' } })
    fireEvent.click(screen.getByRole('button', { name: '%' }))
    expect(css()).toBe('border-radius: 6%;')
  })

  it('pill converted to % is capped at 100%', () => {
    render(<BorderRadiusGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'pill' }))
    fireEvent.click(screen.getByRole('button', { name: '%' }))
    expect(css()).toBe('border-radius: 100%;')
  })

  it('the rem slider reaches half and three-quarter rem values', () => {
    render(<BorderRadiusGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'rem' }))
    const slider = document.querySelector<HTMLInputElement>('input[type="range"]')!
    fireEvent.change(slider, { target: { value: '0.5' } })
    expect(css()).toBe('border-radius: 0.5rem;')
    fireEvent.change(slider, { target: { value: '0.375' } })
    expect(css()).toBe('border-radius: 0.375rem;')
  })

  it('shapes with unequal corners untick Link all corners, equal ones leave it alone', () => {
    render(<BorderRadiusGeneratorTool />)
    const link = screen.getByLabelText('Link all corners')
    fireEvent.click(screen.getByRole('button', { name: 'pill' }))
    expect(link).toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: 'ticket' }))
    expect(css()).toBe('border-radius: 8px 8px 0px 0px;')
    expect(link).not.toBeChecked()
    // Fine-tuning one corner keeps the shape.
    const sliders = document.querySelectorAll<HTMLInputElement>('input[type="range"]')
    fireEvent.change(sliders[0], { target: { value: '16' } })
    expect(css()).toBe('border-radius: 16px 8px 0px 0px;')
    // An equal-corner preset does not tick it again.
    fireEvent.click(screen.getByRole('button', { name: 'md' }))
    expect(link).not.toBeChecked()
  })
})
