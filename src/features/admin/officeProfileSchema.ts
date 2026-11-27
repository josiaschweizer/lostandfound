import { z } from 'zod'
import { t } from '@/i18n/de-CH'

const e = t.admin.office.errors

/** Fundstellen-Profil (nur Admin). Aufbewahrungsfrist zwischen 1 und 3650 Tagen. */
export const officeProfileSchema = z.object({
  dropOffLocation: z.string().trim().min(1, e.required).max(200),
  openingHours: z.string().trim().min(1, e.required).max(200),
  pickupRules: z.string().trim().max(1000),
  contactEmail: z.string().trim().email(e.email),
  contactPhone: z.string().trim().max(40),
  retentionDays: z.coerce.number<string>().int().min(1, e.retention).max(3650, e.retention),
})

export type OfficeProfileInput = z.input<typeof officeProfileSchema>
export type OfficeProfileValues = z.output<typeof officeProfileSchema>
