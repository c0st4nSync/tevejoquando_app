import { CalendarClock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { parseYmd, todayStr } from '@/lib/dates'
import { colorOf, live, nameOf } from '@/lib/storage'
import type { AppState, Event } from '@/lib/types'
import { textOn } from '@/lib/colors'

interface Props {
  state: AppState
  onOpen: (ev: Event) => void
}

// Cards no estilo "próximos eventos": bloco de data colorido + título + detalhes.
export function Upcoming({ state, onOpen }: Props) {
  const today = todayStr()
  const list = live(state.events)
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
    .slice(0, 6)
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="font-display text-xl italic">Próximos eventos</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {list.length === 0 && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarClock className="size-4" aria-hidden /> Nada agendado à frente.
          </p>
        )}
        {list.map(ev => {
          const d = parseYmd(ev.date)
          const bg = colorOf(ev)
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => onOpen(ev)}
              className="flex items-stretch gap-3 overflow-hidden rounded-2xl bg-background text-left ring-1 ring-foreground/10 transition-colors hover:bg-muted min-h-20"
            >
              <span className="flex w-16 shrink-0 flex-col items-center justify-center py-2" style={{ background: bg, color: textOn(bg) }}>
                <span className="text-2xl leading-none font-extrabold tabular-nums">{d.getDate()}</span>
                <span className="mt-1 text-[11px] font-bold tracking-wide uppercase">
                  {d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}
                </span>
              </span>
              <span className="flex min-w-0 flex-col justify-center gap-0.5 py-2 pr-3">
                <span className="truncate text-sm font-extrabold">{ev.title}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {ev.time ? ev.time + ' · ' : ''}
                  {nameOf(state, ev.who)}
                  {ev.notes ? ' · ' + ev.notes.split('\n')[0] : ''}
                </span>
              </span>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}
