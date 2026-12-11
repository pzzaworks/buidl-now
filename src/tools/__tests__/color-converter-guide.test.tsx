import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { ColorConverterTool } from '../color-converter'

// Every conversion and message quoted in src/guides/en/color-converter.tsx.

const INVALID =
  'Invalid color. Use HEX (#RGB, #RRGGBB, optionally with alpha), rgb(), rgba(), hsl(), hsla() or a CSS color name.'

function convert(value: string) {
  cleanup()
  render(<ColorConverterTool />)
  fireEvent.change(screen.getByPlaceholderText(/e\.g\., #FF5733/), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert' }))
}

function outputs(): string[] {
  // HEX, RGB, HSL and HSV follow the color input in DOM order.
  return Array.from(document.querySelectorAll('input')).slice(1).map((input) => input.value)
}

const TOMATO_LIKE = ['#FF5733', 'rgb(255, 87, 51)', 'hsl(11, 100%, 60%)', 'hsv(11, 80%, 100%)']
const TOMATO_HALF = ['#FF573380', 'rgba(255, 87, 51, 0.5)', 'hsla(11, 100%, 60%, 0.5)', 'hsv(11, 80%, 100%)']

describe('color converter guide examples', () => {
  it('shows the right HSL for #FF5733 in the placeholder', () => {
    render(<ColorConverterTool />)
    expect(screen.getByPlaceholderText('e.g., #FF5733, rgb(255, 87, 51), hsl(11, 100%, 60%)')).toBeInTheDocument()
  })

  it.each([
    ['#FF5733', TOMATO_LIKE],
    ['ff5733', TOMATO_LIKE],
    ['rgb(255, 87, 51)', TOMATO_LIKE],
    ['rgb(255 87 51)', TOMATO_LIKE],
    ['hsl(11, 100%, 60%)', ['#FF5833', 'rgb(255, 88, 51)', 'hsl(11, 100%, 60%)', 'hsv(11, 80%, 100%)']],
    ['RGB(0,128,255)', ['#0080FF', 'rgb(0, 128, 255)', 'hsl(210, 100%, 50%)', 'hsv(210, 100%, 100%)']],
    ['#627EEA', ['#627EEA', 'rgb(98, 126, 234)', 'hsl(228, 76%, 65%)', 'hsv(228, 58%, 92%)']],
    ['color: rgb(1, 2, 3);', ['#010203', 'rgb(1, 2, 3)', 'hsl(210, 50%, 1%)', 'hsv(210, 67%, 1%)']],
    ['hsl(360, 100%, 50%)', ['#FF0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)', 'hsv(0, 100%, 100%)']],
    ['#808080', ['#808080', 'rgb(128, 128, 128)', 'hsl(0, 0%, 50%)', 'hsv(0, 0%, 50%)']],
    ['#F53', ['#FF5533', 'rgb(255, 85, 51)', 'hsl(10, 100%, 60%)', 'hsv(10, 80%, 100%)']],
    ['#FF573380', TOMATO_HALF],
    ['rgba(255, 87, 51, 0.5)', TOMATO_HALF],
    ['rgb(255 87 51 / 50%)', TOMATO_HALF],
    ['rgba(255, 0, 0, 0.5)', ['#FF000080', 'rgba(255, 0, 0, 0.5)', 'hsla(0, 100%, 50%, 0.5)', 'hsv(0, 100%, 100%)']],
    ['rgb(127.5, 0, 0)', ['#800000', 'rgb(128, 0, 0)', 'hsl(0, 100%, 25%)', 'hsv(0, 100%, 50%)']],
    ['hsl(9.5, 100%, 60%)', ['#FF5333', 'rgb(255, 83, 51)', 'hsl(9.5, 100%, 60%)', 'hsv(10, 80%, 100%)']],
    ['hsla(11, 100%, 60%, 0.25)', ['#FF583340', 'rgba(255, 88, 51, 0.25)', 'hsla(11, 100%, 60%, 0.25)', 'hsv(11, 80%, 100%)']],
    ['hsl(0.5turn 100% 50%)', ['#00FFFF', 'rgb(0, 255, 255)', 'hsl(180, 100%, 50%)', 'hsv(180, 100%, 100%)']],
    ['red', ['#FF0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)', 'hsv(0, 100%, 100%)']],
    ['RebeccaPurple', ['#663399', 'rgb(102, 51, 153)', 'hsl(270, 50%, 40%)', 'hsv(270, 67%, 60%)']],
    ['transparent', ['#00000000', 'rgba(0, 0, 0, 0)', 'hsla(0, 0%, 0%, 0)', 'hsv(0, 0%, 0%)']],
  ])('converts %s', (input, expected) => {
    convert(input)
    expect(outputs()).toEqual(expected)
  })

  it.each(['rgb(300, 0, 0)', 'rgba(255, 0, 0, 1.5)', 'hsl(11, 120%, 60%)', '#12345', '#GG0000', 'rgb(1, 2)', 'redish'])(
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
