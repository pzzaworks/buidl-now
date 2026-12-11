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
    ['pill', 'border-radius: 50%;'],
    ['blob-1', 'border-radius: 30px 70px;'],
    ['blob-2', 'border-radius: 60px 40px;'],
    ['ticket', 'border-radius: 8px 8px 0px 0px;'],
    ['leaf', 'border-radius: 0px 50px;'],
  ])('preset %s', (name, expected) => {
    render(<BorderRadiusGeneratorTool />)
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

  it('switching the unit keeps the numbers', () => {
    render(<BorderRadiusGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'rem' }))
    expect(css()).toBe('border-radius: 12rem;')
  })

  it('presets switch Link all corners back on, and only pill changes the unit', () => {
    render(<BorderRadiusGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'pill' }))
    fireEvent.click(screen.getByRole('button', { name: 'ticket' }))
    expect(css()).toBe('border-radius: 8% 8% 0% 0%;')
    expect(screen.getByLabelText('Link all corners')).toBeChecked()
    const sliders = document.querySelectorAll<HTMLInputElement>('input[type="range"]')
    fireEvent.change(sliders[0], { target: { value: '10' } })
    expect(css()).toBe('border-radius: 10%;')
  })
})
