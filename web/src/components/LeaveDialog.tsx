import { useEffect, useRef } from 'react'
import { useI18n } from '../i18n/useI18n.ts'
import { closeDialog } from '../utils/dialog.ts'
import './LeaveDialog.css'

interface LeaveDialogProps {
  open: boolean
  onStay: () => void
  onLeave: () => void
}

/** Asks before leaving the page while the code has not been downloaded: wait, or go on. */
export function LeaveDialog({ open, onStay, onLeave }: LeaveDialogProps) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const stayButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element || typeof element.showModal !== 'function') return
    if (open && !element.open) {
      element.showModal()
      // showModal() focuses the first button (×); Wait is the safe choice, as with autofocus
      stayButton.current?.focus()
    } else if (!open) closeDialog(element)
  }, [open])

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="leave-dialog-title"
      aria-describedby="leave-dialog-text"
      onCancel={(event) => {
        // Escape: closed with the fade, through the state
        event.preventDefault()
        onStay()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onStay()
      }}
    >
      <div className="dialog__body">
        <div className="dialog__header">
          <h2 id="leave-dialog-title" className="dialog__title">
            {t.leaveTitle}
          </h2>
          <button type="button" className="dialog__close" aria-label={t.leaveClose} onClick={onStay}>
            ×
          </button>
        </div>
        <p id="leave-dialog-text" className="dialog__text">
          {t.leaveText}
        </p>
        <div className="dialog__actions">
          <button type="button" className="button" ref={stayButton} onClick={onStay}>
            {t.leaveStay}
          </button>
          <button type="button" className="button button--primary" onClick={onLeave}>
            {t.leaveGo}
          </button>
        </div>
      </div>
    </dialog>
  )
}
