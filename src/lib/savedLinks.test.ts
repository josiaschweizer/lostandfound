import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { linkPath, MAX_SAVED_LINKS, parseSavedLinks, readSavedLinksRaw, removeLink, SAVED_LINKS_EVENT, saveLink, type SavedLink } from './savedLinks'

const KEY = 'lostandfound:links'

/** Einfacher Speicher statt jsdom: localStorage und window werden pro Test ersetzt. */
const createStorage = () => {
  const data = new Map<string, string>()
  return {
    data,
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      data.set(key, value)
    }),
  }
}

let storage: ReturnType<typeof createStorage>
let dispatchEvent: ReturnType<typeof vi.fn>

const link = (token: string, over: Partial<SavedLink> = {}): SavedLink => ({
  kind: 'loss',
  token,
  title: `Meldung ${token}`,
  createdAt: '2026-11-20T10:00:00.000Z',
  ...over,
})

const stored = (): SavedLink[] => parseSavedLinks(storage.data.get(KEY) ?? '')

beforeEach(() => {
  storage = createStorage()
  dispatchEvent = vi.fn()
  vi.stubGlobal('localStorage', storage)
  vi.stubGlobal('window', { dispatchEvent })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('saveLink und Lesen', () => {
  it('speichert einen Link und liest ihn wieder', () => {
    saveLink(link('a'))
    expect(parseSavedLinks(readSavedLinksRaw())).toEqual([link('a')])
  })

  it('stellt den neuesten Link an den Anfang', () => {
    saveLink(link('a'))
    saveLink(link('b', { kind: 'claim' }))
    expect(stored().map((l) => l.token)).toEqual(['b', 'a'])
  })

  it('ersetzt einen Link mit demselben Token statt ihn doppelt zu speichern', () => {
    saveLink(link('a'))
    saveLink(link('b'))
    saveLink(link('a', { title: 'Neuer Titel' }))
    expect(stored()).toEqual([link('a', { title: 'Neuer Titel' }), link('b')])
  })

  it(`behält höchstens ${MAX_SAVED_LINKS} Einträge`, () => {
    for (let i = 1; i <= MAX_SAVED_LINKS + 5; i++) saveLink(link(`t${i}`))
    const tokens = stored().map((l) => l.token)
    expect(tokens).toHaveLength(MAX_SAVED_LINKS)
    expect(tokens[0]).toBe(`t${MAX_SAVED_LINKS + 5}`)
    expect(tokens).not.toContain('t1')
  })

  it('entfernt einen Link', () => {
    saveLink(link('a'))
    saveLink(link('b'))
    removeLink('a')
    expect(stored().map((l) => l.token)).toEqual(['b'])
  })

  it('löst bei jeder Änderung das Ereignis aus', () => {
    saveLink(link('a'))
    removeLink('a')
    expect(dispatchEvent).toHaveBeenCalledTimes(2)
    const event: unknown = dispatchEvent.mock.calls[0]?.[0]
    expect(event).toBeInstanceOf(Event)
    expect(event instanceof Event && event.type).toBe(SAVED_LINKS_EVENT)
  })
})

describe('parseSavedLinks', () => {
  it('liefert bei leerem Inhalt eine leere Liste', () => {
    expect(parseSavedLinks('')).toEqual([])
  })

  it('liefert bei kaputtem JSON eine leere Liste', () => {
    expect(parseSavedLinks('{kaputt')).toEqual([])
    expect(parseSavedLinks('null')).toEqual([])
    expect(parseSavedLinks('{"token":"a"}')).toEqual([])
  })

  it('überspringt ungültige Einträge', () => {
    const raw = JSON.stringify([link('a'), { kind: 'other', token: 'x', title: '', createdAt: '' }, { kind: 'loss' }, 'text', null, link('b')])
    expect(parseSavedLinks(raw).map((l) => l.token)).toEqual(['a', 'b'])
  })

  it('arbeitet nach kaputtem Inhalt beim nächsten Speichern normal weiter', () => {
    storage.data.set(KEY, '{kaputt')
    saveLink(link('a'))
    expect(stored()).toEqual([link('a')])
  })
})

describe('Fehler beim Zugriff auf localStorage', () => {
  it('liefert beim Lesen einen leeren Inhalt', () => {
    storage.getItem.mockImplementation(() => {
      throw new Error('SecurityError')
    })
    expect(readSavedLinksRaw()).toBe('')
  })

  it('wirft beim Speichern nicht und meldet die Änderung trotzdem', () => {
    storage.setItem.mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    expect(() => saveLink(link('a'))).not.toThrow()
    expect(dispatchEvent).toHaveBeenCalledTimes(1)
  })
})

describe('linkPath', () => {
  it('führt zur passenden Seite', () => {
    expect(linkPath({ kind: 'loss', token: 'abc' })).toBe('/verlust/abc')
    expect(linkPath({ kind: 'claim', token: 'xyz' })).toBe('/anfrage/xyz')
  })
})
