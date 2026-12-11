import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { UserAgentParserTool } from '../user-agent-parser'

// Every parse shown in src/guides/en/user-agent-parser.tsx comes from these runs.
// Order of the values: browser name, browser version, OS name, OS version,
// device type, vendor, model, engine name, engine version.

function parse(ua: string): string[] {
  cleanup()
  render(<UserAgentParserTool />)
  fireEvent.change(screen.getByPlaceholderText('Paste a User-Agent string to parse...'), { target: { value: ua } })
  fireEvent.click(screen.getByRole('button', { name: 'Parse User-Agent' }))
  return Array.from(document.querySelectorAll('label + .font-mono')).map((value) => value.textContent ?? '')
}

const cases: [string, string, string[]][] = [
  [
    'Chrome on Windows',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    ['Chrome', '120.0.0.0', 'Windows', '10/11', 'Desktop', 'N/A', 'N/A', 'Blink', '120.0.0.0'],
  ],
  [
    'Edge on Windows',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.2210.91',
    ['Microsoft Edge', '120.0.2210.91', 'Windows', '10/11', 'Desktop', 'N/A', 'N/A', 'Blink', '120.0.0.0'],
  ],
  [
    'Opera on Windows',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0',
    ['Opera', '106.0.0.0', 'Windows', '10/11', 'Desktop', 'N/A', 'N/A', 'Blink', '120.0.0.0'],
  ],
  [
    'Safari on macOS',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
    ['Safari', '17.2', 'macOS', '10.15.7', 'Desktop', 'N/A', 'N/A', 'WebKit', '605.1'],
  ],
  [
    'Firefox on Ubuntu',
    'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0',
    ['Firefox', '121.0', 'Ubuntu', 'N/A', 'Desktop', 'N/A', 'N/A', 'Gecko', '121.0'],
  ],
  [
    'Chrome on an older Samsung phone',
    'Mozilla/5.0 (Linux; Android 9; SM-G960F Build/PPR1.180610.011) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.157 Mobile Safari/537.36',
    ['Chrome', '74.0.3729.157', 'Android', '9', 'Mobile', 'Samsung', 'SM-G960F', 'Blink', '74.0.3729.157'],
  ],
  [
    'Chrome on Android with the reduced string',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    ['Chrome', '120.0.0.0', 'Android', '10', 'Mobile', 'N/A', 'N/A', 'Blink', '120.0.0.0'],
  ],
  [
    'Android tablet without "Mobile"',
    'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    ['Chrome', '120.0.0.0', 'Android', '13', 'Tablet', 'N/A', 'N/A', 'Blink', '120.0.0.0'],
  ],
  [
    'Safari on iPhone',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    ['Safari', '17.0', 'iOS', '17.0', 'Mobile', 'Apple', 'iPhone', 'WebKit', '605.1'],
  ],
  [
    'Safari on iPad',
    'Mozilla/5.0 (iPad; CPU OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
    ['Safari', '17.2', 'iOS', '17.2', 'Tablet', 'Apple', 'iPad', 'WebKit', '605.1'],
  ],
  [
    'Chrome on iPhone',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1',
    ['Chrome', '120.0.6099.119', 'iOS', '17.2', 'Mobile', 'Apple', 'iPhone', 'WebKit', '605.1'],
  ],
  [
    'Firefox on iPad',
    'Mozilla/5.0 (iPad; CPU OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/121.0 Mobile/15E148 Safari/605.1.15',
    ['Firefox', '121.0', 'iOS', '17.2', 'Tablet', 'Apple', 'iPad', 'WebKit', '605.1'],
  ],
  [
    'Safari on iPadOS with the default desktop string',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
    ['Safari', '17.2', 'macOS', '10.15.7', 'Desktop', 'N/A', 'N/A', 'WebKit', '605.1'],
  ],
  [
    'Samsung Internet (reported as Chrome)',
    'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
    ['Chrome', '115.0.0.0', 'Android', '13', 'Mobile', 'N/A', 'N/A', 'Blink', '115.0.0.0'],
  ],
  [
    'Edge on Android',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 EdgA/120.0.2210.115',
    ['Microsoft Edge', '120.0.2210.115', 'Android', '10', 'Mobile', 'N/A', 'N/A', 'Blink', '120.0.0.0'],
  ],
  [
    'Edge on iPhone',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 EdgiOS/120.2210.126 Mobile/15E148 Safari/605.1.15',
    ['Microsoft Edge', '120.2210.126', 'iOS', '17.2', 'Mobile', 'Apple', 'iPhone', 'WebKit', '605.1'],
  ],
  [
    'Presto-era Opera',
    'Opera/9.80 (Windows NT 6.1; WOW64) Presto/2.12.388 Version/12.16',
    ['Opera', '12.16', 'Windows', '7', 'Desktop', 'N/A', 'N/A', 'Presto', '2.12'],
  ],
  [
    'Firefox on an Android tablet',
    'Mozilla/5.0 (Android 14; Tablet; rv:121.0) Gecko/121.0 Firefox/121.0',
    ['Firefox', '121.0', 'Android', '14', 'Tablet', 'N/A', 'N/A', 'Gecko', '121.0'],
  ],
  [
    'Internet Explorer 11',
    'Mozilla/5.0 (Windows NT 6.1; Trident/7.0; rv:11.0) like Gecko',
    ['Internet Explorer', '11.0', 'Windows', '7', 'Desktop', 'N/A', 'N/A', 'Trident', '7.0'],
  ],
  ['curl', 'curl/8.4.0', ['Unknown', 'N/A', 'Unknown', 'N/A', 'Desktop', 'N/A', 'N/A', 'Unknown', 'N/A']],
]

describe('User-Agent parser guide examples', () => {
  it.each(cases)('%s', (_name, ua, expected) => {
    expect(parse(ua)).toEqual(expected)
  })

  it('shows nothing for empty input', () => {
    parse('   ')
    expect(screen.queryByText('Rendering Engine')).not.toBeInTheDocument()
  })
})
