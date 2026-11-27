import { createClient } from '@supabase/supabase-js'
import type { AppDatabase } from './db'
import { env } from './env'

/**
 * Typisierter Supabase-Client (nur URL und anon key aus .env.local).
 * Die Datenbanktypen in database.types.ts werden aus den Migrationen generiert (`pnpm db:types:local`).
 * Ohne Konfiguration zeigt App.tsx eine Einrichtungsanleitung statt Fehlermeldungen.
 */
export const supabase = createClient<AppDatabase>(env.supabaseUrl ?? 'http://localhost:54321', env.supabaseAnonKey ?? 'missing-anon-key', {
  auth: { persistSession: true, autoRefreshToken: true },
})
