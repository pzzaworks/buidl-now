import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BinaryTextTool, binaryToText, textToBinary } from '../binary-text'
import { asciiBinaryTable } from '@/guides/en/binary-text'

describe('BinaryTextTool', () => {
  it('renders without crashing', () => {
    render(<BinaryTextTool />)
    // There are mode buttons and action buttons, so use getAllBy
    expect(screen.getAllByRole('button', { name: /encode/i }).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByRole('button', { name: /decode/i }).length).toBeGreaterThanOrEqual(1)
  })

  it('starts in encode mode', () => {
    render(<BinaryTextTool />)
    expect(screen.getByText('Text')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter text to encode...')).toBeInTheDocument()
  })

  it('encodes text to binary', () => {
    render(<BinaryTextTool />)
    const textarea = screen.getByPlaceholderText('Enter text to encode...')

    fireEvent.change(textarea, { target: { value: 'A' } })

    // Click the encode button in the input section (not the mode button)
    const encodeButtons = screen.getAllByRole('button', { name: /^encode$/i })
    fireEvent.click(encodeButtons[1]) // The second encode button is the action button

    expect(screen.getByText('Binary')).toBeInTheDocument()
    expect(screen.getByDisplayValue('01000001')).toBeInTheDocument()
  })

  it('encodes Hello to correct binary', () => {
    render(<BinaryTextTool />)
    const textarea = screen.getByPlaceholderText('Enter text to encode...')

    fireEvent.change(textarea, { target: { value: 'Hi' } })

    const encodeButtons = screen.getAllByRole('button', { name: /^encode$/i })
    fireEvent.click(encodeButtons[1])

    // H = 01001000, i = 01101001
    expect(screen.getByDisplayValue('01001000 01101001')).toBeInTheDocument()
  })

  it('switches to decode mode', () => {
    render(<BinaryTextTool />)

    // Click the decode mode button (first one)
    const decodeModeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeModeButtons[0])

    expect(screen.getByText('Binary')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter binary to decode (spaces optional)...')).toBeInTheDocument()
  })

  it('decodes binary to text', () => {
    render(<BinaryTextTool />)

    // Switch to decode mode
    const decodeModeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeModeButtons[0])

    const textarea = screen.getByPlaceholderText('Enter binary to decode (spaces optional)...')

    fireEvent.change(textarea, { target: { value: '01001000 01101001' } })

    // Click the decode action button
    const decodeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeButtons[1])

    expect(screen.getByDisplayValue('Hi')).toBeInTheDocument()
  })

  it('decodes binary without spaces', () => {
    render(<BinaryTextTool />)

    // Switch to decode mode
    const decodeModeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeModeButtons[0])

    const textarea = screen.getByPlaceholderText('Enter binary to decode (spaces optional)...')

    fireEvent.change(textarea, { target: { value: '0100000101000010' } }) // AB

    const decodeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeButtons[1])

    expect(screen.getByDisplayValue('AB')).toBeInTheDocument()
  })

  it('shows error for invalid binary characters', () => {
    render(<BinaryTextTool />)

    // Switch to decode mode
    const decodeModeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeModeButtons[0])

    const textarea = screen.getByPlaceholderText('Enter binary to decode (spaces optional)...')

    fireEvent.change(textarea, { target: { value: '01002010' } })

    const decodeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeButtons[1])

    expect(screen.getByText(/only 0 and 1 are allowed/i)).toBeInTheDocument()
  })

  it('shows error for invalid binary length', () => {
    render(<BinaryTextTool />)

    // Switch to decode mode
    const decodeModeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeModeButtons[0])

    const textarea = screen.getByPlaceholderText('Enter binary to decode (spaces optional)...')

    fireEvent.change(textarea, { target: { value: '0100001' } }) // 7 bits, not 8

    const decodeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeButtons[1])

    expect(screen.getByText(/must be a multiple of 8/i)).toBeInTheDocument()
  })

  it('resets input and output', () => {
    render(<BinaryTextTool />)
    const textarea = screen.getByPlaceholderText('Enter text to encode...') as HTMLTextAreaElement

    fireEvent.change(textarea, { target: { value: 'Test' } })

    const encodeButtons = screen.getAllByRole('button', { name: /^encode$/i })
    fireEvent.click(encodeButtons[1])

    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)

    expect(textarea.value).toBe('')
    expect(screen.queryByText('Binary')).not.toBeInTheDocument()
  })

  it('clears output when switching modes', () => {
    render(<BinaryTextTool />)
    const textarea = screen.getByPlaceholderText('Enter text to encode...')

    fireEvent.change(textarea, { target: { value: 'Test' } })

    const encodeButtons = screen.getAllByRole('button', { name: /^encode$/i })
    fireEvent.click(encodeButtons[1])

    // Verify output is shown
    expect(screen.getByText('Binary')).toBeInTheDocument()

    // Switch to decode mode
    const decodeModeButtons = screen.getAllByRole('button', { name: /^decode$/i })
    fireEvent.click(decodeModeButtons[0])

    // Output should be cleared
    expect(screen.queryByDisplayValue(/01/)).not.toBeInTheDocument()
  })
})

