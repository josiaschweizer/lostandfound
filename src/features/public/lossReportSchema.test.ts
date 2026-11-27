import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { t } from '@/i18n/de-CH'
import { lossReportSchema, type LossReportValues } from './lossReportSchema'

const e = t.loss.errors

const valid: LossReportValues = {
  title: 'Schwarze Ohrhörer',
  category: 'electronics',
  colors: ['black'],
  brand: '',
  description: '',
  privateFeature: '',
  organisationId: '',
  lostLocation: '',
  lostFrom: '2026-11-20',
  lostTo: '2026-11-20',
  lostDateUncertain: false,
  email: 'luca@example.ch',
  name: '',
}

/** Fehlermeldungen pro Feld (erste Meldung je Pfad). */
const errorsFor = (values: unknown): Record<string, string> => {
  const result = lossReportSchema.safeParse(values)
  if (result.success) return {}
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.')
    errors[key] ??= issue.message
  }
  return errors
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-26T12:00:00+01:00'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('lossReportSchema', () => {
  it('akzeptiert eine vollständige Meldung', () => {
    expect(errorsFor(valid)).toEqual({})
  })

  it('verlangt Titel, Kategorie und E-Mail', () => {
    expect(errorsFor({ ...valid, title: ' ', category: '', email: '' })).toEqual({ title: e.what, category: e.category, email: e.email })
  })

  it('prüft die Länge des Titels (2 bis 120 Zeichen, ohne Leerzeichen am Rand)', () => {
    expect(errorsFor({ ...valid, title: ' a ' })).toEqual({ title: e.what })
    expect(errorsFor({ ...valid, title: 'ab' })).toEqual({})
    expect(errorsFor({ ...valid, title: 'x'.repeat(120) })).toEqual({})
    expect(errorsFor({ ...valid, title: 'x'.repeat(121) })).toEqual({ title: e.what })
  })

  it('prüft die maximalen Längen der freien Felder', () => {
    expect(errorsFor({ ...valid, brand: 'x'.repeat(80), description: 'x'.repeat(1000), privateFeature: 'x'.repeat(500), lostLocation: 'x'.repeat(200), name: 'x'.repeat(120) })).toEqual({})
    expect(errorsFor({ ...valid, brand: 'x'.repeat(81) })).toEqual({ brand: e.tooLong })
    expect(errorsFor({ ...valid, description: 'x'.repeat(1001) })).toEqual({ description: e.tooLong })
    expect(errorsFor({ ...valid, privateFeature: 'x'.repeat(501) })).toEqual({ privateFeature: e.tooLong })
    expect(errorsFor({ ...valid, lostLocation: 'x'.repeat(201) })).toEqual({ lostLocation: e.tooLong })
    expect(errorsFor({ ...valid, name: 'x'.repeat(121) })).toEqual({ name: e.tooLong })
  })

  it('erlaubt höchstens drei Farben und nur bekannte Farben', () => {
    expect(errorsFor({ ...valid, colors: ['black', 'white', 'red'] })).toEqual({})
    expect(Object.keys(errorsFor({ ...valid, colors: ['black', 'white', 'red', 'blue'] }))).toEqual(['colors'])
    expect(Object.keys(errorsFor({ ...valid, colors: ['lila'] }))).toEqual(['colors.0'])
  })

  it('prüft das E-Mail-Format', () => {
    for (const email of ['luca', 'luca@', 'luca@example', '@example.ch', 'luca @example.ch']) {
      expect(errorsFor({ ...valid, email })).toEqual({ email: e.email })
    }
    expect(errorsFor({ ...valid, email: '  luca@example.ch  ' })).toEqual({})
    expect(lossReportSchema.parse({ ...valid, email: '  luca@example.ch  ' }).email).toBe('luca@example.ch')
  })

  it('verlangt ein Datum oder «Weiss nicht genau»', () => {
    expect(errorsFor({ ...valid, lostFrom: '', lostTo: '' })).toEqual({ lostFrom: e.date })
    expect(errorsFor({ ...valid, lostFrom: '', lostTo: '', lostDateUncertain: true })).toEqual({})
  })

  it('lehnt ein Datum in der Zukunft ab', () => {
    expect(errorsFor({ ...valid, lostFrom: '2026-11-26', lostTo: '2026-11-26' })).toEqual({})
    expect(errorsFor({ ...valid, lostFrom: '2026-11-27', lostTo: '2026-11-27' })).toEqual({ lostFrom: e.future })
  })

  it('lehnt ein Enddatum vor dem Startdatum ab', () => {
    expect(errorsFor({ ...valid, lostFrom: '2026-11-20', lostTo: '2026-11-19' })).toEqual({ lostFrom: e.range })
    expect(errorsFor({ ...valid, lostFrom: '2026-11-19', lostTo: '2026-11-20' })).toEqual({})
    expect(errorsFor({ ...valid, lostFrom: '2026-11-20', lostTo: '2026-11-19', lostDateUncertain: true })).toEqual({})
  })
})
