import { describe, it, expect } from 'vitest'
import { parseHexColor, toColorInputValue } from '../hex-color'

describe('parseHexColor', () => {
  it.each([
    ['#f00', { r: 255, g: 0, b: 0, alpha: 1, css: '#f00', rgbHex: '#ff0000' }],
    ['#f008', { r: 255, g: 0, b: 0, alpha: 0x88 / 255, css: '#f008', rgbHex: '#ff0000' }],
    ['#3B82F6', { r: 59, g: 130, b: 246, alpha: 1, css: '#3B82F6', rgbHex: '#3b82f6' }],
    ['#3b82f680', { r: 59, g: 130, b: 246, alpha: 0x80 / 255, css: '#3b82f680', rgbHex: '#3b82f6' }],
    [' ff0000 ', { r: 255, g: 0, b: 0, alpha: 1, css: '#ff0000', rgbHex: '#ff0000' }],
  ])('parses %s', (input, expected) => {
    expect(parseHexColor(input)).toEqual(expected)
  })

  it.each(['', '#', '#ff', '#ff00f', '#ff00ff0', '#ff00ff000', '#ggg', 'red', 'rgb(255, 0, 0)', '##fff'])(
    'rejects %j',
    (input) => {
      expect(parseHexColor(input)).toBeNull()
    }
  )
})

describe('toColorInputValue', () => {
  it('expands to #rrggbb and drops alpha, with black for invalid text', () => {
    expect(toColorInputValue('#ABC')).toBe('#aabbcc')
    expect(toColorInputValue('#11223344')).toBe('#112233')
    expect(toColorInputValue('nope')).toBe('#000000')
  })
})
