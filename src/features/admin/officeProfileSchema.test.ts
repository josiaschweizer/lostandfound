import { describe, expect, it } from 'vitest'
import { t } from '@/i18n/de-CH'
import { officeProfileSchema, type OfficeProfileInput } from './officeProfileSchema'

const e = t.admin.office.errors

const valid: OfficeProfileInput = {
  dropOffLocation: 'Sekretariat, Raum A012',
  openingHours: 'Mo–Fr 7.30–16.30 Uhr',
  pickupRules: '',
  contactEmail: 'sekretariat@bs-musterstadt.example',
  contactPhone: '',
  retentionDays: '90',
}

const errorsFor = (values: unknown): Record<string, string> => {
  const result = officeProfileSchema.safeParse(values)
  if (result.success) return {}
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) errors[issue.path.join('.')] ??= issue.message
  return errors
}

describe('officeProfileSchema', () => {
  it('akzeptiert ein vollständiges Profil und wandelt die Frist in eine Zahl um', () => {
    expect(errorsFor(valid)).toEqual({})
    expect(officeProfileSchema.parse(valid).retentionDays).toBe(90)
  })

  it('verlangt Abgabeort, Öffnungszeiten und E-Mail', () => {
    expect(errorsFor({ ...valid, dropOffLocation: ' ', openingHours: '', contactEmail: '' })).toEqual({
      dropOffLocation: e.required,
      openingHours: e.required,
      contactEmail: e.email,
    })
  })

  it('prüft das E-Mail-Format', () => {
    expect(errorsFor({ ...valid, contactEmail: 'sekretariat' })).toEqual({ contactEmail: e.email })
  })

  it('prüft die maximalen Längen', () => {
    expect(Object.keys(errorsFor({ ...valid, dropOffLocation: 'x'.repeat(201) }))).toEqual(['dropOffLocation'])
    expect(Object.keys(errorsFor({ ...valid, openingHours: 'x'.repeat(201) }))).toEqual(['openingHours'])
    expect(Object.keys(errorsFor({ ...valid, pickupRules: 'x'.repeat(1001) }))).toEqual(['pickupRules'])
    expect(Object.keys(errorsFor({ ...valid, contactPhone: '1'.repeat(41) }))).toEqual(['contactPhone'])
  })

  it('erlaubt eine Aufbewahrungsfrist von 1 bis 3650 Tagen', () => {
    expect(errorsFor({ ...valid, retentionDays: '1' })).toEqual({})
    expect(errorsFor({ ...valid, retentionDays: '3650' })).toEqual({})
    expect(errorsFor({ ...valid, retentionDays: '0' })).toEqual({ retentionDays: e.retention })
    expect(errorsFor({ ...valid, retentionDays: '3651' })).toEqual({ retentionDays: e.retention })
  })

  it('lehnt Kommazahlen und Text als Frist ab', () => {
    expect(Object.keys(errorsFor({ ...valid, retentionDays: '30.5' }))).toEqual(['retentionDays'])
    expect(Object.keys(errorsFor({ ...valid, retentionDays: 'neunzig' }))).toEqual(['retentionDays'])
  })
})
