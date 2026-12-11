import { useCallback, useMemo, useState } from 'react'
import { CalendarPlus, Download } from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Wordmark } from '@/components/calendario/Logo'
import { CalendarGrid, type View } from '@/components/calendario/CalendarGrid'
import { EventCard } from '@/components/calendario/EventCard'
import { EventDialog, type Draft } from '@/components/calendario/EventDialog'
import { ImportPicker } from '@/components/calendario/ImportPicker'
import { Upcoming } from '@/components/calendario/Upcoming'
import { BackupCard, IdeasCard, ImportCard, PeopleCard, SyncCard } from '@/components/calendario/SidePanels'
import { useCalendarState } from '@/hooks/useCalendarState'
import { addDays, dayDiff, fmtLong, parseYmd, todayStr, ymd } from '@/lib/dates'
import { eventsOn, live } from '@/lib/storage'
import { downloadIcs } from '@/lib/reminders'
import type { Event, IcsItem } from '@/lib/types'
import type { Picker } from '@/lib/importer'
import { toast } from 'sonner'

interface PickRequest { items: IcsItem[]; resolve: (s: Set<string> | null) => void }

export default function App() {
  const { state, commit } = useCalendarState()
  const [view, setView] = useState<View>('mes')
  const [selected, setSelected] = useState(todayStr())
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const [editing, setEditing] = useState<{ open: boolean; event: Event | null; type?: string }>({ open: false, event: null })
  const [toDelete, setToDelete] = useState<Event | null>(null)
  const [pick, setPick] = useState<PickRequest | null>(null)
  const [, force] = useState(0)
  const [incluirNos, setIncluirNos] = useState(false)

  const pickItems: Picker = useCallback((items) => new Promise(resolve => setPick({ items, resolve })), [])

  const dayEvents = useMemo(() => eventsOn(state, selected), [state, selected])

  // Muda o mês/semana mantendo a data selecionada coerente.
  const go = (n: number) => {
    if (view === 'semana') {
      const next = addDays(selected, n * 7)
      setSelected(next)
      const d = parseYmd(next); d.setDate(1); setCursor(d)
    } else {
      const d = new Date(cursor.getFullYear(), cursor.getMonth() + n, 1)
      setCursor(d)
      setSelected(ymd(d))
    }
  }
  const selectDay = (s: string) => {
    setSelected(s)
    const d = parseYmd(s)
    if (d.getMonth() !== cursor.getMonth() || d.getFullYear() !== cursor.getFullYear()) {
      d.setDate(1); setCursor(d)
    }
  }

  const meets = live(state.events).filter(e => ['Encontro', 'Passeio', 'Viagem'].includes(e.type))
  const today = todayStr()
  const past = meets.filter(e => e.date <= today).sort((a, b) => b.date.localeCompare(a.date))
  const future = meets.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))

  const openNew = (type?: string) => setEditing({ open: true, event: null, type })
  const openEdit = (ev: Event) => { setSelected(ev.date); setEditing({ open: true, event: ev }) }

  return (
    <div className="min-h-dvh bg-[#F3EEFB] text-[#2B1E3D]">
      <Toaster position="top-center" />
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-8 sm:pt-8">
        <Wordmark />
        <Button className="min-h-11 bg-primary text-primary-foreground hover:bg-primary-hover" onClick={() => openNew('Encontro')}>
          <CalendarPlus data-icon="inline-start" /> Marcar encontro
        </Button>
        <Button variant="outline" className="min-h-11" onClick={() => openNew()}>Outro compromisso</Button>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-8">
        <div className="flex min-w-0 flex-col gap-5">
          <CalendarGrid
            state={state}
            view={view}
            setView={setView}
            selected={selected}
            onSelect={selectDay}
            cursor={cursor}
            onShift={go}
            onToday={() => { const t = todayStr(); setSelected(t); const d = parseYmd(t); d.setDate(1); setCursor(d) }}
          />

          <section aria-labelledby="day-title" className="rounded-3xl bg-card p-4 shadow-sm ring-1 ring-foreground/5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="day-title" className="font-display text-2xl font-semibold italic first-letter:uppercase">{fmtLong(selected)}</h2>
              <Button variant="outline" className="min-h-11" onClick={() => { setEditing({ open: true, event: null }) }}>
                <CalendarPlus data-icon="inline-start" /> Novo aqui
              </Button>
            </div>
            <div className="flex flex-col gap-3">
              {dayEvents.length === 0 && <p className="text-muted-foreground">Nada marcado para este dia.</p>}
              {dayEvents.map(ev => (
                <EventCard key={ev.id} state={state} ev={ev}
                  onEdit={() => openEdit(ev)}
                  onDelete={() => setToDelete(ev)}
                  onReminder={() => downloadIcs([ev], ev.title)} />
              ))}
            </div>
          </section>

          <Card>
            <CardHeader><CardTitle className="font-display text-xl italic">Resumo</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-1">
              <p className="text-base">
                {past.length ? `Último encontro: há ${Math.abs(dayDiff(past[0].date, today))} dia(s)` : 'Nenhum encontro registrado ainda.'}
              </p>
              <p className="text-2xl font-extrabold">
                {future.length
                  ? `Próximo encontro: ${dayDiff(future[0].date, today) === 0 ? 'hoje!' : 'em ' + dayDiff(future[0].date, today) + ' dia(s)'}`
                  : 'Nenhum encontro marcado ainda.'}
              </p>
              {future[0] && <p className="text-sm text-muted-foreground">{future[0].title}</p>}
              <p className="text-sm text-muted-foreground">Encontros registrados: {meets.length}</p>
            </CardContent>
          </Card>
        </div>

        <aside className="flex min-w-0 flex-col gap-5">
          <Upcoming state={state} onOpen={ev => { setSelected(ev.date); const d = parseYmd(ev.date); d.setDate(1); setCursor(d) }} />
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
            <Checkbox checked={incluirNos} onCheckedChange={v => setIncluirNos(!!v)} aria-label="Incluir os compromissos de Nós" />
            Incluir os compromissos de Nós
          </label>
          <Button variant="outline" className="min-h-11" onClick={() => {
            // só os seus compromissos; "Nós" só se a caixa estiver marcada (nunca os da outra pessoa)
            const list = live(state.events).filter(e => e.date >= todayStr() && (e.who === state.me || (incluirNos && e.who === 'ambos')))
            if (!list.length) return toast('Não há compromissos para frente para enviar.')
            downloadIcs(list, 'Meus compromissos - ' + state.names[state.me])
          }}>
            <Download data-icon="inline-start" /> Enviar meus compromissos para o celular
          </Button>
          <IdeasCard state={state} commit={commit} />
          <ImportCard state={state} commit={commit} pick={pickItems} onChanged={() => force(n => n + 1)} />
          <PeopleCard state={state} commit={commit} />
          <BackupCard state={state} commit={commit} />
          <SyncCard state={state} commit={commit} />
        </aside>
      </main>

      <EventDialog
        open={editing.open}
        onOpenChange={o => setEditing(s => ({ ...s, open: o }))}
        state={state}
        event={editing.event}
        defaultDate={selected}
        initialType={editing.type}
        onSave={(ev: Draft) => {
          commit(d => {
            const old = d.events[ev.id]
            d.events[ev.id] = { ...old, ...ev, updated: Date.now() } as Event
          })
          setSelected(ev.date)
        }}
      />

      <AlertDialog open={!!toDelete} onOpenChange={o => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir compromisso?</AlertDialogTitle>
            <AlertDialogDescription>{toDelete?.title} será removido do calendário dos dois.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Cancelar</AlertDialogCancel>
            <AlertDialogAction className="min-h-11" variant="destructive" onClick={() => {
              if (!toDelete) return
              commit(d => { d.events[toDelete.id] = { ...toDelete, deleted: true, updated: Date.now() } })
              toast('Compromisso excluído.')
            }}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ImportPicker
        items={pick?.items ?? null}
        state={state}
        onClose={picked => { pick?.resolve(picked); setPick(null) }}
      />
    </div>
  )
}
