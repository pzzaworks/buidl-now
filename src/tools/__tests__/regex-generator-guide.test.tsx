import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RegexGeneratorTool } from '../regex-generator'

// Every pattern, explanation and match list quoted in src/guides/en/regex-generator.tsx.

const EMAIL = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
const IPV4 = '^(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$'
const IPV6 = '^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$'
const ZIP = '^\\d{5}(?:-\\d{4})?$'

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

function explanationLines(): HTMLElement[] {
  const label = screen.getByText('Pattern Explanation')
  const box = label.nextElementSibling as HTMLElement
  return Array.from(box.children) as HTMLElement[]
}

function explanation(): string[] {
  return explanationLines().map((c) => c.textContent ?? '')
}

function testPattern(name: string, text: string): string[] {
  render(<RegexGeneratorTool />)
  fireEvent.click(screen.getByRole('button', { name }))
  fireEvent.change(screen.getByPlaceholderText('Enter values to test, one per line...'), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Test Pattern' }))
  const heading = screen.queryByText(/^Matches \(\d+\)$/)
  if (!heading) return []
  const list = heading.nextElementSibling as HTMLElement
  return Array.from(list.children).map((c) => c.textContent ?? '')
}

describe('regex-generator guide examples', () => {
  it('maps descriptions to patterns by keyword', () => {
    expect(generate('email address')).toBe(EMAIL)
  })

  it('explains the email pattern left to right', () => {
    generate('email address')
    expect(explanation()).toEqual([
      '^ - Start of string/line',
      '[...] - Character class: matches any of a-zA-Z0-9._%+-',
      '+ - One or more of the preceding',
      '@ - Matches "@" literally',
      '[...] - Character class: matches any of a-zA-Z0-9.-',
      '+ - One or more of the preceding',
      '\\. - Matches "." literally',
      '[...] - Character class: matches any of a-zA-Z',
      '{n,} - 2 or more occurrences',
      '$ - End of string/line',
    ])
  })

  it('explains the ZIP pattern with a non-capturing group', () => {
    generate('zip code')
    expect(explanation()).toEqual([
      '^ - Start of string/line',
      '\\d - Any digit (0-9)',
      '{n} - Exactly 5 occurrences',
      '(?:...) - Non-capturing group',
      '- - Matches "-" literally',
      '\\d - Any digit (0-9)',
      '{n} - Exactly 4 occurrences',
      '? - Zero or one of the preceding (optional)',
      '$ - End of string/line',
    ])
    // Lines inside the group are indented one level.
    const depths = explanationLines().map((line) => line.style.paddingLeft)
    expect(depths).toEqual(['0rem', '0rem', '0rem', '0rem', '1.25rem', '1.25rem', '1.25rem', '0rem', '0rem'])
  })

  it('explains the backreference in the HTML tag pattern', () => {
    render(<RegexGeneratorTool />)
    fireEvent.click(screen.getByRole('button', { name: 'HTML Tag' }))
    expect(explanation()).toContain('\\1 - Backreference: the same text that group 1 matched')
    expect(explanation()).toContain('<\\/ - Matches "</" literally')
  })

  it('matches keywords as whole words', () => {
    expect(generate('zip code')).toBe(ZIP)
    document.body.innerHTML = ''
    expect(generate('postal code')).toBe(ZIP)
    document.body.innerHTML = ''
    expect(generate('ip address')).toBe(IPV4)
    document.body.innerHTML = ''
    expect(generate('ip v6')).toBe(IPV6)
    document.body.innerHTML = ''
    expect(generate('emails')).toBe(EMAIL)
    document.body.innerHTML = ''
    expect(generate('e-mail')).toBe(EMAIL)
    document.body.innerHTML = ''
    expect(generate('phone numbers')).toBe('^\\(?\\d{3}\\)?[- ]?\\d{3}[- ]?\\d{4}$')
    document.body.innerHTML = ''
    expect(generate('user name')).toBe('^[a-zA-Z][a-zA-Z0-9_]{2,15}$')
    document.body.innerHTML = ''
    expect(generate('zipcode')).toBe(ZIP)
    document.body.innerHTML = ''
    expect(generate('number')).toBe('^\\d+$')
    document.body.innerHTML = ''
    expect(generate('word')).toBe('^\\w+$')
  })

  it('accepts a whole value and rejects one inside a sentence', () => {
    expect(testPattern('IPv4 Address', '10.0.0.1\nhost 10.0.0.1 is up')).toEqual(['1. "10.0.0.1"'])
    document.body.innerHTML = ''
    testPattern('IPv4 Address', 'host 10.0.0.1 is up')
    expect(screen.getByText('No matches found')).toBeInTheDocument()
  })

  it('tests Credit Card', () => {
    expect(
      testPattern('Credit Card', '4111 1111 1111 1111\n4111-1111-1111-1111\n4111111111111111\n4111 1111 1111'),
    ).toEqual(['1. "4111 1111 1111 1111"', '2. "4111-1111-1111-1111"', '3. "4111111111111111"'])
  })

  it('reports unknown descriptions', () => {
    for (const description of ['birthday', 'tooltip text']) {
      document.body.innerHTML = ''
      render(<RegexGeneratorTool />)
      fireEvent.change(screen.getByPlaceholderText(/email address, phone number/i), { target: { value: description } })
      fireEvent.click(screen.getByRole('button', { name: 'Generate Regex' }))
      expect(
        screen.getByText('Could not generate pattern from description. Try selecting a common pattern below.'),
      ).toBeInTheDocument()
    }
  })

  const cases: [string, string, string[]][] = [
    ['Email', 'ada@example.com\nops@mail.example.org\nbob@localhost\nContact ada@example.com', ['1. "ada@example.com"', '2. "ops@mail.example.org"']],
    ['Phone (US)', '(555) 123-4567\n555-123-4567\n555.123.4567\n12345678901', ['1. "(555) 123-4567"', '2. "555-123-4567"']],
    ['IPv4 Address', '192.168.1.10\n10.0.0.256\n255.255.255.255', ['1. "192.168.1.10"', '2. "255.255.255.255"']],
    ['IPv6 Address', '2001:0db8:85a3:0000:0000:8a2e:0370:7334\n2001:db8::1', ['1. "2001:0db8:85a3:0000:0000:8a2e:0370:7334"']],
    ['Date (YYYY-MM-DD)', '2024-02-31\n2024-13-01\n2024-12-25', ['1. "2024-02-31"', '2. "2024-12-25"']],
    ['Hex Color', '#fff\n#ff8800\n#abcd\n#12', ['1. "#fff"', '2. "#ff8800"']],
    ['Username', 'ab\nalice_99\na_very_long_username_here', ['1. "alice_99"']],
    ['Password (Strong)', 'password\nPassw0rd!', ['1. "Passw0rd!"']],
    ['URL', 'https://example.com/docs?q=1#top\nhttps://api.example.com:8443/v1\nhttp://localhost:3000', ['1. "https://example.com/docs?q=1#top"', '2. "https://api.example.com:8443/v1"']],
    ['ZIP Code (US)', '12345\n12345-6789\n1234\n123456', ['1. "12345"', '2. "12345-6789"']],
  ]

  for (const [name, text, expected] of cases) {
    it(`tests ${name}`, () => {
      expect(testPattern(name, text)).toEqual(expected)
    })
  }
})
