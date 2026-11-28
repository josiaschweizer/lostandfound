import { describe, expect, it } from 'vitest'
import type { Tables, Views } from '@/lib/db'
import { toClaim, toEmail, toHistory, toLossReport, toMatchItem, toOrganisation, toPublicItem, toStaffItem, type PublicItemRow, type StaffItemRow } from './mappers'
import type { MatchItemJson } from './rpcSchemas'

const organisationRow: Tables<'organisations'> = {
  id: 'org-1',
  slug: 'berufsschule-musterstadt',
  name: 'Berufsschule Musterstadt',
  type: 'school',
  short_code: 'BSM',
  address: 'Schulstrasse 1, 9000 St. Gallen',
  drop_off_location: 'Sekretariat, Raum A012',
  opening_hours: 'Mo–Fr 7.30–16.30 Uhr',
  pickup_rules: 'Ausweis mitbringen',
  contact_email: 'sekretariat@bs-musterstadt.example',
  contact_phone: '071 000 00 00',
  retention_days: 90,
  created_at: '2026-11-01T08:00:00+00:00',
}

const itemRow: Tables<'found_items'> = {
  id: 'item-1',
  organisation_id: 'org-1',
  item_number: 'BSM-2026-0006',
  title: 'Kabellose Ohrhörer',
  category: 'electronics',
  colors: ['white'],
  brand: 'Apple',
  found_on: '2026-11-20',
  found_location: 'Mensa',
  public_description: 'Weisses Etui',
  photo_path: 'demo/earbuds.svg',
  status: 'available',
  is_public: true,
  created_by: 'user-1',
  created_at: '2026-11-20T10:00:00+00:00',
  updated_at: '2026-11-21T10:00:00+00:00',
}

const viewRow: Views<'public_items'> = {
  id: itemRow.id,
  organisation_id: itemRow.organisation_id,
  item_number: itemRow.item_number,
  title: itemRow.title,
  category: itemRow.category,
  colors: itemRow.colors,
  brand: itemRow.brand,
  found_on: itemRow.found_on,
  found_location: itemRow.found_location,
  public_description: itemRow.public_description,
  photo_path: itemRow.photo_path,
  status: itemRow.status,
  created_at: itemRow.created_at,
}

const nullViewRow: PublicItemRow = {
  id: null,
  organisation_id: null,
  item_number: null,
  title: null,
  category: null,
  colors: null,
  brand: null,
  found_on: null,
  found_location: null,
  public_description: null,
  photo_path: null,
  status: null,
  created_at: null,
}

const internal = { identifying_feature: 'Gravur L. K.', internal_note: 'Akku fast leer', storage_location: 'Kiste A' }

describe('toOrganisation', () => {
  it('übernimmt alle Spalten', () => {
    expect(toOrganisation(organisationRow)).toEqual({
      id: 'org-1',
      slug: 'berufsschule-musterstadt',
      name: 'Berufsschule Musterstadt',
      type: 'school',
      shortCode: 'BSM',
      address: 'Schulstrasse 1, 9000 St. Gallen',
      dropOffLocation: 'Sekretariat, Raum A012',
      openingHours: 'Mo–Fr 7.30–16.30 Uhr',
      pickupRules: 'Ausweis mitbringen',
      contactEmail: 'sekretariat@bs-musterstadt.example',
      contactPhone: '071 000 00 00',
      retentionDays: 90,
    })
  })

  it('behält leere optionale Angaben als null', () => {
    expect(toOrganisation({ ...organisationRow, pickup_rules: null, contact_phone: null })).toMatchObject({ pickupRules: null, contactPhone: null })
  })
})

