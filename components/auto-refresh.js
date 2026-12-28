'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Reloads the server-rendered data while the page is visible, and at once when a visitor returns to it. */
export function AutoRefresh({ seconds }) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') router.refresh()
    }
    const timer = setInterval(refresh, seconds * 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [router, seconds])

  return null
}
