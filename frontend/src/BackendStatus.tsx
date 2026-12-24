import { useEffect, useState } from 'react'
import { checkBackendHealth } from './services/api'

export default function BackendStatus() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    checkBackendHealth()
      .then(() => setStatus('connected'))
      .catch(() => setStatus('disconnected'))
  }, [])

  const styles = {
    connected: 'bg-green-500',
    checking: 'bg-yellow-500',
    disconnected: 'bg-red-500',
  }

  return (
    <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <span className={`h-2 w-2 rounded-full ${styles[status as keyof typeof styles]}`} />
      Backend: {status}
    </div>
  )
}