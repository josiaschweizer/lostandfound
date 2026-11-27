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
