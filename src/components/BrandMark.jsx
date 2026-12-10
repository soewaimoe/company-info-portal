import { Compass } from 'lucide-react'

export default function BrandMark({ compact = false }) {
  return (
    <div className={`brand-mark${compact ? ' brand-mark-compact' : ''}`}>
      <span className="brand-symbol"><Compass size={21} strokeWidth={2.2} /></span>
      {!compact && <span className="brand-name">northstar<span>.</span></span>}
    </div>
  )
}