// Worked examples from the guide (src/guides/en/binary-text.tsx). Multi-byte
// sequences follow the UTF-8 encoding scheme of RFC 3629, section 3.
describe('textToBinary / binaryToText (UTF-8)', () => {
  it('keeps ASCII at one byte per character', () => {
    expect(textToBinary('Hi')).toBe('01001000 01101001')
    expect(textToBinary('A')).toBe('01000001')
    expect(textToBinary('Hello')).toBe('01001000 01100101 01101100 01101100 01101111')
    expect(binaryToText('01001000 01101001')).toEqual({ ok: true, text: 'Hi' })
  })

  it('encodes é (U+00E9) as two bytes', () => {
    expect(textToBinary('é')).toBe('11000011 10101001')
    expect(binaryToText('11000011 10101001')).toEqual({ ok: true, text: 'é' })
  })

  it('encodes Turkish dotless ı (U+0131) as two bytes', () => {
    expect(textToBinary('ı')).toBe('11000100 10110001')
  })

  it('encodes a CJK character (中, U+4E2D) as three bytes and round-trips it', () => {
    expect(textToBinary('中')).toBe('11100100 10111000 10101101')
    expect(binaryToText('11100100 10111000 10101101')).toEqual({ ok: true, text: '中' })
  })

  it('encodes an emoji (😀, U+1F600) as four bytes and round-trips it', () => {
    expect(textToBinary('😀')).toBe('11110000 10011111 10011000 10000000')
    expect(binaryToText(textToBinary('😀'))).toEqual({ ok: true, text: '😀' })
  })

  it('round-trips mixed text', () => {
    const text = 'Hi é 中文 😀 ı'
    expect(binaryToText(textToBinary(text))).toEqual({ ok: true, text })
  })

  it('ignores all whitespace, including line breaks, when decoding', () => {
    expect(binaryToText('0100 1000\n0110\t1001')).toEqual({ ok: true, text: 'Hi' })
  })

  it('rejects anything other than 0 and 1', () => {
    expect(binaryToText('01002010')).toEqual({ ok: false, error: 'invalidBinary' })
    expect(binaryToText('')).toEqual({ ok: false, error: 'invalidBinary' })
  })

  it('rejects a bit count that is not a multiple of 8 (a dropped leading zero)', () => {
    expect(binaryToText('1001000 01101001')).toEqual({ ok: false, error: 'invalidLength' })
  })

  it('rejects bytes that are not valid UTF-8', () => {
    // A lone Latin-1 é byte (0xE9) starts a 3-byte sequence that never continues.
    expect(binaryToText('11101001')).toEqual({ ok: false, error: 'invalidUtf8' })
    // A continuation byte (0x80) with no lead byte.
    expect(binaryToText('10000000')).toEqual({ ok: false, error: 'invalidUtf8' })
    // A truncated emoji: the first three of its four bytes.
    expect(binaryToText('11110000 10011111 10011000')).toEqual({ ok: false, error: 'invalidUtf8' })
  })

  it('produces the A-Z, a-z and 0-9 table printed in the guide', () => {
    for (const [char, bits] of asciiBinaryTable) {
      expect(textToBinary(char)).toBe(bits)
      expect(binaryToText(bits)).toEqual({ ok: true, text: char })
    }
    expect(asciiBinaryTable.map(([char]) => char).join('')).toBe(
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    )
  })
})

describe('BinaryTextTool UTF-8 in the UI', () => {
  const decode = (value: string) => {
    fireEvent.click(screen.getAllByRole('button', { name: /^decode$/i })[0])
    fireEvent.change(screen.getByPlaceholderText('Enter binary to decode (spaces optional)...'), {
      target: { value },
    })
    fireEvent.click(screen.getAllByRole('button', { name: /^decode$/i })[1])
  }

  it('encodes é to two bytes', () => {
    render(<BinaryTextTool />)
    fireEvent.change(screen.getByPlaceholderText('Enter text to encode...'), { target: { value: 'é' } })
    fireEvent.click(screen.getAllByRole('button', { name: /^encode$/i })[1])
    expect(screen.getByDisplayValue('11000011 10101001')).toBeInTheDocument()
  })

  it('decodes a CJK character', () => {
    render(<BinaryTextTool />)
    decode('11100100 10111000 10101101')
    expect(screen.getByDisplayValue('中')).toBeInTheDocument()
  })

  it('shows an error instead of garbage for invalid UTF-8', () => {
    render(<BinaryTextTool />)
    decode('11101001')
    expect(screen.getByText('These bytes are not valid UTF-8 text.')).toBeInTheDocument()
    expect(screen.queryByDisplayValue('é')).not.toBeInTheDocument()
  })
})
