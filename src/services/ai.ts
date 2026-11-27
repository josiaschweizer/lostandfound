import { FunctionsHttpError } from '@supabase/supabase-js'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { t } from '@/i18n/de-CH'
import { CATEGORIES, isColor, type ItemCategory, type ItemColor } from '@/domain/types'
import { AppError, parseResponse } from './errors'
import { downscaleImage } from './photos'

/**
 * Zugriff auf die Edge Function «ai». Der KI-Schlüssel liegt nur als Supabase-Secret auf dem Server.
 * An die KI gehen nur Gegenstandsbeschreibungen (und bei Fundstellen das Foto) – nie Kontaktdaten,
 * interne Merkmale oder Notizen. Jede Antwort wird mit zod geprüft, bevor sie ins Formular kommt.
 */

export type AiFeature = 'extract_fields' | 'photo_suggest' | 'semantic_match' | 'expand_query'

export interface AiStatus {
  enabled: boolean
  features: string[]
}

const statusSchema = z.object({
  enabled: z.boolean().catch(false),
  features: z.array(z.string()).catch([]),
})

export const getAiStatus = async (): Promise<AiStatus> => {
  try {
    const { data, error } = await supabase.functions.invoke('ai', { body: { action: 'status' } })
    if (error) return { enabled: false, features: [] }
    const status = statusSchema.safeParse(data)
    return status.success ? status.data : { enabled: false, features: [] }
  } catch {
    return { enabled: false, features: [] }
  }
}

export interface ExtractedFields {
  titel: string | null
  kategorie: ItemCategory | null
  farben: ItemColor[]
  marke: string | null
  beschreibung: string | null
  ort: string | null
  datum_von: string | null
  datum_bis: string | null
  unsicher: string[]
}

const optionalText = z.string().nullish().transform((value) => value ?? null)

/** Unbekannte Kategorien oder Farben der KI werden verworfen statt das Formular zu blockieren. */
const fieldsSchema = z.object({
  titel: optionalText,
  kategorie: z.enum(CATEGORIES).nullish().catch(null).transform((value) => value ?? null),
  farben: z.array(z.string()).nullish().transform((values) => (values ?? []).filter(isColor)),
  marke: optionalText,
  beschreibung: optionalText,
  ort: optionalText,
  datum_von: optionalText,
  datum_bis: optionalText,
  unsicher: z.array(z.string()).nullish().transform((values) => values ?? []),
})

const fieldsResponseSchema = z.object({ fields: fieldsSchema })
const storedResponseSchema = z.object({ stored: z.number().nullish() })
const expansionResponseSchema = z.object({
  terms: z.array(z.string()).nullish(),
  category: z.enum(CATEGORIES).nullish().catch(null),
})

const errorBodySchema = z.object({ error: z.string() })

const invokeAi = async (body: Record<string, unknown>): Promise<unknown> => {
  const { data, error } = await supabase.functions.invoke('ai', { body })
  if (error) {
    const details: unknown = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null
    const parsed = errorBodySchema.safeParse(details)
    throw new AppError(parsed.success ? parsed.data.error : t.ai.unavailable, { cause: error })
  }
  if (data === null || data === undefined) throw new AppError(t.ai.noAnswer)
  return data
}

/** Antwort der KI prüfen; fehlt das Ergebnis, gilt das wie keine Antwort. */
const parseAi = <Schema extends z.ZodType>(schema: Schema, data: unknown): z.output<Schema> => {
  try {
    return parseResponse(schema, data)
  } catch (cause) {
    throw new AppError(t.ai.noAnswer, { cause })
  }
}

export const extractFields = async (text: string, context: 'verlust' | 'fund'): Promise<ExtractedFields> =>
  parseAi(fieldsResponseSchema, await invokeAi({ action: 'extract_fields', text, context })).fields

const toDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error(t.ai.photoUnreadable))
    reader.readAsDataURL(blob)
  })

/** Foto → Vorschlag für Titel, Kategorie, Farben, Marke, Beschreibung (nur Fundstellen). Verkleinert auf 768 px. */
export const photoSuggest = async (file: Blob): Promise<ExtractedFields> => {
  const image = await toDataUrl(await downscaleImage(file, 768, 0.7))
  return parseAi(fieldsResponseSchema, await invokeAi({ action: 'photo_suggest', image })).fields
}

/** KI-Treffer berechnen und speichern. Liefert die Anzahl gespeicherter Vorschläge. */
export const runSemanticMatch = async (target: { token: string } | { lossId: string } | { itemId: string }): Promise<number> =>
  parseAi(storedResponseSchema, await invokeAi({ action: 'semantic_match', ...target })).stored ?? 0

export interface QueryExpansion {
  terms: string[]
  category: ItemCategory | null
}

/** Weitere Suchbegriffe für eine Suche mit wenig Treffern (serverseitig 7 Tage zwischengespeichert). */
export const expandQuery = async (query: string): Promise<QueryExpansion> => {
  const data = parseAi(expansionResponseSchema, await invokeAi({ action: 'expand_query', query }))
  return { terms: data.terms ?? [], category: data.category ?? null }
}
