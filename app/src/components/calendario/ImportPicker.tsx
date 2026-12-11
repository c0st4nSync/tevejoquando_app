import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { parseYmd, todayStr } from '@/lib/dates'
import type { AppState, IcsItem } from '@/lib/types'

interface Props {
  items: IcsItem[] | null
  state: AppState
  onClose: (picked: Set<string> | null) => void
}

// Escolha de compromissos a importar. Os que já estão no calendário vêm marcados.
export function ImportPicker({ items, state, onClose }: Props) {
  const today = todayStr()
  const sorted = useMemo(
    () => [...(items ?? [])].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
    [items],
  )
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [showPast, setShowPast] = useState(false)

  useEffect(() => {
    if (!items) return
    setPicked(new Set(items.filter(i => state.events[i.id] && !state.events[i.id].deleted).map(i => i.id)))
    setShowPast(false)
  }, [items, state.events])

  const rows = sorted.filter(i => showPast || i.date >= today)

  return (
    <Dialog open={!!items} onOpenChange={o => !o && onClose(null)}>
      <DialogContent className="max-h-dvh sm:max-w-lg max-sm:inset-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-0 max-sm:rounded-none">
        <DialogHeader>
          <DialogTitle>Escolha o que importar</DialogTitle>
          <DialogDescription>{sorted.length} compromisso(s) encontrado(s).</DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-between gap-2">
          <Label className="min-h-11 gap-2">
            <Checkbox checked={showPast} onCheckedChange={v => setShowPast(!!v)} />
            Mostrar compromissos passados
          </Label>
          <div className="flex gap-2">
            <Button variant="outline" className="min-h-11" onClick={() => setPicked(new Set(rows.map(r => r.id)))}>Marcar todos</Button>
            <Button variant="outline" className="min-h-11" onClick={() => setPicked(new Set())}>Desmarcar</Button>
          </div>
        </div>
        <ul className="max-h-[50dvh] overflow-y-auto divide-y rounded-xl ring-1 ring-foreground/10">
          {rows.map(it => (
            <li key={it.id}>
              <Label className="min-h-14 cursor-pointer gap-3 px-3 py-2">
                <Checkbox
                  checked={picked.has(it.id)}
                  onCheckedChange={v => setPicked(prev => {
                    const next = new Set(prev)
                    v ? next.add(it.id) : next.delete(it.id)
                    return next
                  })}
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-bold">{it.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {parseYmd(it.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })} · {it.time || 'dia inteiro'}
                  </span>
                </span>
              </Label>
            </li>
          ))}
        </ul>
        <DialogFooter className="flex-row justify-end gap-2">
          <Button variant="outline" className="min-h-11" onClick={() => onClose(null)}>Cancelar</Button>
          <Button className="min-h-11 bg-[#7B3FE4] text-white hover:bg-[#6A2FD0]" onClick={() => onClose(picked)}>
            Importar selecionados ({picked.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
