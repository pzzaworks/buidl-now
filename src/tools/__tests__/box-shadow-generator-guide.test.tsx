import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BoxShadowGeneratorTool } from '../box-shadow-generator'

// Pins the examples in src/guides/en/box-shadow-generator.tsx.
function css() {
  return (screen.getByDisplayValue(/^box-shadow:/) as HTMLInputElement).value
}
function tailwind() {
  return (screen.getByDisplayValue(/^shadow-\[/) as HTMLInputElement).value
}

describe('box shadow generator guide examples', () => {
  it('starts with the two-layer Medium shadow', () => {
    render(<BoxShadowGeneratorTool />)
    expect(css()).toBe('box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);')
    expect(tailwind()).toBe('shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]')
  })

  it.each([
    ['Subtle', 'box-shadow: 0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1);'],
    ['Large', 'box-shadow: 0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1);'],
    ['XL', 'box-shadow: 0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1);'],
    ['Inset', 'box-shadow: inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06);'],
    ['Outline', 'box-shadow: 0px 0px 0px 3px rgba(59, 130, 246, 0.5);'],
  ])('preset %s', (name, expected) => {
    render(<BoxShadowGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name }))
    expect(css()).toBe(expected)
    if (name === 'Outline') expect(tailwind()).toBe('shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)]')
  })

  it('caps at 5 shadows and a new one is 0 4px 8px 0 at 15%', () => {
    render(<BoxShadowGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Outline' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add Shadow' }))
    expect(css()).toBe('box-shadow: 0px 0px 0px 3px rgba(59, 130, 246, 0.5), 0px 4px 8px 0px rgba(0, 0, 0, 0.15);')
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Add Shadow' }))
    expect(screen.getByText('Shadows (5/5)')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add Shadow' })).not.toBeInTheDocument()
  })

  it('reads every CSS HEX form and multiplies a HEX alpha by the opacity', () => {
    render(<BoxShadowGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Outline' }))
    const colorText = screen.getAllByDisplayValue('#3b82f6').find((el) => (el as HTMLInputElement).type !== 'color')!
    const picker = document.querySelector<HTMLInputElement>('input[type="color"]')!
    fireEvent.change(colorText, { target: { value: '#f00' } })
    expect(css()).toBe('box-shadow: 0px 0px 0px 3px rgba(255, 0, 0, 0.5);')
    expect(picker.value).toBe('#ff0000')
    fireEvent.change(colorText, { target: { value: 'ff0000' } })
    expect(css()).toBe('box-shadow: 0px 0px 0px 3px rgba(255, 0, 0, 0.5);')
    fireEvent.change(colorText, { target: { value: '#ff000080' } })
    expect(css()).toBe('box-shadow: 0px 0px 0px 3px rgba(255, 0, 0, 0.251);')
    fireEvent.change(colorText, { target: { value: '#f008' } })
    expect(css()).toBe('box-shadow: 0px 0px 0px 3px rgba(255, 0, 0, 0.267);')
  })

  it('an invalid color shows an error and empties the outputs', () => {
    render(<BoxShadowGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Outline' }))
    const colorText = screen.getAllByDisplayValue('#3b82f6').find((el) => (el as HTMLInputElement).type !== 'color')!
    for (const value of ['red', '#ff00f', 'rgb(255, 0, 0)']) {
      fireEvent.change(colorText, { target: { value } })
      expect(screen.getByRole('alert')).toHaveTextContent('Enter a HEX color: #rgb, #rgba, #rrggbb or #rrggbbaa.')
      expect(screen.queryByDisplayValue(/^box-shadow:/)).not.toBeInTheDocument()
      expect(screen.queryByDisplayValue(/^shadow-\[/)).not.toBeInTheDocument()
    }
    fireEvent.change(colorText, { target: { value: '#3b82f6' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(css()).toBe('box-shadow: 0px 0px 0px 3px rgba(59, 130, 246, 0.5);')
  })
})
