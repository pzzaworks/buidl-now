import { describe, it, expect, vi, afterEach } from 'vitest'
import { createTranslator } from 'next-intl'
import { CrontabFieldCountError, parseCrontab } from '../crontab-guru'
import type { CronDescriptionTranslator } from '@/lib/cron'
import messages from '@/i18n/messages/en.json'

// Every description, normalized field list, run list and error message in
// src/guides/en/crontab-guru.tsx comes from these runs. Run times depend on the
// runtime's time zone, so the only run list asserted is one every zone shares.

const t = createTranslator({ locale: 'en', messages, namespace: 'toolUI.crontab-guru' })
const translate: CronDescriptionTranslator = (key, values) => t(key, values)

function crontab(expression: string) {
  const { description, fields, runs } = parseCrontab(expression, 5, translate, 'en')
  return { description, fields: fields.join(' '), runs }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('Crontab Guru guide examples', () => {
  it.each([
    ['*/15 * * * *', 'Every 15 minutes', '*/15 * * * *'],
    ['0 9 * * MON-FRI', 'at minute 0, at hour 9, on weekdays 1-5', '0 9 * * 1-5'],
    ['0 */2 * * *', 'at minute 0, every 2 hours', '0 */2 * * *'],
    ['30 4 1,15 * *', 'at minute 30, at hour 4, on day 1,15 of the month', '30 4 1,15 * *'],
    ['0 12 * JAN,JUL *', 'at minute 0, at hour 12, in months 1,7', '0 12 * 1,7 *'],
    ['5 4 * * sun', 'at minute 5, at hour 4, on Sunday', '5 4 * * 0'],
    ['0 0 * * 7', 'at minute 0, at hour 0, on Sunday', '0 0 * * 0'],
    ['@weekly', 'at minute 0, at hour 0, on Sunday', '0 0 * * 0'],
    ['@yearly', 'at minute 0, at hour 0, on day 1 of the month, in January', '0 0 1 1 *'],
    ['@daily', 'At midnight every day', '0 0 * * *'],
    ['23 0-20/2 * * *', 'Runs according to schedule', '23 0-20/2 * * *'],
    ['0 0 1-7 * 1', 'Runs according to schedule', '0 0 1-7 * 1'],
    ['0 0 L * *', 'Runs according to schedule', '0 0 L * *'],
  ])('%s', (expression, description, fields) => {
    expect(crontab(expression)).toMatchObject({ description, fields })
  })

  it('lists the next five runs in UTC', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-01-15T10:07:00.000Z'))
    expect(crontab('*/15 * * * *').runs).toEqual([
      '2026-01-15T10:15:00.000Z',
      '2026-01-15T10:30:00.000Z',
      '2026-01-15T10:45:00.000Z',
      '2026-01-15T11:00:00.000Z',
      '2026-01-15T11:15:00.000Z',
    ])
  })

  it.each([
    ['60 * * * *', 'Constraint error, got value 60 expected range 0-59'],
    ['0 0 * * 8', 'Constraint error, got value 8 expected range 0-7'],
    ['0 0 * 13 *', 'Constraint error, got value 13 expected range 1-12'],
    ['a b c d e', 'Invalid characters, got value: a'],
  ])('rejects %s', (expression, message) => {
    expect(() => crontab(expression)).toThrow(message)
  })

  it.each(['@reboot', '@midnight', '0 30 9 * * *', '* * * *'])('requires five fields or a macro: %s', (expression) => {
    expect(() => crontab(expression)).toThrow(CrontabFieldCountError)
  })

  it('has the field count message the guide quotes', () => {
    expect(t('errorFieldCount')).toBe(
      'A crontab schedule has exactly 5 fields (minute hour day-of-month month day-of-week) or is a macro such as @daily.',
    )
  })
})
