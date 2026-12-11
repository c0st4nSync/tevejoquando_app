import { useMemo } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { addDays, parseYmd, todayStr, weekStart, ymd } from '@/lib/dates'
import { colorOf, eventsOn } from '@/lib/storage'
import type { AppState, Event } from '@/lib/types'
import { textOn } from '@/lib/colors'
import { cn } from '@/lib/utils'

export type View = 'mes' | 'semana'

interface Props {
  state: AppState
  view: View
  setView: (v: View) => void
  selected: string
  onSelect: (date: string) => void
  cursor: Date
  onShift: (n: number) => void
  onToday: () => void
}

const DOW = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

// Chip com a cor do compromisso e texto que sempre tem contraste suficiente.
export function EventChip({ ev, compact = false }: { ev: Event; compact?: boolean }) {
  const bg = colorOf(ev)
  return (
    <span
      className={cn(
        'flex min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold',
        compact && 'text-[11px]',
      )}
      style={{ background: bg, color: textOn(bg) }}
    >
      <span className="shrink-0 tabular-nums">{ev.time}</span>
      <span className="truncate">{ev.title}</span>
    </span>
  )
}

export function CalendarGrid({ state, view, setView, selected, onSelect, cursor, onShift, onToday }: Props) {
  const today = todayStr()
  const monthLabel = cursor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  const days = useMemo(() => {
    if (view === 'semana') {
      const start = weekStart(selected)
      return Array.from({ length: 7 }, (_, i) => addDays(start, i))
    }
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
    const offset = first.getDay()
    return Array.from({ length: 42 }, (_, i) => ymd(new Date(cursor.getFullYear(), cursor.getMonth(), 1 - offset + i)))
  }, [view, selected, cursor])

  const title =
    view === 'semana'
      ? `${parseYmd(days[0]).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} – ${parseYmd(days[6]).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`
      : monthLabel

  return (
    <section aria-labelledby="cal-title" className="rounded-3xl bg-card p-4 shadow-sm ring-1 ring-foreground/5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 id="cal-title" aria-live="polite" className="font-display mr-auto text-2xl font-semibold first-letter:uppercase italic text-[#2B1E3D] sm:text-3xl">
          {title}
        </h2>
        <ToggleGroup
          aria-label="Tipo de visão"
          value={[view]}
          onValueChange={v => v[0] && setView(v[0] as View)}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="mes" className="min-h-11 px-4">Mês</ToggleGroupItem>
          <ToggleGroupItem value="semana" className="min-h-11 px-4">Semana</ToggleGroupItem>
        </ToggleGroup>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-lg" aria-label={view === 'semana' ? 'Semana anterior' : 'Mês anterior'} onClick={() => onShift(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" className="min-h-11" onClick={onToday}>
            <CalendarDays data-icon="inline-start" />
            Hoje
          </Button>
          <Button variant="outline" size="icon-lg" aria-label={view === 'semana' ? 'Próxima semana' : 'Próximo mês'} onClick={() => onShift(1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div role="group" aria-label={view === 'semana' ? 'Dias da semana' : 'Dias do mês'} className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {(view === 'mes' ? DOW : days.map(d => parseYmd(d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').slice(0, 3))).map((x, i) => (
          <div key={i} aria-hidden="true" className="pb-1 text-center text-xs font-extrabold tracking-wide text-muted-foreground">
            {x}
          </div>
        ))}
        {days.map(s => {
          const d = parseYmd(s)
          const evs = eventsOn(state, s)
          const outside = view === 'mes' && d.getMonth() !== cursor.getMonth()
          const isSel = s === selected
          const isToday = s === today
          const label = `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}${
            evs.length ? `, ${evs.length} compromisso${evs.length > 1 ? 's' : ''}: ${evs.map(e => (e.time ? e.time + ' ' : '') + e.title).join('; ')}` : ', livre'
          }`
          return (
            <button
              key={s}
              type="button"
              aria-label={label}
              aria-pressed={isSel}
              onClick={() => onSelect(s)}
              className={cn(
                'flex min-h-14 flex-col items-stretch gap-1 rounded-xl p-1 text-left transition-colors sm:min-h-24 sm:p-1.5',
                'bg-background ring-1 ring-inset ring-border hover:bg-muted',
                outside && 'bg-muted/40 text-muted-foreground',
                week(view) && 'sm:min-h-40',
                isSel && 'ring-2 ring-[#2B1E3D]',
              )}
            >
              <span
                className={cn(
                  'flex size-8 items-center justify-center self-start rounded-full text-sm font-extrabold tabular-nums',
                  isToday && 'bg-[#7B3FE4] text-white',
                )}
              >
                {d.getDate()}
              </span>
              {/* Telas pequenas: bolinhas coloridas. Telas maiores: chips com título. */}
              <span className="flex flex-wrap gap-1 sm:hidden" aria-hidden="true">
                {evs.slice(0, 4).map(e => (
                  <span key={e.id} className="size-2.5 rounded-full" style={{ background: colorOf(e) }} />
                ))}
              </span>
              <span className="hidden min-w-0 flex-col gap-1 sm:flex" aria-hidden="true">
                {evs.slice(0, view === 'semana' ? 8 : 3).map(e => (
                  <EventChip key={e.id} ev={e} compact />
                ))}
                {view === 'mes' && evs.length > 3 && <span className="text-xs font-bold text-muted-foreground">+{evs.length - 3}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

const week = (v: View) => v === 'semana'
