import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RegexGeneratorTool } from '../regex-generator'

// Every pattern, explanation and match list quoted in src/guides/en/regex-generator.tsx.

function pattern(): string | undefined {
  const field = screen.queryAllByRole('textbox').find((t) => t.hasAttribute('readonly')) as HTMLInputElement | undefined
  return field?.value
}

function generate(description: string): string | undefined {
  render(<RegexGeneratorTool />)
  fireEvent.change(screen.getByPlaceholderText(/email address, phone number/i), { target: { value: description } })
  fireEvent.click(screen.getByRole('button', { name: 'Generate Regex' }))
  return pattern()
}

function explanation(): string[] {
  const label = screen.getByText('Pattern Explanation')
  const box = label.nextElementSibling as HTMLElement
  return Array.from(box.children).map((c) => c.textContent ?? '')
}

function testPattern(name: string, text: string): string[] {
  render(<RegexGeneratorTool />)
  fireEvent.click(screen.getByRole('button', { name }))
  fireEvent.change(screen.getByPlaceholderText('Enter text to test the pattern...'), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Test Pattern' }))
  const heading = screen.queryByText(/^Matches \(\d+\)$/)
  if (!heading) return []
  const list = heading.nextElementSibling as HTMLElement
  return Array.from(list.children).map((c) => c.textContent ?? '')
}

describe('regex-generator guide examples', () => {
  it('maps descriptions to patterns by keyword', () => {
    expect(generate('email address')).toBe('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}')
  })

  it('explains the email pattern', () => {
    generate('email address')
    expect(explanation()).toEqual([
      '. - Any character except newline',
      '+ - One or more of the preceding',
      '{n,} - 2 or more occurrences',
      '[...] - Character class: matches any of a-zA-Z0-9._%+-',
    ])
  })

  it('matches "zip" against the ip keyword first', () => {
    expect(generate('zip code')).toBe(
      '\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b',
    )
    document.body.innerHTML = ''
    expect(generate('postal code')).toBe('\\b\\d{5}(?:-\\d{4})?\\b')
  })

  it('reports unknown descriptions', () => {
    render(<RegexGeneratorTool />)
    fireEvent.change(screen.getByPlaceholderText(/email address, phone number/i), { target: { value: 'birthday' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate Regex' }))
    expect(
      screen.getByText('Could not generate pattern from description. Try selecting a common pattern below.'),
    ).toBeInTheDocument()
  })

  const cases: [string, string, string[]][] = [
    ['Email', 'Contact ada@example.com or ops@mail.example.org, not bob@localhost', ['1. "ada@example.com"', '2. "ops@mail.example.org"']],
    ['Phone (US)', 'Call (555) 123-4567 or 555.123.4567 or 12345678901', ['1. "(555) 123-4567"', '2. "1234567890"']],
    ['IPv4 Address', 'Hosts 192.168.1.10, 10.0.0.256 and 255.255.255.255', ['1. "192.168.1.10"', '2. "255.255.255.255"']],
    ['Date (YYYY-MM-DD)', 'Due 2024-02-31, 2024-13-01 and 2024-12-25', ['1. "2024-02-31"', '2. "2024-12-25"']],
    ['Hex Color', 'Colors #fff #ff8800 #abcd #12', ['1. "#fff"', '2. "#ff8800"']],
    ['Username', 'ab alice_99 a_very_long_username_here', ['1. "alice_99"', '2. "a_very_long_user"', '3. "name_here"']],
    ['Password (Strong)', 'password Passw0rd!', ['1. "password"', '2. "Passw0rd!"']],
    ['IPv6 Address', '2001:0db8:85a3:0000:0000:8a2e:0370:7334 and 2001:db8::1', ['1. "2001:0db8:85a3:0000:0000:8a2e:0370:7334"']],
    ['URL', 'See https://example.com/docs?q=1#top and http://localhost:3000', ['1. "https://example.com/docs?q=1"']],
  ]

  for (const [name, text, expected] of cases) {
    it(`tests ${name}`, () => {
      expect(testPattern(name, text)).toEqual(expected)
    })
  }
})
