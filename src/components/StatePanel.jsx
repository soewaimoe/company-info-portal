import { Inbox, LoaderCircle } from 'lucide-react'

export default function StatePanel({ loading = false, title = 'Nothing to show yet', message = 'Try adjusting your search or filters.' }) {
  if (loading) {
    return <div className="state-panel" role="status"><LoaderCircle className="spin" size={24} /><span>Loading information…</span></div>
  }
  return (
    <div className="state-panel">
      <span className="state-icon"><Inbox size={21} /></span>
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  )
}
