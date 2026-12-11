import { createHmac } from 'node:crypto'
import { describe, it, expect } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { JwtDecoderTool } from '../jwt-decoder'
import { exampleJwt, exampleJwtHeader, exampleJwtPayload, exampleJwtSignature } from '@/guides/en/jwt-decoder'

// Checks the examples in src/guides/en/jwt-decoder.tsx against the tool.

function decode(token: string) {
  cleanup()
  render(<JwtDecoderTool />)
  fireEvent.change(screen.getByPlaceholderText(/Paste your JWT token here/), { target: { value: token } })
  const fields = Array.from(document.querySelectorAll('textarea[readonly], input[readonly]')).map(
    (el) => (el as HTMLTextAreaElement).value,
  )
  return { fields, text: document.body.textContent ?? '' }
}

const segment = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

describe('jwt-decoder guide examples', () => {
  it('decodes the example token', () => {
    const { fields, text } = decode(exampleJwt)
    expect(fields[1]).toBe('{\n  "alg": "HS256",\n  "typ": "JWT"\n}')
    expect(fields[3]).toBe('{\n  "sub": "1234567890",\n  "name": "John Doe",\n  "iat": 1516239022\n}')
    expect(fields[4]).toBe(exampleJwtSignature)
    expect(text).toContain('Issued At (iat):')
    expect(new Date(1516239022 * 1000).toISOString()).toBe('2018-01-18T01:30:22.000Z')
  })

  it('builds the example token from its decoded parts', () => {
    const [header, payload, signature] = exampleJwt.split('.')
    expect(header).toBe(segment(exampleJwtHeader))
    expect(payload).toBe(segment(exampleJwtPayload))
    expect(signature).toBe(exampleJwtSignature)
    // jwt.io signs its sample with this published demo secret.
    expect(createHmac('sha256', 'your-256-bit-secret').update(`${header}.${payload}`).digest('base64url')).toBe(
      exampleJwtSignature,
    )
  })

  it.each([
    ['abc.def', 'Invalid JWT format. A JWT must have exactly 3 parts separated by dots.'],
    ['a.b.c.d.e', 'Invalid JWT format. A JWT must have exactly 3 parts separated by dots.'],
    [`Bearer ${exampleJwt}`, 'Invalid base64 encoding'],
    [`${Buffer.from('not json').toString('base64url')}.${segment({ sub: '1' })}.sig`, 'Invalid JSON in header'],
    [`${segment({ alg: 'none' })}.${Buffer.from('not json').toString('base64url')}.`, 'Invalid JSON in payload'],
  ])('reports an error for %s', (token, message) => {
    expect(decode(token).text).toContain(message)
  })

  it('accepts an empty signature', () => {
    const { fields } = decode(`${segment({ alg: 'none' })}.${segment({ sub: '1' })}.`)
    expect(fields[4]).toBe('')
  })

  it('decodes non-ASCII claims as UTF-8', () => {
    const token = `${segment({ alg: 'HS256', typ: 'JWT' })}.${segment({ name: 'José Müller' })}.sig`
    expect(decode(token).fields[3]).toContain('"name": "José Müller"')
    const other = `${segment({ alg: 'HS256', typ: 'JWT' })}.${segment({ name: '山田 😀' })}.sig`
    expect(decode(other).fields[3]).toContain('"name": "山田 😀"')
  })
})
