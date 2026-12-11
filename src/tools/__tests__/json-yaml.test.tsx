import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { JsonYamlTool } from '../json-yaml'

const jsonField = () => screen.getByPlaceholderText('{"name":"John","age":30}')
const yamlField = () => screen.getByPlaceholderText(/^name: John/)

describe('JsonYamlTool', () => {
  it('renders without crashing', () => {
    render(<JsonYamlTool />)
    expect(screen.getByText('JSON')).toBeInTheDocument()
    expect(screen.getByText('YAML')).toBeInTheDocument()
  })

  it('renders JSON and YAML textareas', () => {
    render(<JsonYamlTool />)
    const textareas = screen.getAllByRole('textbox')
    expect(textareas.length).toBeGreaterThanOrEqual(2)
  })

  it('converts JSON to YAML when JSON input changes', async () => {
    render(<JsonYamlTool />)
    const jsonTextarea = screen.getByPlaceholderText('{"name":"John","age":30}')

    fireEvent.change(jsonTextarea, {
      target: { value: '{"name":"John","age":30}' }
    })

    await waitFor(() => {
      // Get the other textarea (YAML output)
      const textareas = screen.getAllByRole('textbox')
      const yamlTextarea = textareas.find(t => t !== jsonTextarea) as HTMLTextAreaElement
      // Check that something was converted
      expect(yamlTextarea?.value || '').toContain('name')
    })
  })

  it('converts YAML to JSON when YAML input changes', async () => {
    render(<JsonYamlTool />)
    const yamlTextarea = screen.getByPlaceholderText(/name: John/)

    fireEvent.change(yamlTextarea, {
      target: { value: 'name: Jane\nage: 25' }
    })

    await waitFor(() => {
      const textareas = screen.getAllByRole('textbox')
      const jsonTextarea = textareas.find(t => t !== yamlTextarea) as HTMLTextAreaElement
      expect(jsonTextarea?.value || '').toContain('Jane')
    })
  })

  it('displays swap button', () => {
    render(<JsonYamlTool />)
    const swapButton = screen.getByTitle('Swap')
    expect(swapButton).toBeInTheDocument()
  })

  it('swap puts YAML on top and converts it back to JSON', () => {
    render(<JsonYamlTool />)
    fireEvent.change(jsonField(), { target: { value: '{"test": 1, "v": "1.0"}' } })
    expect(yamlField()).toHaveValue("test: 1\nv: '1.0'\n")

    fireEvent.click(screen.getByTitle('Swap'))

    const [top, bottom] = Array.from(document.querySelectorAll('textarea'))
    expect(top).toBe(yamlField())
    expect(top).toHaveValue("test: 1\nv: '1.0'\n")
    // The JSON field now holds the conversion of the YAML above it, not the raw text it had.
    expect(bottom).toHaveValue(JSON.stringify({ test: 1, v: '1.0' }, null, 2))

    fireEvent.change(top, { target: { value: 'list:\n  - a: 1' } })
    expect(bottom).toHaveValue(JSON.stringify({ list: [{ a: 1 }] }, null, 2))

    fireEvent.click(screen.getByTitle('Swap'))
    expect(document.querySelectorAll('textarea')[0]).toBe(jsonField())
    expect(yamlField()).toHaveValue('list:\n  - a: 1\n')
  })

  it('clears the other field when an input is emptied', () => {
    render(<JsonYamlTool />)
    const jsonTextarea = jsonField()
    fireEvent.change(jsonTextarea, { target: { value: '{"a": 1}' } })
    fireEvent.change(jsonTextarea, { target: { value: '' } })
    expect(yamlField()).toHaveValue('')
  })

  it('handles invalid JSON gracefully', () => {
    render(<JsonYamlTool />)
    const jsonTextarea = screen.getByPlaceholderText('{"name":"John","age":30}')

    fireEvent.change(jsonTextarea, { target: { value: 'invalid json {' } })

    // Component should not crash
    expect(jsonTextarea).toBeInTheDocument()
  })
})
