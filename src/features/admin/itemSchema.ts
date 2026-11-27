import { z } from 'zod'
import { t } from '@/i18n/de-CH'
import { todayIso } from '@/domain/dates'
import { CATEGORIES, COLORS } from '@/domain/types'

const e = t.admin.itemForm.errors

/** Fund erfassen oder bearbeiten. Grenzen entsprechen den Checks in found_items und found_item_internal. */
export const itemSchema = z.object({
  title: z.string().trim().min(2, e.title).max(120, e.title),
  category: z.enum(CATEGORIES, { error: e.category }),
  colors: z.array(z.enum(COLORS)).min(1, e.colors).max(3),
  foundLocation: z.string().trim().min(1, e.foundLocation).max(200, e.tooLong),
  storageLocation: z.string().trim().min(1, e.storageLocation).max(200, e.tooLong),
  foundOn: z.string().min(1, e.foundOn).refine((v) => v <= todayIso(), e.foundOn),
  brand: z.string().trim().max(80, e.tooLong),
  publicDescription: z.string().trim().max(1000, e.tooLong),
  identifyingFeature: z.string().trim().max(500, e.tooLong),
  internalNote: z.string().trim().max(1000, e.tooLong),
  isPublic: z.boolean(),
})

export type ItemValues = z.infer<typeof itemSchema>
