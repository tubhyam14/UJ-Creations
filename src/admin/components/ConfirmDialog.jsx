import { AlertTriangle, Loader2 } from 'lucide-react'
import AdminModal from './AdminModal'

/** Confirmation for destructive actions. */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  busyLabel = 'Working…',
  onConfirm,
  onCancel,
}) {
  return (
    <AdminModal
      title={title}
      size="sm"
      busy={busy}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? (
              <>
                <Loader2 className="admin-spin" aria-hidden="true" />
                {busyLabel}
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </>
      }
    >
      <div className="admin-confirm">
        <span className="admin-confirm__icon" aria-hidden="true">
          <AlertTriangle />
        </span>
        <p>{message}</p>
      </div>
    </AdminModal>
  )
}
