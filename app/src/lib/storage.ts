import type { AppState, Event, Idea, Who } from './types'
import { ymd } from './dates'

// Mesmas chaves do calendário antigo: os dados já salvos continuam valendo.
export const KEY = 'calendario-casal-v1'

export const emptyState = (): AppState => ({
  me: 'a',
  names: { a: 'Pessoa A', b: 'Pessoa B' },
  events: {},
  ideas: {},
})

export function loadState(): AppState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (s && s.events && s.ideas) {
      for (const e of Object.values<Event>(s.events)) if (e.type === 'Jantar') e.type = 'Encontro'
      return s as AppState
    }
  } catch { /* dados corrompidos: começa vazio */ }
  return emptyState()
}
export const saveState = (s: AppState) => localStorage.setItem(KEY, JSON.stringify(s))

export const live = <T extends { deleted?: boolean }>(o: Record<string, T>) =>
  Object.values(o).filter(x => !x.deleted)

export const nameOf = (s: AppState, w: Who) => (w === 'ambos' ? 'Nós' : s.names[w])

export const eventsOn = (s: AppState, date: string) =>
  live(s.events)
    .filter(e => e.date === date)
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))

// Cor efetiva: a escolhida pelo casal ou a padrão de quem participa.
export const DEFAULT_COLOR: Record<Who, string> = { a: '#7B3FE4', b: '#D63B7A', ambos: '#2B2438' }
export const colorOf = (e: Event) => e.color || DEFAULT_COLOR[e.who]

// ----- Sincronização por código -----
export function encode(obj: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj))
  let s = ''
  bytes.forEach(b => (s += String.fromCharCode(b)))
  return btoa(s)
}
export function decode(str: string) {
  const s = atob(str.trim())
  const bytes = Uint8Array.from(s, c => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}
// Vale a edição mais recente de cada item.
export function merge<T extends { updated?: number }>(target: Record<string, T>, incoming: Record<string, T>) {
  let n = 0
  for (const k in incoming) {
    const i = incoming[k], t = target[k]
    if (!t || (i.updated || 0) > (t.updated || 0)) { target[k] = i; n++ }
  }
  return n
}

// ----- Ideias -----
export const newIdea = (text: string): Idea => ({ id: crypto.randomUUID(), text, done: false, updated: Date.now() })

export const dateKey = () => ymd(new Date())
