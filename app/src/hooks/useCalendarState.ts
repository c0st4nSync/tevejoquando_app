import { useCallback, useState } from 'react'
import { loadState, saveState } from '@/lib/storage'
import type { AppState } from '@/lib/types'

// Estado único do app. Cada mudança é copiada, aplicada e salva no navegador.
export function useCalendarState() {
  const [state, setState] = useState<AppState>(() => loadState())
  const commit = useCallback((change: (draft: AppState) => void) => {
    setState(prev => {
      const next = structuredClone(prev)
      change(next)
      saveState(next)
      return next
    })
  }, [])
  return { state, commit }
}
