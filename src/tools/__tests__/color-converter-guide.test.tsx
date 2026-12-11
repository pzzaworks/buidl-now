import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ColorConverterTool } from '../color-converter'

// Every conversion and message quoted in src/guides/en/color-converter.tsx.

const INVALID = 'Invalid color format. Please use HEX, RGB, or HSL format.'

function convert(value: string) {
  render(<ColorConverterTool />)
  fireEvent.change(screen.getByPlaceholderText(/e\.g\., #FF5733/), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
}

function outputs(): string[] {
  // HEX, RGB, HSL and HSV follow the color input in DOM order.
  return Array.from(document.querySelectorAll('input')).slice(1).map((input) => input.value)
}

describe('color converter guide examples', () => {
  it.each([
    ['#FF5733', ['#FF5733', 'rgb(255, 87, 51)', 'hsl(11, 100%, 60%)', 'hsv(11, 80%, 100%)']],
    ['ff5733', ['#FF5733', 'rgb(255, 87, 51)', 'hsl(11, 100%, 60%)', 'hsv(11, 80%, 100%)']],
    ['rgb(255, 87, 51)', ['#FF5733', 'rgb(255, 87, 51)', 'hsl(11, 100%, 60%)', 'hsv(11, 80%, 100%)']],
    ['hsl(11, 100%, 60%)', ['#FF5833', 'rgb(255, 88, 51)', 'hsl(11, 100%, 60%)', 'hsv(11, 80%, 100%)']],
    ['RGB(0,128,255)', ['#0080FF', 'rgb(0, 128, 255)', 'hsl(210, 100%, 50%)', 'hsv(210, 100%, 100%)']],
    ['#627EEA', ['#627EEA', 'rgb(98, 126, 234)', 'hsl(228, 76%, 65%)', 'hsv(228, 58%, 92%)']],
    ['color: rgb(1, 2, 3);', ['#010203', 'rgb(1, 2, 3)', 'hsl(210, 50%, 1%)', 'hsv(210, 67%, 1%)']],
    ['hsl(360, 100%, 50%)', ['#FF0000', 'rgb(255, 0, 0)', 'hsl(360, 100%, 50%)', 'hsv(0, 100%, 100%)']],
    ['#808080', ['#808080', 'rgb(128, 128, 128)', 'hsl(0, 0%, 50%)', 'hsv(0, 0%, 50%)']],
  ])('converts %s', (input, expected) => {
    convert(input)
    expect(outputs()).toEqual(expected)
  })

  it.each(['#F53', '#FF573380', 'rgba(255, 0, 0, 0.5)', 'rgb(255 87 51)', 'rgb(300, 0, 0)', 'hsl(9.5, 100%, 60%)', 'red'])(
    'rejects %s',
    (input) => {
      convert(input)
      expect(screen.getByText(INVALID)).toBeInTheDocument()
    },
  )

  it('asks for a value when the field is empty', () => {
    render(<ColorConverterTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
    expect(screen.getByText('Please enter a color value')).toBeInTheDocument()
  })
})
