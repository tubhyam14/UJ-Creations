import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

/**
 * Accessible admin dialog: portals to <body>, locks scrolling, traps focus,
 * closes on Escape (unless a save is in progress) and on backdrop click.
 */
export default function AdminModal({
  title,
  subtitle,
  description,
  children,
  footer,
  size = 'md',
  busy = false,
  onClose,
}) {
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)
  const busyRef = useRef(busy)
  const titleId = useId()
  const descriptionId = useId()

  // Keep the latest props available to the keydown handler without
  // re-binding the listener on every render.
  useEffect(() => {
    closeRef.current = onClose
    busyRef.current = busy
  })

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const panel = panelRef.current
    const initial =
      panel?.querySelector('[data-autofocus]') ||
      panel?.querySelector('input:not([type="hidden"]), select, textarea, button:not([disabled])') ||
      panel
    if (initial instanceof HTMLElement) initial.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !busyRef.current) {
        event.preventDefault()
        closeRef.current?.()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [])

  return createPortal(
    <div
      className="admin-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busyRef.current) closeRef.current?.()
      }}
    >
      <div
        className={`admin-modal admin-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="admin-modal__head">
          <div>
            {subtitle && <span className="admin-modal__eyebrow">{subtitle}</span>}
            <h2 id={titleId}>{title}</h2>
            {description && (
              <p id={descriptionId} className="admin-modal__desc">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onClose}
            disabled={busy}
            aria-label="Close dialog"
          >
            <X aria-hidden="true" />
          </button>
        </header>

        <div className="admin-modal__body">{children}</div>

        {footer && <footer className="admin-modal__footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}
