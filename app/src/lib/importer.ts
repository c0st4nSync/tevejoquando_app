import { parseIcs } from './ics'
import { ymd } from './dates'
import type { AppState, IcsItem, Who } from './types'

export type Commit = (change: (draft: AppState) => void) => void
// Abre a lista de compromissos para a pessoa escolher. Devolve os ids marcados, ou null se cancelar.
export type Picker = (items: IcsItem[], state: AppState) => Promise<Set<string> | null>

const DAY = 864e5
export const importWindow = () => {
  const y = new Date().getFullYear()
  return { from: Date.UTC(y - 1, 0, 1), to: Date.UTC(y + 2, 11, 31) }
}
const srcOf = (it: IcsItem) => JSON.stringify([it.date, it.time, it.title, it.notes])

// Mantém edições e exclusões feitas no app; só atualiza o que mudou na origem.
export async function applyImport(
  text: string, who: Who, source: string | null, state: AppState, commit: Commit, pick: Picker,
): Promise<string | null> {
  const { from, to } = importWindow()
  const { items, unsupported } = parseIcs(text, from, to)
  const picked = items.length ? await pick(items, state) : new Set<string>()
  if (!picked) return null
  const now = Date.now(), seen = new Set(items.map(i => i.id))
  let changed = 0, removed = 0
  commit(draft => {
    for (const it of items) {
      if (!picked.has(it.id)) continue
      const old = draft.events[it.id]
      draft.events[it.id] = {
        ...it, src: srcOf(it), source,
        who: old ? old.who : who,
        type: old ? old.type : 'Importado',
        remind: old ? old.remind : '1440',
        updated: now,
      }
      changed++
    }
    if (source) {
      const oldest = ymd(new Date(from + 2 * DAY))
      for (const ev of Object.values(draft.events)) {
        if (ev.source === source && !ev.deleted && !seen.has(ev.id) && ev.date >= oldest) {
          draft.events[ev.id] = { ...ev, deleted: true, gone: true, updated: now }
          removed++
        }
      }
    }
  })
  return `${items.length} compromisso(s) lidos, ${changed} novo(s) ou atualizado(s)` +
    (removed ? `, ${removed} removido(s)` : '') +
    (unsupported ? `. ${unsupported} repetição(ões) complexa(s) entraram só na primeira data` : '') + '.'
}


