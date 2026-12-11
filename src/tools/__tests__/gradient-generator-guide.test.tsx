import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GradientGeneratorTool } from '../gradient-generator'

// Pins the examples in src/guides/en/gradient-generator.tsx.
afterEach(() => {
  vi.restoreAllMocks()
})

describe('gradient generator guide examples', () => {
  it('starts with a 90 degree two-stop linear gradient in three formats', () => {
    render(<GradientGeneratorTool />)
    expect(screen.getByDisplayValue('background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);')).toBeInTheDocument()
    expect(screen.getByDisplayValue('linear-gradient(90deg, #667eea 0%, #764ba2 100%)')).toBeInTheDocument()
    expect(screen.getByDisplayValue('background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);')).toBeInTheDocument()
  })

  it('radial mode always uses a centered circle and drops the angle', () => {
    render(<GradientGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: /radial/i }))
    expect(screen.getByDisplayValue('radial-gradient(circle, #667eea 0%, #764ba2 100%)')).toBeInTheDocument()
  })

  it('a new stop lands at 50% and the output is sorted by position', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    render(<GradientGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: /add color stop/i }))
    expect(screen.getByDisplayValue('linear-gradient(90deg, #667eea 0%, #7fffff 50%, #764ba2 100%)')).toBeInTheDocument()
    // Move the first stop past the others: it is listed last.
    const sliders = document.querySelectorAll<HTMLInputElement>('input[type="range"]')
    fireEvent.change(sliders[1], { target: { value: '80' } })
    expect(screen.getByDisplayValue('linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)')).toBeInTheDocument()
  })

  it('allows 2 to 5 stops', () => {
    render(<GradientGeneratorTool />)
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: /add color stop/i }))
    expect(document.querySelectorAll('input[type="color"]')).toHaveLength(5)
    expect(screen.queryByRole('button', { name: /add color stop/i })).not.toBeInTheDocument()
  })

  it('accepts every CSS HEX form and adds a missing #', () => {
    render(<GradientGeneratorTool />)
    const field = screen.getAllByDisplayValue('#667eea').find((el) => (el as HTMLInputElement).type !== 'color')!
    fireEvent.change(field, { target: { value: '#f00' } })
    expect(screen.getByDisplayValue('linear-gradient(90deg, #f00 0%, #764ba2 100%)')).toBeInTheDocument()
    expect(document.querySelector<HTMLInputElement>('input[type="color"]')!.value).toBe('#ff0000')
    fireEvent.change(field, { target: { value: '#667eea00' } })
    expect(screen.getByDisplayValue('linear-gradient(90deg, #667eea00 0%, #764ba2 100%)')).toBeInTheDocument()
    expect(document.querySelector<HTMLInputElement>('input[type="color"]')!.value).toBe('#667eea')
    fireEvent.change(field, { target: { value: 'ff0000' } })
    expect(screen.getByDisplayValue('linear-gradient(90deg, #ff0000 0%, #764ba2 100%)')).toBeInTheDocument()
  })

  it('rejects anything that is not a HEX color and empties the outputs', () => {
    render(<GradientGeneratorTool />)
    const field = screen.getAllByDisplayValue('#667eea').find((el) => (el as HTMLInputElement).type !== 'color')!
    for (const value of ['#66eea', 'tomato', 'rgb(255, 0, 0)']) {
      fireEvent.change(field, { target: { value } })
      expect(screen.getByRole('alert')).toHaveTextContent('Enter a HEX color: #rgb, #rgba, #rrggbb or #rrggbbaa.')
      expect(screen.queryByDisplayValue(/gradient\(/)).not.toBeInTheDocument()
    }
    fireEvent.change(field, { target: { value: '#667eea' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByDisplayValue('background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);')).toBeInTheDocument()
  })
})
