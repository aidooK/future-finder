'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  isOpportunitySaved,
  readSavedOpportunities,
  removeSavedOpportunity,
  SAVED_CHANGE_EVENT,
  SAVED_STORAGE_KEY,
  toggleSavedOpportunity,
  writeSavedOpportunities,
  type SavedOpportunity,
} from '@/lib/saved'

type SavedContextValue = {
  items: SavedOpportunity[]
  ready: boolean
  count: number
  isSaved: (href: string) => boolean
  toggle: (input: Parameters<typeof toggleSavedOpportunity>[1]) => boolean
  remove: (href: string) => void
  clear: () => void
}

const SavedContext = createContext<SavedContextValue | null>(null)

export function SavedProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedOpportunity[]>([])
  const [ready, setReady] = useState(false)

  const refresh = useCallback(() => {
    setItems(readSavedOpportunities())
    setReady(true)
  }, [])

  useEffect(() => {
    refresh()
    const onStorage = (event: StorageEvent) => {
      if (event.key && event.key !== SAVED_STORAGE_KEY) return
      refresh()
    }
    const onCustom = () => refresh()
    window.addEventListener('storage', onStorage)
    window.addEventListener(SAVED_CHANGE_EVENT, onCustom)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(SAVED_CHANGE_EVENT, onCustom)
    }
  }, [refresh])

  const value = useMemo<SavedContextValue>(() => ({
    items,
    ready,
    count: items.length,
    isSaved: href => isOpportunitySaved(items, href),
    toggle: input => {
      const result = toggleSavedOpportunity(readSavedOpportunities(), input)
      setItems(writeSavedOpportunities(result.items))
      return result.saved
    },
    remove: href => {
      setItems(writeSavedOpportunities(removeSavedOpportunity(readSavedOpportunities(), href)))
    },
    clear: () => {
      setItems(writeSavedOpportunities([]))
    },
  }), [items, ready])

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export function useSavedOpportunities() {
  const value = useContext(SavedContext)
  if (!value) {
    throw new Error('useSavedOpportunities must be used within SavedProvider')
  }
  return value
}
