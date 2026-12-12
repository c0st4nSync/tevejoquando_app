import { useState, type FormEvent } from 'react'
import { Dice5, Download, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { live, encode, decode, merge, newIdea } from '@/lib/storage'
import { applyImport, type Commit, type Picker } from '@/lib/importer'
import type { AppState, Who } from '@/lib/types'
import { toast } from 'sonner'
import { useRef } from 'react'
import { cn } from '@/lib/utils'

// ----- Ideias de encontro -----
export function IdeasCard({ state, commit }: { state: AppState; commit: Commit }) {
  const [text, setText] = useState('')
  const [drawn, setDrawn] = useState<string | null>(null)
  const list = live(state.ideas).sort((a, b) => Number(a.done) - Number(b.done) || a.text.localeCompare(b.text))
  const fileRef = useRef<HTMLInputElement>(null)

  function add(e: FormEvent) {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    commit(d => { const i = newIdea(t); d.ideas[i.id] = i })
    setText('')
  }

  async function onFile(file: File) {
    const buf = await file.arrayBuffer()
    let raw: string
    try { raw = new TextDecoder('utf-8', { fatal: true }).decode(buf) }
    catch { raw = new TextDecoder('windows-1252').decode(buf) }
    const marcador = /^\s*(?:[-*•·]|\d+[.)])\s*/
    const seen = new Set(list.map(i => i.text.toLowerCase()))
    const novas: string[] = []
    raw.replace(/^﻿/, '').split(/\r?\n/).forEach(l => {
      const t = l.replace(marcador, '').replace(/\s+/g, ' ').trim().slice(0, 120)
      if (!t || seen.has(t.toLowerCase())) return
      seen.add(t.toLowerCase())
      novas.push(t)
    })
    novas.sort((a, b) => a.localeCompare(b, 'pt-BR'))
    commit(d => novas.forEach(t => { const i = newIdea(t); d.ideas[i.id] = i }))
    toast(novas.length ? `${novas.length} ideia(s) adicionada(s).` : 'Nenhuma ideia nova no arquivo.')
  }

  return (
    <Card>
      <CardHeader><CardTitle className="font-display text-xl italic">Ideias de encontro</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form onSubmit={add} className="flex gap-2">
          <Label htmlFor="idea-txt" className="sr-only">Nova ideia</Label>
          <Input id="idea-txt" value={text} maxLength={120} placeholder="Ex.: cinema, piquenique, show" className="min-h-11" onChange={e => setText(e.target.value)} />
          <Button type="submit" className="min-h-11">Adicionar</Button>
        </form>
        <div className="flex flex-col gap-2">
          <Button variant="outline" className="min-h-11 justify-start" onClick={() => fileRef.current?.click()}>
            <Upload data-icon="inline-start" /> Importar .txt (uma ideia por linha)
          </Button>
          <input ref={fileRef} type="file" accept=".txt,text/plain" className="sr-only" tabIndex={-1} aria-label="Arquivo de ideias"
            onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
          <Button variant="outline" className="min-h-11 justify-start" onClick={() => {
            // uma ideia por linha, no mesmo formato que a importação lê
            const lista = list.map(i => i.text).sort((a, b) => a.localeCompare(b, 'pt-BR'))
            if (!lista.length) return toast('Não há ideias para exportar.')
            const url = URL.createObjectURL(new Blob([lista.join('\r\n') + '\r\n'], { type: 'text/plain;charset=utf-8' }))
            const a = document.createElement('a')
            a.href = url; a.download = 'ideias de encontros.txt'; a.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
          }}>
            <Download data-icon="inline-start" /> Exportar ideias (.txt)
          </Button>
        </div>
        <ul className="flex flex-col gap-1">
          {list.length === 0 && <li className="text-sm text-muted-foreground">Adicione ideias de encontro aqui.</li>}
          {list.map(i => (
            <li key={i.id} className="flex min-h-11 items-center gap-3">
              <Checkbox
                checked={i.done}
                aria-label={`Marcar como feita: ${i.text}`}
                onCheckedChange={v => commit(d => { d.ideas[i.id] = { ...i, done: !!v, updated: Date.now() } })}
              />
              <span className={cn('min-w-0 flex-1 truncate', i.done && 'text-muted-foreground line-through')}>{i.text}</span>
              <Button variant="ghost" size="icon" aria-label={`Remover ideia: ${i.text}`}
                onClick={() => commit(d => { d.ideas[i.id] = { ...i, deleted: true, updated: Date.now() } })}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="min-h-11" onClick={() => {
            const pool = list.filter(i => !i.done)
            setDrawn(pool.length ? pool[Math.floor(Math.random() * pool.length)].text : 'Sem ideias pendentes.')
          }}>
            <Dice5 data-icon="inline-start" /> Sortear uma ideia
          </Button>
          <p role="status" aria-live="polite" className="text-center text-lg font-bold">{drawn && `Sorteada: ${drawn}`}</p>
        </div>
      </CardContent>
    </Card>
  )
}

// ----- Pessoas -----
export function PeopleCard({ state, commit }: { state: AppState; commit: Commit }) {
  return (
    <Card>
      <CardHeader><CardTitle className="font-display text-xl italic">Pessoas</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        {(['a', 'b'] as const).map(p => (
          <div key={p} className="flex flex-col gap-1.5">
            <Label htmlFor={`name-${p}`}>Nome da pessoa {p.toUpperCase()}</Label>
            <Input id={`name-${p}`} value={state.names[p]} maxLength={30} className="min-h-11"
              onChange={e => commit(d => { d.names[p] = e.target.value.trim() || (p === 'a' ? 'Pessoa A' : 'Pessoa B') })} />
          </div>
        ))}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="me">Eu sou</Label>
          <select id="me" value={state.me} className="min-h-11 rounded-lg border bg-background px-3"
            onChange={e => commit(d => { d.me = e.target.value as 'a' | 'b' })}>
            <option value="a">{state.names.a}</option>
            <option value="b">{state.names.b}</option>
          </select>
        </div>
      </CardContent>
    </Card>
  )
}

// ----- Importar .ics -----
export function ImportCard({ state, commit, pick, onChanged }: { state: AppState; commit: Commit; pick: Picker; onChanged: () => void }) {
  const [who, setWho] = useState<Who>(state.me)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function run(task: () => Promise<string | null>) {
    setBusy(true)
    try {
      const msg = await task()
      if (msg === null) toast('Importação cancelada.')
      else toast(msg)
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não consegui importar.')
    } finally { setBusy(false) }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="font-display text-xl italic">Importar do Google ou iCloud</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="imp-who">De quem é este calendário</Label>
          <select id="imp-who" value={who} className="min-h-11 rounded-lg border bg-background px-3" onChange={e => setWho(e.target.value as Who)}>
            <option value="a">{state.names.a}</option>
            <option value="b">{state.names.b}</option>
            <option value="ambos">Nós</option>
          </select>
        </div>
        <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => fileRef.current?.click()}>
          <Upload data-icon="inline-start" /> Escolher arquivo .ics
        </Button>
        <input ref={fileRef} type="file" accept=".ics,text/calendar" className="sr-only" tabIndex={-1} aria-label="Arquivo .ics"
          onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => applyImport(await f.text(), who, null, state, commit, pick)); e.target.value = '' }} />
      </CardContent>
    </Card>
  )
}

