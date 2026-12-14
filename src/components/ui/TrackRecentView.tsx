'use client'

import { useEffect } from 'react'
import { useRecentlyViewed } from '@/components/ui/useRecentlyViewed'

export default function TrackRecentView(props: {
  href: string
  title: string
  category?: string
  organization?: string
  location?: string
  typeLabel?: string
  deadline?: string
  image?: string
  thumbnail?: string
  poster?: string
  thumbnailType?: string
  thumbnailPosition?: string
  imageAlt?: string
}) {
  const { track } = useRecentlyViewed()

  useEffect(() => {
    track(props)
  }, [props.href, props.title]) // eslint-disable-line react-hooks/exhaustive-deps -- track once per listing

  return null
}
