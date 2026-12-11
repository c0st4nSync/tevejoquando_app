export type Who = 'a' | 'b' | 'ambos'
export type Rsvp = 'sim' | 'talvez' | 'nao'

export interface Event {
  id: string
  title: string
  date: string // AAAA-MM-DD
  time: string // HH:MM ou ''
  who: Who
  type: string
  notes: string
  remind: string // minutos antes, '' = sem aviso
  color?: string // cor escolhida pelo casal; ausente = cor padrão de quem
  rsvp?: Partial<Record<'a' | 'b', Rsvp>>
  updated: number
  deleted?: boolean
  src?: string
  source?: string | null
  gone?: boolean
}

export interface Idea {
  id: string
  text: string
  done: boolean
  updated: number
  deleted?: boolean
}

export interface AppState {
  me: 'a' | 'b'
  names: { a: string; b: string }
  events: Record<string, Event>
  ideas: Record<string, Idea>
}

export interface IcsItem {
  id: string
  date: string
  time: string
  title: string
  notes: string
}
