import type {
  Claim, Email, ItemHistoryEntry, LossReport, MatchItem, Organisation, PublicItem, StaffItem,
} from '@/domain/types'
import type { Tables, Views } from '@/lib/db'
import type { MatchItemJson } from './rpcSchemas'

/**
 * Datenbankzeilen (snake_case, Typen aus database.types.ts) → Fachobjekte (camelCase).
 * Spalten einer View sind laut Typgenerierung immer nullable; dafür gibt es hier Standardwerte
 * ('' für Texte, [] für Listen, false für Ja/Nein).
 */

/**
 * Spalten der View public_items. Die Typgenerierung leitet ihre Nullbarkeit aus found_items ab;
 * hier sind sie trotzdem nullable, damit eine geänderte View nie zu leeren Feldern ohne Standardwert führt.
 */
export type PublicItemRow = { [Column in keyof Views<'public_items'>]: Views<'public_items'>[Column] | null }
type InternalRow = Pick<Tables<'found_item_internal'>, 'identifying_feature' | 'internal_note' | 'storage_location'>
/** found_items mit eingebetteter Tabelle found_item_internal (select '*, found_item_internal(*)') */
export type StaffItemRow = Tables<'found_items'> & { found_item_internal?: InternalRow | InternalRow[] | null }

export const toOrganisation = (row: Tables<'organisations'>): Organisation => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  type: row.type,
  shortCode: row.short_code,
  address: row.address,
  dropOffLocation: row.drop_off_location,
  openingHours: row.opening_hours,
  pickupRules: row.pickup_rules,
  contactEmail: row.contact_email,
  contactPhone: row.contact_phone,
  retentionDays: row.retention_days,
})

/** Für Zeilen der View public_items und – mit denselben Spalten – der Tabelle found_items. */
export const toPublicItem = (row: PublicItemRow): PublicItem => ({
  id: row.id ?? '',
  organisationId: row.organisation_id ?? '',
  itemNumber: row.item_number ?? '',
  title: row.title ?? '',
  category: row.category ?? 'other',
  colors: row.colors ?? [],
  brand: row.brand ?? null,
  foundOn: row.found_on ?? '',
  foundLocation: row.found_location ?? '',
  publicDescription: row.public_description ?? '',
  photoPath: row.photo_path ?? null,
  status: row.status ?? 'available',
  createdAt: row.created_at ?? '',
})

export const toStaffItem = (row: StaffItemRow): StaffItem => {
  const internalRaw = row.found_item_internal
  const internal = Array.isArray(internalRaw) ? internalRaw[0] : internalRaw
  return {
    ...toPublicItem(row),
    isPublic: row.is_public,
    createdBy: row.created_by,
    updatedAt: row.updated_at,
    identifyingFeature: internal?.identifying_feature ?? '',
    internalNote: internal?.internal_note ?? '',
    storageLocation: internal?.storage_location ?? '',
  }
}

/** Treffer aus den RPCs (bereits camelCase, mit zod geprüft). */
export const toMatchItem = (row: MatchItemJson): MatchItem => ({
  id: row.id,
  organisationId: row.organisationId,
  organisationName: row.organisationName,
  organisationSlug: row.organisationSlug,
  itemNumber: row.itemNumber,
  title: row.title,
  category: row.category,
  colors: row.colors ?? [],
  brand: row.brand ?? null,
  foundOn: row.foundOn,
  foundLocation: row.foundLocation,
  publicDescription: row.publicDescription ?? '',
  photoPath: row.photoPath ?? null,
  status: row.status,
  reasons: row.reasons ?? [],
  score: row.score,
  isPublic: row.isPublic,
  notifiedAt: row.notifiedAt ?? null,
  source: row.source === 'ki' ? 'ki' : 'regel',
})

export const toLossReport = (row: Tables<'loss_reports'>): LossReport => ({
  id: row.id,
  organisationId: row.organisation_id,
  reporterName: row.reporter_name,
  reporterEmail: row.reporter_email,
  title: row.title,
  category: row.category,
  colors: row.colors,
  brand: row.brand,
  description: row.description,
  privateFeature: row.private_feature,
  lostLocation: row.lost_location,
  lostFrom: row.lost_from,
  lostTo: row.lost_to,
  lostDateUncertain: row.lost_date_uncertain,
  status: row.status,
  createdAt: row.created_at,
  closedAt: row.closed_at,
})

export const toClaim = (row: Tables<'return_requests'>): Claim => ({
  id: row.id,
  itemId: row.item_id,
  organisationId: row.organisation_id,
  claimantName: row.claimant_name,
  claimantEmail: row.claimant_email,
  claimantPhone: row.claimant_phone,
  message: row.message,
  recognitionText: row.recognition_text,
  pickupByOther: row.pickup_by_other,
  pickupPersonName: row.pickup_person_name,
  status: row.status,
  pickupInstructions: row.pickup_instructions,
  decisionNote: row.decision_note,
  createdAt: row.created_at,
  confirmedAt: row.confirmed_at,
  rejectedAt: row.rejected_at,
  completedAt: row.completed_at,
})

export const toEmail = (row: Tables<'simulated_emails'>): Email => ({
  id: row.id,
  recipient: row.recipient,
  subject: row.subject,
  body: row.body,
  linkPath: row.link_path,
  createdAt: row.created_at,
  deliveryStatus: row.delivery_status,
  deliveryNote: row.delivery_note,
  returnRequestId: row.return_request_id,
  lossReportId: row.loss_report_id,
})

export const toHistory = (row: Tables<'item_history'>): ItemHistoryEntry => ({
  id: row.id,
  field: row.field,
  oldValue: row.old_value,
  newValue: row.new_value,
  changedAt: row.changed_at,
  changedBy: row.changed_by,
})
