import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HttpStatusTool } from '../http-status'

// Asserts the counts and search results shown in src/guides/en/http-status.tsx.

function shownCodes() {
  return [...document.querySelectorAll('.font-mono.font-bold')].map((el) => el.textContent)
}

function search(query: string) {
  fireEvent.change(screen.getByPlaceholderText('Search by code, name, or description...'), {
    target: { value: query },
  })
  return shownCodes()
}

describe('http-status guide examples', () => {
  it('lists 62 codes split by class', () => {
    render(<HttpStatusTool />)
    expect(screen.getByText('Showing 62 of 62 status codes')).toBeInTheDocument()
    const counts: Record<string, number> = {}
    for (const code of shownCodes()) { const cls = (code ?? '').charAt(0); counts[cls] = (counts[cls] ?? 0) + 1 }
    expect(counts).toEqual({ '1': 4, '2': 10, '3': 8, '4': 29, '5': 11 })
    fireEvent.click(screen.getByRole('button', { name: '5xx Server Error' }))
    expect(screen.getByText('Showing 11 of 62 status codes')).toBeInTheDocument()
  })

  it('matches the example searches', () => {
    render(<HttpStatusTool />)
    expect(search('40')).toEqual(['400', '401', '402', '403', '404', '405', '406', '407', '408', '409'])
    expect(screen.getByText('Showing 10 of 62 status codes')).toBeInTheDocument()
    expect(search('5')).toEqual([
      '205', '305', '405', '415', '425', '451',
      '500', '501', '502', '503', '504', '505', '506', '507', '508', '510', '511',
    ])
    expect(search('auth')).toEqual(['203', '401', '403', '407', '511'])
    expect(search('redirect')).toEqual(['307', '308'])
    expect(search('teapot')).toEqual(['418'])
    expect(search('rate')).toEqual(['208', '429'])
    expect(search(' 404 ')).toEqual(['404'])
  })

  it('uses the RFC 9110 names for 413 and 422 and keeps the old ones searchable', () => {
    render(<HttpStatusTool />)
    expect(search('Content Too Large')).toEqual(['413'])
    expect(search('payload')).toEqual(['413'])
    expect(screen.getByText('Content Too Large')).toBeInTheDocument()
    expect(screen.getByText('formerly Payload Too Large')).toBeInTheDocument()
    expect(search('Unprocessable Content')).toEqual(['422'])
    expect(search('Unprocessable Entity')).toEqual(['422'])
    expect(screen.getByText('formerly Unprocessable Entity')).toBeInTheDocument()
    expect(search('306')).toEqual([])
  })
})
