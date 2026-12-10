import { describe, it, expect, vi, afterEach } from 'vitest'
import { secureRandomInt, secureRandomString } from '../secure-random'

afterEach(() => {
  vi.restoreAllMocks()
})

// Feeds the given 32-bit values to crypto.getRandomValues, one per call.
const mockRandomValues = (values: number[]) => {
  const queue = [...values]
  return vi
    .spyOn(crypto, 'getRandomValues')
    .mockImplementation(<T extends ArrayBufferView | null>(array: T): T => {
      if (array instanceof Uint32Array) array[0] = queue.shift() ?? 0
      return array
    })
}

describe('secureRandomInt', () => {
  it('rejects values from the biased top range and redraws', () => {
    // For max = 10, values >= 2^32 - (2^32 % 10) = 4294967290 must be rejected.
    const spy = mockRandomValues([4294967295, 4294967290, 4294967289])
    expect(secureRandomInt(10)).toBe(4294967289 % 10)
    expect(spy).toHaveBeenCalledTimes(3)
  })

  it('accepts the largest unbiased value on the first draw', () => {
    const spy = mockRandomValues([4294967289])
    expect(secureRandomInt(10)).toBe(9)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('stays within [0, max)', () => {
    for (let i = 0; i < 1000; i++) {
      const value = secureRandomInt(62)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(62)
    }
  })

  it('rejects invalid bounds', () => {
    expect(() => secureRandomInt(0)).toThrow(RangeError)
    expect(() => secureRandomInt(1.5)).toThrow(RangeError)
    expect(() => secureRandomInt(2 ** 32 + 1)).toThrow(RangeError)
  })
})

describe('secureRandomString', () => {
  it('builds a string of the requested length from the charset', () => {
    const value = secureRandomString('abc', 64)
    expect(value).toHaveLength(64)
    expect(value).toMatch(/^[abc]+$/)
  })

  it('rejects an empty charset', () => {
    expect(() => secureRandomString('', 8)).toThrow(RangeError)
  })
})
