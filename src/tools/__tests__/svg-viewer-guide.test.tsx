import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { SvgViewerTool } from '../svg-viewer'

// Checks the facts in src/guides/en/svg-viewer.tsx against the tool.

describe('svg-viewer guide examples', () => {
  it('reports the size of the sample SVG', () => {
    render(<SvgViewerTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load Sample SVG' }))
    expect(document.body.textContent).toContain('Code Length351 characters')
    expect(document.body.textContent).toContain('File Size0.34 KB')
  })

  it('renders the preview as an image and adds a missing xmlns', () => {
    render(<SvgViewerTool />)
    fireEvent.change(document.querySelector('textarea')!, {
      target: { value: '<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>' },
    })
    const src = document.querySelector('img')?.getAttribute('src') ?? ''
    expect(src.startsWith('data:image/svg+xml')).toBe(true)
    expect(decodeURIComponent(src)).toContain('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">')
  })

  it('asks for code when the field holds only spaces', () => {
    render(<SvgViewerTool />)
    fireEvent.change(document.querySelector('textarea')!, { target: { value: '   ' } })
    expect(screen.getByText('Please enter SVG code')).toBeInTheDocument()
  })

  it.each(['<div>hi</div>', '<SVG></SVG>'])('shows no preview for %s', (code) => {
    render(<SvgViewerTool />)
    fireEvent.change(document.querySelector('textarea')!, { target: { value: code } })
    expect(document.querySelector('img')).toBeNull()
  })
})
