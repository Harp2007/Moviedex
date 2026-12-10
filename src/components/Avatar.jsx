import { useState } from 'react'
export default function Avatar({ src, name = '?', size = 36 }) {
  const [bad, setBad] = useState(false)
  const initial = (name || '?').trim().charAt(0).toUpperCase()
  const style = { width: size, height: size, fontSize: size * 0.42 }
  if (src && !bad) {
    return <img src={src} alt={name} style={style} onError={() => setBad(true)} className="rounded-full object-cover ring-1 ring-white/10" />
  }
  return (
    <span style={style} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-crimson-500 font-display font-bold text-white">
      {initial}
    </span>
  )
}
