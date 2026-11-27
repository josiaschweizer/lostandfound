import { describe, expect, it } from 'vitest'
import { t } from '@/i18n/de-CH'
import { AppError, parseResponse } from './errors'
import { aiStatsSchema, matchCountsSchema, matchListSchema, myClaimSchema, myLossSchema, savedItemSchema } from './rpcSchemas'

const match = {
  id: 'item-1',
  itemNumber: 'BSM-2026-0006',
  title: 'Kabellose Ohrhörer',
  category: 'electronics',
  colors: ['white'],
  brand: null,
  foundOn: '2026-11-20',
  foundLocation: 'Mensa',
  publicDescription: '',
  photoPath: null,
  status: 'available',
  organisationId: 'org-1',
  organisationName: 'Berufsschule Musterstadt',
  organisationSlug: 'berufsschule-musterstadt',
  reasons: ['farbe'],
}

describe('parseResponse', () => {
  it('liefert gültige Antworten ohne unbekannte Felder', () => {
    expect(parseResponse(matchListSchema, [{ ...match, internalNote: 'geheim' }])).toEqual([match])
  })

  it('wirft bei ungültigen Antworten eine AppError mit verständlicher Meldung', () => {
    const call = () => parseResponse(matchListSchema, [{ ...match, category: 'autos' }])
    expect(call).toThrow(AppError)
    expect(call).toThrow(t.common.unexpected)
    expect(() => parseResponse(matchListSchema, { not: 'a list' })).toThrow(AppError)
  })

  it('prüft die Antwort von save_item', () => {
    expect(parseResponse(savedItemSchema, { id: 'item-1', itemNumber: 'BSM-2026-0007' })).toEqual({ id: 'item-1', itemNumber: 'BSM-2026-0007' })
    expect(() => parseResponse(savedItemSchema, { id: 'item-1' })).toThrow(AppError)
  })

  it('prüft Zähler und Kennzahlen', () => {
    expect(parseResponse(matchCountsSchema, { reports: { a: 2 }, items: {} })).toEqual({ reports: { a: 2 }, items: {} })
    expect(() => parseResponse(matchCountsSchema, { reports: { a: '2' }, items: {} })).toThrow(AppError)
    expect(parseResponse(aiStatsSchema, { kiOnlyMatches: 1, assistedForms: 0 })).toEqual({ kiOnlyMatches: 1, assistedForms: 0 })
  })

  it('akzeptiert eine geschlossene Meldung ohne Treffer und E-Mails', () => {
    const loss = {
      id: 'loss-1', organisationId: null, organisationName: null, title: 'Rucksack', category: 'bags', colors: [], brand: null,
      description: '', lostLocation: '', lostFrom: '2026-11-19', lostTo: '2026-11-20', lostDateUncertain: false,
      reporterName: null, notify: true, status: 'closed', createdAt: '2026-11-20T12:00:00+00:00', closedAt: '2026-11-21T08:00:00+00:00',
      matches: [], emails: [],
    }
    expect(parseResponse(myLossSchema, loss)).toMatchObject({ id: 'loss-1', status: 'closed', matches: [] })
  })

  it('akzeptiert eine offene Anfrage ohne Abholangaben', () => {
    const claim = {
      status: 'open', claimantName: 'Lea', pickupByOther: false, pickupPersonName: null, pickupInstructions: null, decisionNote: null,
      createdAt: '2026-11-21T08:00:00+00:00', confirmedAt: null, rejectedAt: null, completedAt: null,
      item: { id: 'item-1', title: 'Etui', itemNumber: 'BSM-2026-0001', category: 'other', colors: ['black'], photoPath: null },
      office: { name: 'BSM', slug: 'bsm', address: 'Schulstrasse 1', contactEmail: 'a@b.ch', dropOffLocation: null, openingHours: null, pickupRules: null },
      emails: [{ id: 'm1', subject: 'Danke', body: 'Hallo', linkPath: null, createdAt: '2026-11-21T08:00:00+00:00', deliveryStatus: 'skipped' }],
    }
    expect(parseResponse(myClaimSchema, claim)).toMatchObject({ status: 'open', office: { dropOffLocation: null } })
  })
})
