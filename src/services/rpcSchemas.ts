import { z } from 'zod'
import { Constants } from '@/lib/database.types'

/**
 * Schlanke zod-Schemas für die jsonb-Antworten der Datenbankfunktionen (supabase/migrations).
 * Unbekannte Felder werden entfernt; fehlende optionale Felder bekommen in den Mappern Standardwerte.
 */
const enums = Constants.public.Enums

const category = z.enum(enums.item_category)
const colors = z.array(z.enum(enums.item_color)).nullish()
const text = z.string().nullish()

/** public_match_json (+ source, isPublic, notifiedAt aus match_for_loss / get_my_loss) */
export const matchItemSchema = z.object({
  id: z.string(),
  organisationId: z.string(),
  organisationName: z.string(),
  organisationSlug: z.string(),
  itemNumber: z.string(),
  title: z.string(),
  category,
  colors,
  brand: text,
  foundOn: z.string(),
  foundLocation: z.string(),
  publicDescription: text,
  photoPath: text,
  status: z.enum(enums.item_status),
  reasons: z.array(z.string()).nullish(),
  score: z.number().optional(),
  isPublic: z.boolean().optional(),
  notifiedAt: text,
  source: z.string().optional(),
})
export type MatchItemJson = z.infer<typeof matchItemSchema>

export const matchListSchema = z.array(matchItemSchema)

/** E-Mails auf den Seiten «Deine Meldung» / «Deine Anfrage» */
export const emailJsonSchema = z.object({
  id: z.string(),
  subject: z.string(),
  body: z.string(),
  linkPath: text,
  createdAt: z.string(),
  deliveryStatus: z.enum(enums.email_delivery_status),
})

/** get_my_loss */
export const myLossSchema = z.object({
  id: z.string(),
  organisationId: text,
  organisationName: text,
  title: z.string(),
  category,
  colors,
  brand: text,
  description: text,
  lostLocation: text,
  lostFrom: z.string(),
  lostTo: z.string(),
  lostDateUncertain: z.boolean().nullish(),
  reporterName: text,
  status: z.enum(enums.loss_report_status),
  createdAt: z.string(),
  closedAt: text,
  matches: matchListSchema.nullish(),
  emails: z.array(emailJsonSchema).nullish(),
})

/** get_my_claim */
export const myClaimSchema = z.object({
  status: z.enum(enums.request_status),
  claimantName: z.string(),
  pickupByOther: z.boolean().nullish(),
  pickupPersonName: text,
  pickupInstructions: text,
  decisionNote: text,
  createdAt: z.string(),
  confirmedAt: text,
  rejectedAt: text,
  completedAt: text,
  item: z.object({
    id: z.string(),
    title: z.string(),
    itemNumber: z.string(),
    category,
    colors,
    photoPath: text,
  }),
  office: z.object({
    name: z.string(),
    slug: z.string(),
    address: z.string(),
    contactEmail: z.string(),
    dropOffLocation: text,
    openingHours: text,
    pickupRules: text,
  }),
  emails: z.array(emailJsonSchema).nullish(),
})

/** save_item */
export const savedItemSchema = z.object({ id: z.string(), itemNumber: z.string() })

/** match_for_item */
export const reportMatchSchema = z.object({
  reportId: z.string(),
  title: z.string(),
  category,
  colors,
  lostFrom: z.string(),
  lostTo: z.string(),
  lostLocation: text,
  isUnknownOffice: z.boolean().nullish(),
  createdAt: z.string(),
  score: z.number(),
  reasons: z.array(z.string()).nullish(),
  notifiedAt: text,
  source: z.string().optional(),
})
export const reportMatchListSchema = z.array(reportMatchSchema)

/** staff_match_counts */
export const matchCountsSchema = z.object({
  reports: z.record(z.string(), z.number()),
  items: z.record(z.string(), z.number()),
})

/** ai_stats */
export const aiStatsSchema = z.object({ kiOnlyMatches: z.number(), assistedForms: z.number() })
