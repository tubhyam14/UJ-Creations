import { useContext } from 'react'

import { ToastContext } from './ToastProvider'

/**
 * Hook to access the toast notification state from anywhere in the app.
 *
 * Returns the notify and dismiss functions plus any other toast-related
 * utilities provided by the ToastProvider.
 */
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
