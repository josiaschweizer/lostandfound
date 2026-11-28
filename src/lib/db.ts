import type { Database } from './database.types'

/**
 * Kurzformen für die generierten Datenbanktypen (database.types.ts wird nicht von Hand geändert).
 * Tables<'found_items'> = Zeile einer Tabelle, Views<'public_items'> = Zeile einer View.
 */
export type { Database, Enums, Json } from './database.types'

type PublicSchema = Database['public']
type GeneratedTables = PublicSchema['Tables']
type GeneratedFunctions = PublicSchema['Functions']

/**
 * Zeile einer Tabelle, wie sie `select('*')` liefert. Die Typgenerierung zählt Funktionen mit einer
 * Tabellenzeile als Argument (z. B. ai_item_json) als berechnete Felder zur Zeile; die liefert
 * PostgREST nur auf ausdrückliche Anfrage, deshalb fehlen sie hier.
 */
export type Tables<Name extends keyof GeneratedTables> = GeneratedTables[Name] extends { ComputedFields: infer Computed }
  ? Omit<GeneratedTables[Name]['Row'], Computed & string>
  : GeneratedTables[Name]['Row']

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