// ----- Backup em arquivo -----
// Salva tudo (eventos e ideias) num .json. No iPhone abre o menu de compartilhar (ex.: Arquivos → iCloud Drive).
export function BackupCard({ state, commit }: { state: AppState; commit: Commit }) {
  const fileRef = useRef<HTMLInputElement>(null)

  async function salvar() {
    const nome = `te-vejo-quando-backup-${new Date().toISOString().slice(0, 10)}.json`
    const arquivo = new File([JSON.stringify({ events: state.events, ideas: state.ideas, names: state.names, me: state.me, versao: 1 }, null, 2)], nome, { type: 'application/json' })
    // Tenta o menu de compartilhar (iPhone/Android). Se não estiver disponível ou falhar
    // (ex.: navegador de computador), cai para o download direto do arquivo.
    let compartilhado = false
    try {
      if (navigator.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: nome })
        compartilhado = true
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      // senão, segue para o download abaixo
    }
    if (compartilhado) { toast('Backup salvo.'); return }
    try {
      const url = URL.createObjectURL(arquivo)
      const a = document.createElement('a')
      a.href = url; a.download = nome
      document.body.appendChild(a); a.click()
      setTimeout(() => { URL.revokeObjectURL(url); a.remove() }, 1500)
      toast('Backup salvo.')
    } catch {
      toast.error('Não consegui salvar o backup.')
    }
  }

  async function restaurar(file: File) {
    try {
      const inc = JSON.parse(await file.text())
      if (!inc || typeof inc.events !== 'object' || typeof inc.ideas !== 'object') throw new Error('formato')
      const dry = structuredClone(state)
      const n = merge(dry.events, inc.events) + merge(dry.ideas, inc.ideas)
      commit(d => { merge(d.events, inc.events); merge(d.ideas, inc.ideas) })
      toast(`Backup carregado. ${n} item(ns) atualizado(s).`)
    } catch {
      toast.error('Esse arquivo não é um backup do calendário.')
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="font-display text-xl italic">Backup</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">Salve um arquivo com todos os compromissos e ideias. No iPhone, escolha "Salvar em Arquivos" para guardar no iCloud Drive. Para restaurar, escolha o arquivo salvo.</p>
        <Button className="min-h-11" onClick={salvar}>Salvar backup</Button>
        <Button variant="outline" className="min-h-11" onClick={() => fileRef.current?.click()}>
          <Upload data-icon="inline-start" /> Carregar backup
        </Button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="Arquivo de backup"
          onChange={e => { const f = e.target.files?.[0]; if (f) restaurar(f); e.target.value = '' }} />
      </CardContent>
    </Card>
  )
}

