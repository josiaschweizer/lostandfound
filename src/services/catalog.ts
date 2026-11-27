import { supabase } from '@/lib/supabase'
import type { Organisation, PublicItem } from '@/domain/types'
import type { SynonymGroups } from '@/domain/search'
import { unwrap } from './errors'
import { toOrganisation, toPublicItem } from './mappers'

/** Öffentlicher Katalog (View public_items: nur öffentliche Angaben, nur offene/reservierte Funde). */
export const listPublicItems = async (): Promise<PublicItem[]> => {
  const rows = await unwrap(supabase.from('public_items').select('*').order('found_on', { ascending: false }).order('created_at', { ascending: false }))
  return rows.map(toPublicItem)
}

export const getPublicItemByNumber = async (itemNumber: string): Promise<PublicItem | null> => {
  const row = await unwrap(supabase.from('public_items').select('*').eq('item_number', itemNumber).maybeSingle())
  return row ? toPublicItem(row) : null
}

export const listOffices = async (): Promise<Organisation[]> => {
  const rows = await unwrap(supabase.from('organisations').select('*').order('name'))
  return rows.map(toOrganisation)
}

export const listSynonyms = async (): Promise<SynonymGroups> => {
  const rows = await unwrap(supabase.from('search_synonyms').select('group_id, term'))
  const groups = new Map<number, string[]>()
  for (const row of rows) groups.set(row.group_id, [...(groups.get(row.group_id) ?? []), row.term])
  return [...groups.values()]
}