describe('toPublicItem', () => {
  it('übernimmt eine vollständige Zeile der View', () => {
    expect(toPublicItem(viewRow)).toEqual({
      id: 'item-1',
      organisationId: 'org-1',
      itemNumber: 'BSM-2026-0006',
      title: 'Kabellose Ohrhörer',
      category: 'electronics',
      colors: ['white'],
      brand: 'Apple',
      foundOn: '2026-11-20',
      foundLocation: 'Mensa',
      publicDescription: 'Weisses Etui',
      photoPath: 'demo/earbuds.svg',
      status: 'available',
      createdAt: '2026-11-20T10:00:00+00:00',
    })
  })

  it('setzt bei null-Feldern der View Standardwerte', () => {
    expect(toPublicItem(nullViewRow)).toEqual({
      id: '',
      organisationId: '',
      itemNumber: '',
      title: '',
      category: 'other',
      colors: [],
      brand: null,
      foundOn: '',
      foundLocation: '',
      publicDescription: '',
      photoPath: null,
      status: 'available',
      createdAt: '',
    })
  })

  it('verarbeitet auch eine Zeile der Tabelle found_items, ohne interne Spalten zu übernehmen', () => {
    const item = toPublicItem(itemRow)
    expect(item).toEqual(toPublicItem(viewRow))
    expect(item).not.toHaveProperty('isPublic')
    expect(item).not.toHaveProperty('createdBy')
  })
})

describe('toStaffItem', () => {
  it('übernimmt interne Angaben als Objekt', () => {
    const row: StaffItemRow = { ...itemRow, found_item_internal: internal }
    expect(toStaffItem(row)).toEqual({
      ...toPublicItem(itemRow),
      isPublic: true,
      createdBy: 'user-1',
      updatedAt: '2026-11-21T10:00:00+00:00',
      identifyingFeature: 'Gravur L. K.',
      internalNote: 'Akku fast leer',
      storageLocation: 'Kiste A',
    })
  })

  it('übernimmt interne Angaben als Array (erster Eintrag)', () => {
    const row: StaffItemRow = { ...itemRow, found_item_internal: [internal, { ...internal, storage_location: 'Kiste B' }] }
    expect(toStaffItem(row)).toMatchObject({ identifyingFeature: 'Gravur L. K.', storageLocation: 'Kiste A' })
  })

  it('setzt leere Texte bei fehlenden internen Angaben', () => {
    const expected = { identifyingFeature: '', internalNote: '', storageLocation: '' }
    expect(toStaffItem({ ...itemRow, found_item_internal: null })).toMatchObject(expected)
    expect(toStaffItem({ ...itemRow, found_item_internal: [] })).toMatchObject(expected)
    expect(toStaffItem(itemRow)).toMatchObject(expected)
  })

  it('behält nicht öffentliche Funde und fehlende Erfasser', () => {
    expect(toStaffItem({ ...itemRow, is_public: false, created_by: null, brand: null, photo_path: null })).toMatchObject({
      isPublic: false,
      createdBy: null,
      brand: null,
      photoPath: null,
    })
  })
})

