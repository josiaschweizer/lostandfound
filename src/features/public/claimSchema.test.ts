import { describe, expect, it } from 'vitest'
import { t } from '@/i18n/de-CH'
import { claimSchema, type ClaimValues } from './claimSchema'

const e = t.claim.errors

const valid: ClaimValues = {
  recognitionText: 'Auf dem Etui ist hinten L. K. eingraviert.',
  email: 'lea@example.ch',
  name: 'Lea Brunner',
  phone: '',
  message: '',
  pickupByOther: false,
  pickupPersonName: '',
}

const errorsFor = (values: unknown): Record<string, string> => {
  const result = claimSchema.safeParse(values)
  if (result.success) return {}
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) errors[issue.path.join('.')] ??= issue.message
  return errors
}

describe('claimSchema', () => {
  it('akzeptiert eine vollständige Anfrage', () => {
    expect(errorsFor(valid)).toEqual({})
  })

  it('verlangt Erkennungsmerkmal, E-Mail und Name', () => {
    expect(errorsFor({ ...valid, recognitionText: '', email: '', name: '  ' })).toEqual({
      recognitionText: e.recognition,
      email: e.email,
      name: e.name,
    })
  })

  it('verlangt beim Erkennungsmerkmal 10 bis 1000 Zeichen', () => {
    expect(errorsFor({ ...valid, recognitionText: ' 123456789 ' })).toEqual({ recognitionText: e.recognition })
    expect(errorsFor({ ...valid, recognitionText: '1234567890' })).toEqual({})
    expect(errorsFor({ ...valid, recognitionText: 'x'.repeat(1000) })).toEqual({})
    expect(errorsFor({ ...valid, recognitionText: 'x'.repeat(1001) })).toEqual({ recognitionText: e.tooLong })
  })

  it('prüft die maximalen Längen', () => {
    expect(errorsFor({ ...valid, name: 'x'.repeat(121) })).toEqual({ name: e.tooLong })
    expect(errorsFor({ ...valid, phone: '1'.repeat(41) })).toEqual({ phone: e.tooLong })
    expect(errorsFor({ ...valid, message: 'x'.repeat(1001) })).toEqual({ message: e.tooLong })
    expect(errorsFor({ ...valid, email: `${'x'.repeat(190)}@example.ch` })).toEqual({ email: e.tooLong })
  })

  it('prüft das E-Mail-Format', () => {
    expect(errorsFor({ ...valid, email: 'lea.example.ch' })).toEqual({ email: e.email })
  })

  it('verlangt bei Abholung durch eine andere Person deren Namen', () => {
    expect(errorsFor({ ...valid, pickupByOther: true })).toEqual({ pickupPersonName: e.pickupPerson })
    expect(errorsFor({ ...valid, pickupByOther: true, pickupPersonName: '   ' })).toEqual({ pickupPersonName: e.pickupPerson })
    expect(errorsFor({ ...valid, pickupByOther: true, pickupPersonName: 'Mia Brunner' })).toEqual({})
    expect(errorsFor({ ...valid, pickupByOther: false, pickupPersonName: '' })).toEqual({})
  })
})
