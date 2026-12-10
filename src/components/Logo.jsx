import { Link } from 'react-router-dom'
export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 group" aria-label="MovieDex home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="12" fill="none" stroke="#8b5cf6" strokeWidth="3" className="transition group-hover:stroke-[#a78bfa]" />
        <circle cx="16" cy="16" r="3" fill="#e11d48" />
        <path d="M16 4v5M16 23v5M4 16h5M23 16h5" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="font-display text-xl font-extrabold tracking-tight text-white">MovieDex</span>
    </Link>
  )
}
