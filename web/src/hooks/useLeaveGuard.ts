import { useCallback, useEffect, useRef, useState } from 'react'
import { navigate } from '../utils/navigate.ts'

interface PendingLeave {
  url: string
  /** Runs only if the user goes on: what the next page needs (the project for DB2CRUD) */
  prepare?: () => boolean
}

/** Warns before leaving the page while there is work that would be lost. The page's own links that leave it in the
 * same tab, and the actions that open another tool, ask first in the page's dialog (continue or wait); closing the
 * tab, reloading or typing another address get the browser's warning, whose text and buttons pages cannot change. */
export function useLeaveGuard(active: boolean) {
  const [pending, setPending] = useState<PendingLeave | null>(null)
  const activeRef = useRef(active)
  // Set once the user chose to leave, or for a download link, so the browser's warning does not follow
  const leaving = useRef(false)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    function beforeUnload(event: BeforeUnloadEvent) {
      if (!activeRef.current || leaving.current) return
      event.preventDefault()
      // Still needed by some browsers to show the warning
      event.returnValue = ''
    }

    function click(event: MouseEvent) {
      if (!activeRef.current || event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement)) return
      if (link.target !== '' && link.target !== '_self') return
      if (link.protocol !== 'http:' && link.protocol !== 'https:') return
      if (link.hasAttribute('download')) {
        // A file to save: the page stays, but some browsers warn as if it were left
        leaving.current = true
        setTimeout(() => {
          leaving.current = false
        }, 1000)
        return
      }
      const here = window.location
      if (link.origin === here.origin && link.pathname === here.pathname && link.search === here.search) return
      event.preventDefault()
      setPending({ url: link.href })
    }

    window.addEventListener('beforeunload', beforeUnload)
    document.addEventListener('click', click)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
      document.removeEventListener('click', click)
    }
  }, [])

  /** Opens another page in this tab, asking first while there is work to lose. false when `prepare` fails. */
  const leaveTo = useCallback((url: string, prepare?: () => boolean): boolean => {
    if (activeRef.current) {
      setPending({ url, prepare })
      return true
    }
    if (prepare && !prepare()) return false
    leaving.current = true
    navigate(url)
    return true
  }, [])

  /** The user chose to go on. false when `prepare` fails: the page stays. */
  const confirm = useCallback((): boolean => {
    if (!pending) return true
    setPending(null)
    if (pending.prepare && !pending.prepare()) return false
    leaving.current = true
    navigate(pending.url)
    return true
  }, [pending])

  const stay = useCallback(() => setPending(null), [])

  return { asking: pending !== null, leaveTo, confirm, stay }
}
