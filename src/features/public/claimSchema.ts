import { z } from 'zod'
import { t } from '@/i18n/de-CH'

const e = t.claim.errors

/** «Das gehört mir» – Rückgabe-Anfrage ohne Konto. Grenzen entsprechen den Checks in der Tabelle return_requests. */
export const claimSchema = z
  .object({
    recognitionText: z.string().trim().min(10, e.recognition).max(1000, e.tooLong),
    email: z.string().trim().email(e.email).max(200, e.tooLong),
    name: z.string().trim().min(1, e.name).max(120, e.tooLong),
    phone: z.string().trim().max(40, e.tooLong),
    message: z.string().trim().max(1000, e.tooLong),
    pickupByOther: z.boolean(),
    pickupPersonName: z.string().trim().max(120, e.tooLong),
  })
  .refine((v) => !v.pickupByOther || v.pickupPersonName.length > 0, { path: ['pickupPersonName'], message: e.pickupPerson })

export type ClaimValues = z.infer<typeof claimSchema>
