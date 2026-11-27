import type { z } from 'zod'
import { t } from '@/i18n/de-CH'

/** Fehler mit einer Meldung, die direkt angezeigt werden kann. */
export class AppError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'AppError'
  }
}

const KNOWN: [RegExp, string][] = [
  [/invalid login credentials/i, t.admin.login.wrong],
  [/failed to fetch|network|load failed/i, t.common.network],
  [/permission denied|row-level security|jwt/i, t.common.noPermission],
]

const rawMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error) return String(error.message)
  return String(error)
}

/** Unsere Datenbankfunktionen liefern deutsche Meldungen – diese werden unverändert angezeigt. */
const looksGerman = (message: string) => /[äöüÄÖÜ«»]|Bitte |nicht |Anfrage|Fund|Meldung|Zu viele/.test(message)

export const toUserMessage = (error: unknown): string => {
  if (error instanceof AppError) return error.message
  const message = rawMessage(error)
  const known = KNOWN.find(([pattern]) => pattern.test(message))
  if (known) return known[1]
  if (looksGerman(message)) return message
  return t.common.unexpected
}

type Ok<T> = { data: T; error: null }
type Failed = { data: null; error: { message: string } }
type DataOf<Response> = Response extends Ok<infer Data> ? Data : never

/**
 * Wartet auf eine Supabase-Abfrage und liefert ihre Daten; bei einem Fehler eine AppError mit verständlicher Meldung.
 * Nimmt die Abfrage selbst entgegen (nicht das Ergebnis von await), damit TypeScript den Zeilentyp
 * aus der Abfrage ableitet und nicht aus dem erwarteten Rückgabewert.
 */
export function unwrap<Response extends Ok<unknown> | Failed>(query: PromiseLike<Response>): Promise<DataOf<Response>>
export async function unwrap<T>(query: PromiseLike<Ok<T> | Failed>): Promise<T> {
  const result = await query
  if (result.error) throw new AppError(toUserMessage(result.error), { cause: result.error })
  return result.data
}

/** Wirft, falls Supabase einen Fehler meldet (für Antworten ohne verwendete Daten, z. B. Auth). */
export const throwIfError = (error: { message: string } | null): void => {
  if (error) throw new AppError(toUserMessage(error), { cause: error })
}

/**
 * Prüft eine Antwort von aussen (jsonb aus einer RPC, Antwort der Edge Function) gegen ein zod-Schema.
 * Passt sie nicht, ist die Datenbank nicht auf dem erwarteten Stand – Meldung «unerwarteter Fehler».
 */
export const parseResponse = <Schema extends z.ZodType>(schema: Schema, data: unknown): z.output<Schema> => {
  const result = schema.safeParse(data)
  if (!result.success) throw new AppError(t.common.unexpected, { cause: result.error })
  return result.data
}