// ----- Sincronizar por código -----
export function SyncCard({ state, commit }: { state: AppState; commit: Commit }) {
  const code = encode({ events: state.events, ideas: state.ideas })
  const [incoming, setIncoming] = useState('')
  return (
    <Card>
      <CardHeader><CardTitle className="font-display text-xl italic">Sincronizar entre os dois</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">Os dados ficam no seu navegador. Copie o seu código e envie para a outra pessoa. Cole o código recebido para mesclar. Vale a edição mais recente de cada item.</p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="meu-codigo">Meu código</Label>
          <Textarea id="meu-codigo" readOnly value={code} rows={3} className="font-mono text-xs" />
        </div>
        <Button variant="outline" className="min-h-11" onClick={async () => {
          try { await navigator.clipboard.writeText(code); toast('Código copiado.') }
          catch { toast('Não consegui copiar. Selecione o código e use Ctrl+C.') }
        }}>Copiar meu código</Button>
        <Button variant="outline" className="min-h-11" onClick={() => {
          const url = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }))
          const a = document.createElement('a')
          a.href = url
          a.download = 'te-vejo-quando-codigo.txt'
          a.click()
          URL.revokeObjectURL(url)
        }}>Baixar código (.txt)</Button>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="outro-codigo">Código recebido</Label>
          <Textarea id="outro-codigo" value={incoming} rows={3} placeholder="Cole aqui o código dela" className="font-mono text-xs" onChange={e => setIncoming(e.target.value)} />
        </div>
        <Button className="min-h-11" disabled={!incoming.trim()} onClick={() => {
          try {
            const inc = decode(incoming)
            const dry = structuredClone(state)
            const n = merge(dry.events, inc.events || {}) + merge(dry.ideas, inc.ideas || {})
            commit(d => { merge(d.events, inc.events || {}); merge(d.ideas, inc.ideas || {}) })
            setIncoming('')
            toast(`Pronto. ${n} item(ns) atualizado(s).`)
          } catch { toast.error('Código inválido. Confira se copiou tudo.') }
        }}>Importar e mesclar</Button>
      </CardContent>
    </Card>
  )
}
