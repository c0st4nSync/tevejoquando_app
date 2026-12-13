import { useEffect, useState } from 'react'
import { CalendarIcon, Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { EVENT_COLORS } from '@/lib/colors'
import { parseYmd, ymd } from '@/lib/dates'
import { nameOf } from '@/lib/storage'
import type { AppState, Event, Rsvp, Who } from '@/lib/types'
import { RSVP_OPTIONS } from './guests'
import { cn } from '@/lib/utils'
export const TYPES = ['Encontro', 'Passeio', 'Viagem', 'Aniversário', 'Evento', 'Compromisso', 'Data especial', 'Lembrete', 'Importado']
const REMIND = [
  { value: '', label: 'Sem aviso' },
  { value: '0', label: 'Na hora' },
  { value: '30', label: '30 minutos antes' },
  { value: '60', label: '1 hora antes' },
  { value: '1440', label: '1 dia antes' },
  { value: '10080', label: '1 semana antes' },
]
export type Draft = Omit<Event, 'updated'> & { updated?: number }
interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  state: AppState
  event: Event | null
  defaultDate: string
  /** Tipo inicial para um compromisso novo (ex.: "Encontro" ao marcar encontro). */
  initialType?: string
  onSave: (ev: Draft) => void
}
const empty = (defaultDate: string, me: 'a' | 'b', type: string): Draft => ({
  id: '', title: '', date: defaultDate, time: '', who: me, type, notes: '', remind: '1440', rsvp: {}, updated: 0,
})
export function EventDialog({ open, onOpenChange, state, event, defaultDate, initialType, onSave }: Props) {
  const [f, setF] = useState<Draft>(empty(defaultDate, state.me, initialType ?? 'Compromisso'))
  const [err, setErr] = useState<{ title?: string; date?: string }>({})
  const [pickingDate, setPickingDate] = useState(false)
  const [more, setMore] = useState(false)
  // Preenche o formulário toda vez que abre. Edição já mostra os detalhes.
  useEffect(() => {
    if (!open) return
    setErr({})
    setMore(!!event)
    setF(event ? { ...event } : empty(defaultDate, state.me, initialType ?? 'Compromisso'))
  }, [open, event, defaultDate, state.me, initialType])
  const people = (f.who === 'ambos' ? ['a', 'b'] : [f.who]) as Array<'a' | 'b'>
  const who = [
    { value: 'a', label: state.names.a },
    { value: 'b', label: state.names.b },
    { value: 'ambos', label: 'Nós' },
  ]
  const isMeet = !event && initialType === 'Encontro'
  const heading = event ? 'Editar compromisso' : isMeet ? 'Marcar encontro' : 'Novo compromisso'
  const submitLabel = event ? 'Salvar' : isMeet ? 'Marcar encontro' : 'Salvar compromisso'
  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next: { title?: string; date?: string } = {}
    if (!f.title.trim()) next.title = 'Informe um título.'
    if (!f.date) next.date = 'Escolha uma data.'
    setErr(next)
    if (next.title || next.date) {
      // Leva o foco ao primeiro campo com erro.
      if (next.title) {
        document.getElementById('ev-title')?.focus()
      } else {
        document.getElementById('ev-date')?.focus()
      }
      return
    }
    onSave({ ...f, title: f.title.trim(), notes: f.notes.trim(), id: f.id || crypto.randomUUID() })
    onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-dvh overflow-y-auto sm:max-w-lg max-sm:inset-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-0 max-sm:rounded-none max-sm:content-start">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>Básico primeiro. Os detalhes ficam em Mais opções.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ev-title">{isMeet ? 'O que vão fazer?' : 'Título'}</Label>
            <Input id="ev-title" value={f.title} maxLength={80} autoComplete="off" aria-invalid={!!err.title} aria-describedby={err.title ? 'ev-title-err' : undefined}
              onChange={e => setF({ ...f, title: e.target.value })} className="min-h-11" />
            {err.title && <p id="ev-title-err" role="alert" className="text-sm font-bold text-destructive">{err.title}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ev-date">Data</Label>
              <Popover open={pickingDate} onOpenChange={setPickingDate}>
                <PopoverTrigger id="ev-date" render={<Button variant="outline" className="min-h-11 justify-start font-semibold" aria-invalid={!!err.date} aria-describedby={err.date ? 'ev-date-err' : undefined} />}>
                  <CalendarIcon data-icon="inline-start" />
                  {parseYmd(f.date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-2">
                  <Calendar
                    mode="single"
                    selected={parseYmd(f.date)}
                    defaultMonth={parseYmd(f.date)}
                    onSelect={d => {
                      if (d) setF({ ...f, date: ymd(d) })
                      setPickingDate(false)
                    }}
                  />
                </PopoverContent>
              </Popover>
              {err.date && <p id="ev-date-err" role="alert" className="text-sm font-bold text-destructive">{err.date}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ev-time">Horário <span className="font-normal text-muted-foreground">(opcional)</span></Label>
              <Input id="ev-time" type="time" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} className="min-h-11" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ev-who">Quem</Label>
            <Select items={who} value={f.who} onValueChange={v => setF({ ...f, who: v as Who })}>
              <SelectTrigger id="ev-who" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{who.map(w => <SelectItem key={w.value} value={w.value}>{w.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 justify-between font-semibold"
            aria-expanded={more}
            aria-controls="ev-more"
            onClick={() => setMore(m => !m)}
          >
            Mais opções
            <ChevronDown className={cn('transition-transform', more && 'rotate-180')} aria-hidden />
          </Button>
          {more && (
            <div id="ev-more" className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-type">Tipo</Label>
                <Select items={TYPES.map(t => ({ value: t, label: t }))} value={f.type} onValueChange={v => setF({ ...f, type: String(v) })}>
                  <SelectTrigger id="ev-type" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1.5 text-sm font-semibold">Cor no calendário</legend>
                <div className="flex flex-wrap gap-2">
                  <button
                  type="button"
                  aria-pressed={!f.color}
                  onClick={() => setF({ ...f, color: undefined })}
                  className={cn('flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold', !f.color && 'ring-2 ring-foreground')}
                >
                  Automática
                </button>
                {EVENT_COLORS.map(c => {
                    const on = !!f.color && f.color.toLowerCase() === c.hex.toLowerCase()
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={c.name}
                        aria-pressed={on}
                        onClick={() => setF({ ...f, color: c.hex })}
                        className={cn('flex size-11 items-center justify-center rounded-full ring-offset-2 ring-offset-card transition-transform active:scale-95', on && 'ring-2 ring-foreground')}
                        style={{ background: c.hex }}
                      >
                        {on && <Check className="size-5 text-white" aria-hidden />}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-remind">Avisar no celular</Label>
                <Select items={REMIND} value={f.remind} onValueChange={v => setF({ ...f, remind: String(v) })}>
                  <SelectTrigger id="ev-remind" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{REMIND.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {f.type === 'Encontro' && (
              <fieldset className="flex flex-col gap-3 rounded-2xl bg-muted/50 p-3">
                <legend className="px-1 text-sm font-semibold">Presença</legend>
                {people.map(p => {
                  const current = f.rsvp?.[p]
                  return (
                    <div key={p} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm font-bold">{nameOf(state, p)}</span>
                      <ToggleGroup
                        className="grid w-full grid-cols-3 sm:w-auto sm:grid-flow-col"
                        aria-label={`Presença de ${nameOf(state, p)}`}
                        value={current ? [current] : []}
                        onValueChange={v => {
                          const next = (v[v.length - 1] as Rsvp | undefined) ?? undefined
                          setF({ ...f, rsvp: { ...f.rsvp, [p]: next } })
                        }}
                        variant="outline"
                      >
                        {RSVP_OPTIONS.map(o => (
                          <ToggleGroupItem key={o.value} value={o.value} className="min-h-11 px-2">{o.label}</ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  )
                })}
              </fieldset>
              )}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-notes">Observações</Label>
                <Textarea id="ev-notes" rows={3} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter className="flex-row justify-end gap-2 max-sm:rounded-none">
            <Button type="button" variant="outline" className="min-h-11" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" className="min-h-11 bg-primary text-primary-foreground hover:bg-primary-hover">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
