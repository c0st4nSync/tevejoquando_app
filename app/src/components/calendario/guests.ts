import type { Rsvp } from '@/lib/types'

export const RSVP_LABEL: Record<Rsvp, string> = { sim: 'vai', talvez: 'talvez', nao: 'não vai' }
export const RSVP_OPTIONS: Array<{ value: Rsvp; label: string }> = [
  { value: 'sim', label: 'Vou' },
  { value: 'talvez', label: 'Talvez' },
  { value: 'nao', label: 'Não vou' },
]
