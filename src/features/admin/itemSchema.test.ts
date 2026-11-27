import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { t } from '@/i18n/de-CH'
import { itemSchema, type ItemValues } from './itemSchema'

const e = t.admin.itemForm.errors

const valid: ItemValues = {
  title: 'Grauer Rucksack',
  category: 'bags',
  colors: ['grey'],
  foundLocation: 'Mensa',
  storageLocation: 'Sekretariat, Kiste A',
  foundOn: '2026-11-25',
  brand: 'Deuter',
  publicDescription: '',
  identifyingFeature: '',
  internalNote: '',
  isPublic: true,
}

const errorsFor = (values: unknown): Record<string, string> => {
  const result = itemSchema.safeParse(values)
  if (result.success) return {}
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) errors[issue.path.join('.')] ??= issue.message
  return errors
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-26T12:00:00+01:00'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('itemSchema', () => {
  it('akzeptiert einen vollständigen Fund', () => {
    expect(errorsFor(valid)).toEqual({})
  })

  it('verlangt die sechs Pflichtfelder', () => {
    expect(errorsFor({ ...valid, title: '', category: '', colors: [], foundLocation: ' ', storageLocation: '', foundOn: '' })).toEqual({
      title: e.title,
      category: e.category,
      colors: e.colors,
      foundLocation: e.foundLocation,
      storageLocation: e.storageLocation,
      foundOn: e.foundOn,
    })
  })

  it('prüft die Länge des Titels', () => {
    expect(errorsFor({ ...valid, title: 'x' })).toEqual({ title: e.title })
    expect(errorsFor({ ...valid, title: 'x'.repeat(120) })).toEqual({})
    expect(errorsFor({ ...valid, title: 'x'.repeat(121) })).toEqual({ title: e.title })
  })

  it('erlaubt eine bis drei Farben', () => {
    expect(errorsFor({ ...valid, colors: ['grey', 'black', 'red'] })).toEqual({})
    expect(Object.keys(errorsFor({ ...valid, colors: ['grey', 'black', 'red', 'blue'] }))).toEqual(['colors'])
  })

  it('prüft die maximalen Längen', () => {
    expect(errorsFor({ ...valid, foundLocation: 'x'.repeat(201) })).toEqual({ foundLocation: e.tooLong })
    expect(errorsFor({ ...valid, storageLocation: 'x'.repeat(201) })).toEqual({ storageLocation: e.tooLong })
    expect(errorsFor({ ...valid, brand: 'x'.repeat(81) })).toEqual({ brand: e.tooLong })
    expect(errorsFor({ ...valid, publicDescription: 'x'.repeat(1001) })).toEqual({ publicDescription: e.tooLong })
    expect(errorsFor({ ...valid, identifyingFeature: 'x'.repeat(501) })).toEqual({ identifyingFeature: e.tooLong })
    expect(errorsFor({ ...valid, internalNote: 'x'.repeat(1001) })).toEqual({ internalNote: e.tooLong })
  })

  it('lehnt ein Funddatum in der Zukunft ab', () => {
    expect(errorsFor({ ...valid, foundOn: '2026-11-26' })).toEqual({})
    expect(errorsFor({ ...valid, foundOn: '2026-11-27' })).toEqual({ foundOn: e.foundOn })
  })

  it('verwendet für «heute» die Schweizer Zeitzone', () => {
    // 23:30 UTC am 26.11. ist in Zürich bereits der 27.11.
    vi.setSystemTime(new Date('2026-11-26T23:30:00Z'))
    expect(errorsFor({ ...valid, foundOn: '2026-11-27' })).toEqual({})
  })
})
