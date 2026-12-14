'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  readRecentlyViewed,
  RECENT_CHANGE_EVENT,
  RECENT_STORAGE_KEY,
  trackRecentlyViewed,
  writeRecentlyViewed,
  type RecentOpportunity,
} from '@/lib/recently-viewed'

export function useRecentlyViewed() {
  const [items, setItems] = useState<RecentOpportunity[]>([])
  const [ready, setReady] = useState(false)

  const refresh = useCallback(() => {
    setItems(readRecentlyViewed())
    setReady(true)
  }, [])

  useEffect(() => {
    refresh()
    const onStorage = (event: StorageEvent) => {
      if (event.key && event.key !== RECENT_STORAGE_KEY) return
      refresh()
    }
    const onCustom = () => refresh()
    window.addEventListener('storage', onStorage)
    window.addEventListener(RECENT_CHANGE_EVENT, onCustom)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(RECENT_CHANGE_EVENT, onCustom)
    }
  }, [refresh])

  const track = useCallback((input: Parameters<typeof trackRecentlyViewed>[0]) => {
    setItems(trackRecentlyViewed(input))
  }, [])

  const clear = useCallback(() => {
    setItems(writeRecentlyViewed([]))
  }, [])

  return { items, ready, track, clear }
}
