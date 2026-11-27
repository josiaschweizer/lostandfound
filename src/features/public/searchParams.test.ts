import { describe, expect, it } from 'vitest'
import { EMPTY_FILTERS, type CatalogFilters } from '@/domain/search'
import { filtersToParams, lossReportUrl, parseFilters, searchUrl } from './searchParams'

const parse = (query: string) => parseFilters(new URLSearchParams(query))

const FULL: CatalogFilters = {
  query: 'schwarzer Rucksack',
  category: 'bags',
  colors: ['black', 'grey'],
  from: '2026-11-01',
  to: '2026-11-20',
  officeId: '9f1c2d3e-0000-4000-8000-000000000001',
}

describe('URL → Filter', () => {
  it('liefert ohne Parameter die leeren Filter', () => {
    expect(parse('')).toEqual(EMPTY_FILTERS)
  })

  it('liest alle Parameter', () => {
    expect(parse('q=schwarzer+Rucksack&kat=bags&farbe=black,grey&von=2026-11-01&bis=2026-11-20&stelle=9f1c2d3e-0000-4000-8000-000000000001')).toEqual(FULL)
  })

  it('verwirft unbekannte Kategorien', () => {
    expect(parse('kat=autos').category).toBe('')
    expect(parse('kat=BAGS').category).toBe('')
    expect(parse('kat=').category).toBe('')
  })

  it('behält nur gültige Farben', () => {
    expect(parse('farbe=blue,lila,,red').colors).toEqual(['blue', 'red'])
    expect(parse('farbe=lila').colors).toEqual([])
  })

  it('liest mehrere Farben in der Reihenfolge der URL', () => {
    expect(parse('farbe=multicolor,black,white').colors).toEqual(['multicolor', 'black', 'white'])
  })

  it('verwirft ungültige Datumswerte', () => {
    expect(parse('von=gestern&bis=2026-1-5')).toMatchObject({ from: '', to: '' })
    expect(parse('von=2026-02-30&bis=2026-13-01')).toMatchObject({ from: '', to: '' })
    expect(parse('von=2026-11-01T10:00&bis=20261120')).toMatchObject({ from: '', to: '' })
  })

  it('akzeptiert einen Schalttag', () => {
    expect(parse('von=2028-02-29').from).toBe('2028-02-29')
    expect(parse('von=2026-02-29').from).toBe('')
  })

  it('liest «von» und «bis» unabhängig voneinander', () => {
    expect(parse('von=2026-11-01')).toMatchObject({ from: '2026-11-01', to: '' })
    expect(parse('bis=2026-11-20')).toMatchObject({ from: '', to: '2026-11-20' })
    expect(parse('von=2026-11-20&bis=2026-11-20')).toMatchObject({ from: '2026-11-20', to: '2026-11-20' })
  })

  it('liest die Fundstelle', () => {
    expect(parse('stelle=abc').officeId).toBe('abc')
  })
})

describe('Filter → URL', () => {
  it('lässt leere Werte weg', () => {
    expect(filtersToParams(EMPTY_FILTERS).toString()).toBe('')
    expect(filtersToParams({ query: '', colors: [] }).toString()).toBe('')
  })

  it('schreibt alle gesetzten Werte', () => {
    const params = filtersToParams(FULL)
    expect(params.get('q')).toBe('schwarzer Rucksack')
    expect(params.get('kat')).toBe('bags')
    expect(params.get('farbe')).toBe('black,grey')
    expect(params.get('von')).toBe('2026-11-01')
    expect(params.get('bis')).toBe('2026-11-20')
    expect(params.get('stelle')).toBe(FULL.officeId)
  })

  it('baut die Such-URL', () => {
    expect(searchUrl({})).toBe('/suche')
    expect(searchUrl({ category: 'keys', colors: ['red'] })).toBe('/suche?kat=keys&farbe=red')
  })

  it('übernimmt Angaben aus der Suche in die Verlustmeldung', () => {
    expect(lossReportUrl({})).toBe('/verlust-melden')
    expect(lossReportUrl({ query: '  Jacke ', category: 'clothing', colors: ['blue'] }, 'berufsschule-musterstadt')).toBe(
      '/verlust-melden?titel=Jacke&kat=clothing&farbe=blue&stelle=berufsschule-musterstadt',
    )
  })
})

describe('Roundtrip', () => {
  it('ergibt nach Schreiben und Lesen dieselben Filter', () => {
    expect(parseFilters(filtersToParams(FULL))).toEqual(FULL)
  })

  it('funktioniert mit Sonderzeichen in der Suche', () => {
    const filters: CatalogFilters = { ...EMPTY_FILTERS, query: 'Etui «L. K.» & Schlüssel' }
    expect(parseFilters(new URLSearchParams(filtersToParams(filters).toString()))).toEqual(filters)
  })

  it('verwirft beim Lesen ungültige Teile und behält den Rest', () => {
    const params = filtersToParams(FULL)
    params.set('kat', 'autos')
    params.set('von', '2026-02-30')
    expect(parseFilters(params)).toEqual({ ...FULL, category: '', from: '' })
  })
})