describe('toMatchItem', () => {
  const full: MatchItemJson = {
    id: 'item-1',
    organisationId: 'org-1',
    organisationName: 'Berufsschule Musterstadt',
    organisationSlug: 'berufsschule-musterstadt',
    itemNumber: 'BSM-2026-0006',
    title: 'Kabellose Ohrhörer',
    category: 'electronics',
    colors: ['white'],
    brand: 'Apple',
    foundOn: '2026-11-20',
    foundLocation: 'Mensa',
    publicDescription: 'Weisses Etui',
    photoPath: null,
    status: 'reserved',
    reasons: ['farbe', 'zeit'],
    score: 7,
    isPublic: true,
    notifiedAt: '2026-11-21T09:00:00+00:00',
    source: 'ki',
  }

  it('übernimmt einen vollständigen Treffer', () => {
    expect(toMatchItem(full)).toEqual({
      id: 'item-1',
      organisationId: 'org-1',
      organisationName: 'Berufsschule Musterstadt',
      organisationSlug: 'berufsschule-musterstadt',
      itemNumber: 'BSM-2026-0006',
      title: 'Kabellose Ohrhörer',
      category: 'electronics',
      colors: ['white'],
      brand: 'Apple',
      foundOn: '2026-11-20',
      foundLocation: 'Mensa',
      publicDescription: 'Weisses Etui',
      photoPath: null,
      status: 'reserved',
      reasons: ['farbe', 'zeit'],
      score: 7,
      isPublic: true,
      notifiedAt: '2026-11-21T09:00:00+00:00',
      source: 'ki',
    })
  })

  it('setzt Standardwerte für fehlende optionale Felder (öffentlicher Treffer ohne Score)', () => {
    const { score: _score, isPublic: _isPublic, notifiedAt: _notifiedAt, source: _source, reasons: _reasons, colors: _colors, ...minimal } = full
    expect(toMatchItem({ ...minimal, brand: undefined, publicDescription: undefined, photoPath: undefined })).toMatchObject({
      colors: [],
      reasons: [],
      brand: null,
      publicDescription: '',
      photoPath: null,
      notifiedAt: null,
      score: undefined,
      isPublic: undefined,
      source: 'regel',
    })
  })

  it('setzt Standardwerte für null-Felder', () => {
    expect(toMatchItem({ ...full, colors: null, reasons: null, brand: null, publicDescription: null, notifiedAt: null })).toMatchObject({
      colors: [],
      reasons: [],
      brand: null,
      publicDescription: '',
      notifiedAt: null,
    })
  })

  it('behandelt unbekannte Quellen als Regel-Treffer', () => {
    expect(toMatchItem({ ...full, source: 'regel' }).source).toBe('regel')
    expect(toMatchItem({ ...full, source: 'etwas anderes' }).source).toBe('regel')
  })
})

describe('toLossReport', () => {
  const row: Tables<'loss_reports'> = {
    id: 'loss-1',
    organisation_id: 'org-1',
    token_hash: '\\x00',
    reporter_name: 'Luca Steiner',
    reporter_email: 'luca@example.ch',
    title: 'Schwarze Ohrhörer',
    category: 'electronics',
    colors: ['black'],
    brand: 'Apple',
    description: 'Im Etui',
    private_feature: 'Kratzer links',
    lost_location: 'Bus 5',
    lost_from: '2026-11-19',
    lost_to: '2026-11-20',
    lost_date_uncertain: false,
    notify: true,
    status: 'open',
    created_at: '2026-11-20T12:00:00+00:00',
    closed_at: null,
  }

  it('übernimmt alle Spalten ohne Token', () => {
    const report = toLossReport(row)
    expect(report).toEqual({
      id: 'loss-1',
      organisationId: 'org-1',
      reporterName: 'Luca Steiner',
      reporterEmail: 'luca@example.ch',
      title: 'Schwarze Ohrhörer',
      category: 'electronics',
      colors: ['black'],
      brand: 'Apple',
      description: 'Im Etui',
      privateFeature: 'Kratzer links',
      lostLocation: 'Bus 5',
      lostFrom: '2026-11-19',
      lostTo: '2026-11-20',
      lostDateUncertain: false,
      status: 'open',
      createdAt: '2026-11-20T12:00:00+00:00',
      closedAt: null,
    })
    expect(report).not.toHaveProperty('tokenHash')
  })

  it('behält null bei unbekannter Fundstelle, ohne Namen und ohne Marke', () => {
    expect(toLossReport({ ...row, organisation_id: null, reporter_name: null, brand: null, colors: [], closed_at: '2026-11-22T08:00:00+00:00', status: 'closed' })).toMatchObject({
      organisationId: null,
      reporterName: null,
      brand: null,
      colors: [],
      status: 'closed',
      closedAt: '2026-11-22T08:00:00+00:00',
    })
  })
})

