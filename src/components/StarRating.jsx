import { Star } from 'lucide-react'
export function RatingBadge({ value, count, label = 'Community' }) {
  return (
    <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5">
      <Star className="fill-violet-400 text-violet-400" size={22} />
      <div>
        <p className="font-display text-xl font-extrabold leading-none text-white">{value ? value.toFixed(1) : '–'}<span className="text-sm font-medium text-zinc-500"> / 10</span></p>
        <p className="mt-1 text-xs text-zinc-400">{label}{count != null ? ` • ${count} review${count === 1 ? '' : 's'}` : ''}</p>
      </div>
    </div>
  )
}
export function RatingPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Rating from 1 to 10" className="flex flex-wrap gap-1.5">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(n)}
          className={`h-10 w-10 rounded-xl text-sm font-bold transition ${value === n ? 'bg-violet-600 text-white shadow-glow' : n <= value ? 'bg-violet-600/30 text-violet-400' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
          {n}
        </button>
      ))}
    </div>
  )
}
