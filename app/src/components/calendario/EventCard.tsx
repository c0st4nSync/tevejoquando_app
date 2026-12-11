import { Bell, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { colorOf, nameOf } from '@/lib/storage'
import type { AppState, Event, Rsvp } from '@/lib/types'
import { textOn } from '@/lib/colors'
import { RSVP_LABEL } from './guests'

interface Props {
  state: AppState
  ev: Event
  onEdit: () => void
  onDelete: () => void
  onReminder: () => void
}

export function EventCard({ state, ev, onEdit, onDelete, onReminder }: Props) {
  const bg = colorOf(ev)
  const rsvp = ev.rsvp ?? {}
  const people: Array<'a' | 'b'> = ev.who === 'ambos' ? ['a', 'b'] : [ev.who]
  return (
    <article className="overflow-hidden rounded-2xl ring-1 ring-foreground/10" aria-label={ev.title}>
      <div className="flex items-center gap-3 px-4 py-3" style={{ background: bg, color: textOn(bg) }}>
        <span className="text-sm font-extrabold tabular-nums">{ev.time || 'Dia todo'}</span>
        <h3 className="min-w-0 flex-1 truncate text-base font-extrabold">{ev.title}</h3>
      </div>
      <div className="flex flex-col gap-3 bg-card p-4">
        <p className="text-sm text-muted-foreground">
          {ev.type} · {nameOf(state, ev.who)}
        </p>
        {ev.notes && <p className="whitespace-pre-wrap text-sm">{ev.notes}</p>}
        {people.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Participantes">
            {people.map(p => {
              const st = rsvp[p] as Rsvp | undefined
              return (
                <li key={p}>
                  <Badge variant={st === 'sim' ? 'default' : 'outline'}>
                    {state.names[p]}: {st ? RSVP_LABEL[st] : 'sem resposta'}
                  </Badge>
                </li>
              )
            })}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="min-h-11" onClick={onReminder}>
            <Bell data-icon="inline-start" />
            Lembrete
          </Button>
          <Button variant="outline" className="min-h-11" onClick={onEdit} aria-label={`Editar ${ev.title}`}>
            <Pencil data-icon="inline-start" />
            Editar
          </Button>
          <Button variant="ghost" className="min-h-11 text-destructive" onClick={onDelete} aria-label={`Excluir ${ev.title}`}>
            <Trash2 data-icon="inline-start" />
            Excluir
          </Button>
        </div>
      </div>
    </article>
  )
}