describe('toClaim', () => {
  const row: Tables<'return_requests'> = {
    id: 'claim-1',
    item_id: 'item-1',
    organisation_id: 'org-1',
    token_hash: '\\x00',
    claimant_name: 'Lea Brunner',
    claimant_email: 'lea@example.ch',
    claimant_phone: '079 000 00 00',
    message: 'Bitte melden',
    recognition_text: 'Gravur L. K. auf dem Etui',
    pickup_by_other: true,
    pickup_person_name: 'Mia Brunner',
    status: 'confirmed',
    pickup_instructions: 'Im Sekretariat abholen',
    decision_note: null,
    created_at: '2026-11-21T08:00:00+00:00',
    confirmed_at: '2026-11-21T09:00:00+00:00',
    rejected_at: null,
    completed_at: null,
  }

  it('übernimmt alle Spalten ohne Token', () => {
    const claim = toClaim(row)
    expect(claim).toEqual({
      id: 'claim-1',
      itemId: 'item-1',
      organisationId: 'org-1',
      claimantName: 'Lea Brunner',
      claimantEmail: 'lea@example.ch',
      claimantPhone: '079 000 00 00',
      message: 'Bitte melden',
      recognitionText: 'Gravur L. K. auf dem Etui',
      pickupByOther: true,
      pickupPersonName: 'Mia Brunner',
      status: 'confirmed',
      pickupInstructions: 'Im Sekretariat abholen',
      decisionNote: null,
      createdAt: '2026-11-21T08:00:00+00:00',
      confirmedAt: '2026-11-21T09:00:00+00:00',
      rejectedAt: null,
      completedAt: null,
    })
    expect(claim).not.toHaveProperty('tokenHash')
  })

  it('behält null-Felder und false', () => {
    expect(toClaim({ ...row, claimant_phone: null, pickup_by_other: false, pickup_person_name: null, pickup_instructions: null, message: '' })).toMatchObject({
      claimantPhone: null,
      pickupByOther: false,
      pickupPersonName: null,
      pickupInstructions: null,
      message: '',
    })
  })
})

describe('toEmail', () => {
  const row: Tables<'simulated_emails'> = {
    id: 'mail-1',
    organisation_id: 'org-1',
    return_request_id: 'claim-1',
    loss_report_id: null,
    recipient: 'lea@example.ch',
    subject: 'Deine Anfrage wurde bestätigt',
    body: 'Hallo Lea …',
    link_path: '/anfrage/abc',
    created_at: '2026-11-21T09:00:00+00:00',
    delivery_status: 'skipped',
    delivery_note: null,
    sent_at: null,
  }

  it('übernimmt alle angezeigten Spalten', () => {
    expect(toEmail(row)).toEqual({
      id: 'mail-1',
      recipient: 'lea@example.ch',
      subject: 'Deine Anfrage wurde bestätigt',
      body: 'Hallo Lea …',
      linkPath: '/anfrage/abc',
      createdAt: '2026-11-21T09:00:00+00:00',
      deliveryStatus: 'skipped',
      deliveryNote: null,
      returnRequestId: 'claim-1',
      lossReportId: null,
    })
  })

  it('behält null bei fehlendem Link und fehlender Zuordnung', () => {
    expect(toEmail({ ...row, link_path: null, return_request_id: null, delivery_status: 'failed', delivery_note: 'Zustellung abgelehnt' })).toMatchObject({
      linkPath: null,
      returnRequestId: null,
      deliveryStatus: 'failed',
      deliveryNote: 'Zustellung abgelehnt',
    })
  })
})

describe('toHistory', () => {
  const row: Tables<'item_history'> = {
    id: 42,
    item_id: 'item-1',
    organisation_id: 'org-1',
    changed_by: 'user-1',
    changed_at: '2026-11-21T10:00:00+00:00',
    field: 'status',
    old_value: 'available',
    new_value: 'reserved',
  }

  it('übernimmt alle angezeigten Spalten', () => {
    expect(toHistory(row)).toEqual({
      id: 42,
      field: 'status',
      oldValue: 'available',
      newValue: 'reserved',
      changedAt: '2026-11-21T10:00:00+00:00',
      changedBy: 'user-1',
    })
  })

  it('behält null bei neu gesetzten Feldern und gelöschten Konten', () => {
    expect(toHistory({ ...row, old_value: null, changed_by: null })).toMatchObject({ oldValue: null, changedBy: null })
  })
})
