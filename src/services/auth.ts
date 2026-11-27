import { supabase } from '@/lib/supabase'
import type { MemberRole } from '@/domain/types'
import { throwIfError, unwrap } from './errors'

export interface Membership {
  userId: string
  organisationId: string
  fullName: string
  role: MemberRole
}

export const signIn = async (email: string, password: string): Promise<void> => {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  throwIfError(error)
}

export const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export const getMembership = async (userId: string): Promise<Membership | null> => {
  const row = await unwrap(supabase.from('memberships').select('user_id, organisation_id, full_name, role').eq('user_id', userId).maybeSingle())
  return row ? { userId: row.user_id, organisationId: row.organisation_id, fullName: row.full_name, role: row.role } : null
}

/** Demo-Konten aus supabase/migrations/…_demo.sql (alle erfunden). */
export const DEMO_PASSWORD = 'demo1234'
export const DEMO_ACCOUNTS = [
  { office: 'Berufsschule Musterstadt', admin: 'sandra.keller@bs-musterstadt.example', staff: 'marco.huber@bs-musterstadt.example' },
  { office: 'Tierpark Sonnenberg', admin: 'lea.frei@tierpark-sonnenberg.example', staff: 'nico.baumann@tierpark-sonnenberg.example' },
  { office: 'Hotel Bergblick', admin: 'claudia.roth@hotel-bergblick.example', staff: 'jonas.weber@hotel-bergblick.example' },
  { office: 'Kulturhaus am Platz', admin: 'elena.rossi@kulturhaus-am-platz.example', staff: 'tim.meier@kulturhaus-am-platz.example' },
] as const
