/**
 * Merkt sich im Browser die persönlichen Links («Meine Meldungen»). Zusatz zum Link in der E-Mail
 * (KONZEPT 5.8). Fehler beim Zugriff auf den Speicher werden ignoriert.
 */
export interface SavedLink {
  kind: 'loss' | 'claim'
  token: string
  title: string
  createdAt: string
}

const KEY = 'lostandfound:links'
export const SAVED_LINKS_EVENT = 'lostandfound:links-changed'

export const readSavedLinksRaw = (): string => {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

const isSavedLink = (value: unknown): value is SavedLink =>
  typeof value === 'object' &&
  value !== null &&
  'kind' in value &&
  (value.kind === 'loss' || value.kind === 'claim') &&
  'token' in value &&
  typeof value.token === 'string' &&
  value.token !== '' &&
  'title' in value &&
  typeof value.title === 'string' &&
  'createdAt' in value &&
  typeof value.createdAt === 'string'

/** Liest den gespeicherten Inhalt. Kaputte oder fremde Einträge werden übersprungen. */
export const parseSavedLinks = (raw: string): SavedLink[] => {
  try {
    const value: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(value) ? value.filter(isSavedLink) : []
  } catch {
    return []
  }
}

export const MAX_SAVED_LINKS = 20

const write = (links: SavedLink[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(links.slice(0, MAX_SAVED_LINKS)))
  } catch {
    /* Speicher nicht verfügbar – der Link aus der E-Mail funktioniert trotzdem */
  }
  window.dispatchEvent(new Event(SAVED_LINKS_EVENT))
}

export const saveLink = (link: SavedLink) => write([link, ...parseSavedLinks(readSavedLinksRaw()).filter((l) => l.token !== link.token)])
export const removeLink = (token: string) => write(parseSavedLinks(readSavedLinksRaw()).filter((l) => l.token !== token))

export const linkPath = (link: Pick<SavedLink, 'kind' | 'token'>) => (link.kind === 'loss' ? `/verlust/${link.token}` : `/anfrage/${link.token}`)

/**
 * Kontaktangaben aus der letzten Verlustmeldung, damit die Rückgabe-Anfrage sie vorausfüllen kann
 * (Befund Test C). Bleibt nur in diesem Browser, wie die Links.
 */
export interface SavedContact {
  email: string
  name: string
}

const CONTACT_KEY = 'lostandfound:contact'

export const parseSavedContact = (raw: string | null): SavedContact | null => {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null
    if (typeof value !== 'object' || value === null || !('email' in value) || typeof value.email !== 'string') return null
    const name = 'name' in value && typeof value.name === 'string' ? value.name : ''
    return { email: value.email, name }
  } catch {
    return null
  }
}

export const readSavedContact = (): SavedContact | null => {
  try {
    return parseSavedContact(localStorage.getItem(CONTACT_KEY))
  } catch {
    return null
  }
}

export const saveContact = (contact: SavedContact) => {
  try {
    localStorage.setItem(CONTACT_KEY, JSON.stringify(contact))
  } catch {
    /* Speicher nicht verfügbar – dann wird eben nicht vorausgefüllt */
  }
}
