import { z } from 'zod'
import { t } from '@/i18n/de-CH'
import { todayIso } from '@/domain/dates'
import { CATEGORIES, COLORS } from '@/domain/types'

const e = t.loss.errors

/** Verlust melden (ohne Konto). Grenzen entsprechen den Checks in der Tabelle loss_reports. */
export const lossReportSchema = z
  .object({
    title: z.string().trim().min(2, e.what).max(120, e.what),
    category: z.enum(CATEGORIES, { error: e.category }),
    colors: z.array(z.enum(COLORS)).max(3),
    brand: z.string().trim().max(80, e.tooLong),
    description: z.string().trim().max(1000, e.tooLong),
    privateFeature: z.string().trim().max(500, e.tooLong),
    organisationId: z.string(),
    lostLocation: z.string().trim().max(200, e.tooLong),
    lostFrom: z.string(),
    lostTo: z.string(),
    lostDateUncertain: z.boolean(),
    email: z.string().trim().email(e.email).max(200, e.tooLong),
    name: z.string().trim().max(120, e.tooLong),
  })
  .refine((v) => v.lostDateUncertain || v.lostFrom !== '', { path: ['lostFrom'], message: e.date })
  .refine((v) => v.lostDateUncertain || v.lostTo <= todayIso(), { path: ['lostFrom'], message: e.future })
  .refine((v) => v.lostDateUncertain || v.lostTo === '' || v.lostFrom === '' || v.lostTo >= v.lostFrom, {
    path: ['lostFrom'],
    message: e.range,
  })

export type LossReportValues = z.infer<typeof lossReportSchema>
