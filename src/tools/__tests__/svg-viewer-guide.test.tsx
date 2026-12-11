import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SvgViewerTool } from '../svg-viewer'

// Checks the facts in src/guides/en/svg-viewer.tsx against the tool.

function enter(code: string) {
  render(<SvgViewerTool />)
  fireEvent.change(document.querySelector('textarea')!, { target: { value: code } })
}

describe('svg-viewer guide examples', () => {
  it('reports the size of the sample SVG', () => {
    render(<SvgViewerTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load Sample SVG' }))
    expect(document.body.textContent).toContain('Code Length351 characters')
    expect(document.body.textContent).toContain('File Size0.34 KB')
  })

  it('renders the preview as an image and adds a missing xmlns', () => {
    enter('<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>')
    const src = document.querySelector('img')?.getAttribute('src') ?? ''
    expect(src.startsWith('data:image/svg+xml')).toBe(true)
    expect(decodeURIComponent(src)).toContain('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">')
  })

  it('asks for code when the field holds only spaces', () => {
    enter('   ')
    expect(screen.getByText('Please enter SVG code')).toBeInTheDocument()
  })

  it('explains a missing <svg> tag', () => {
    enter('<div>hi</div>')
    expect(screen.getByText('Invalid SVG: must contain an <svg> tag')).toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
    document.body.innerHTML = ''
    enter('<svgfoo></svgfoo>')
    expect(screen.getByText('Invalid SVG: must contain an <svg> tag')).toBeInTheDocument()
  })

  it.each(['<SVG></SVG>', '<Svg viewBox="0 0 1 1"/>'])('explains that %s must be lowercase', (code) => {
    enter(code)
    expect(
      screen.getByText('Invalid SVG: tag names are case-sensitive, so write <svg> in lowercase'),
    ).toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
  })

  it('accepts <svg> followed by a line break or a self-closing slash', () => {
    enter('<svg\n  viewBox="0 0 1 1"></svg>')
    expect(document.querySelector('img')).not.toBeNull()
    document.body.innerHTML = ''
    enter('<svg/>')
    expect(document.querySelector('img')).not.toBeNull()
  })
})
