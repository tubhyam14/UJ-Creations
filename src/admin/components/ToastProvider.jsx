import { createContext, useState, useContext } from 'react'

const ToastContext = createContext()

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}

export function ToastProvider({ children }) {
  const [toasts] = useState([])
  return (
    <ToastContext.Provider value={toasts}>
      {children}
    </ToastContext.Provider>
  )
}