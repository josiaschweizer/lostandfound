import type { Database } from './database.types'

/**
 * Kurzformen für die generierten Datenbanktypen (database.types.ts wird nicht von Hand geändert).
 * Tables<'found_items'> = Zeile einer Tabelle, Views<'public_items'> = Zeile einer View.
 */
export type { Database, Enums, Json, Tables } from './database.types'

type PublicSchema = Database['public']
type GeneratedFunctions = PublicSchema['Functions']

export type Views<Name extends keyof PublicSchema['Views']> = PublicSchema['Views'][Name]['Row']

/** Rückgabewert einer Datenbankfunktion (RPC); bei jsonb immer Json – wird mit zod geprüft. */
export type RpcReturns<Name extends keyof GeneratedFunctions> = GeneratedFunctions[Name]['Returns']

/**
 * PostgreSQL-Funktionen nehmen für jedes Argument NULL an (z. B. «Weiss nicht» bei der Fundstelle),
 * die Typgenerierung kennt bei Argumenten aber keine Nullbarkeit. Nur dieser Punkt wird hier ergänzt,
 * alles andere stammt unverändert aus database.types.ts.
 */
type NullableArgs<Args> = { [Key in keyof Args]: Args[Key] | null }

export type AppDatabase = Omit<Database, 'public'> & {
  public: Omit<PublicSchema, 'Functions'> & {
    Functions: {
      [Name in keyof GeneratedFunctions]: {
        Args: NullableArgs<GeneratedFunctions[Name]['Args']>
        Returns: GeneratedFunctions[Name]['Returns']
      }
    }
  }
}
