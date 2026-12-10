import { AlertTriangle, Film } from 'lucide-react'

export function EmptyState({ icon: Icon = Film, title, text, action }) {
  return (
    <div className="panel flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 rounded-2xl bg-violet-500/10 p-4 text-violet-400"><Icon size={28} /></div>
      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-zinc-400">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', text, onRetry }) {
  return (
    <div className="panel flex flex-col items-center border-crimson-500/20 px-6 py-14 text-center">
      <div className="mb-4 rounded-2xl bg-crimson-500/10 p-4 text-crimson-400"><AlertTriangle size={28} /></div>
      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-zinc-400">{text}</p>}
      {onRetry && <button onClick={onRetry} className="btn-ghost mt-5">Try again</button>}
    </div>
  )
}

export const CardSkeleton = () => (
  <div>
    <div className="skeleton aspect-[2/3] w-full rounded-2xl" />
    <div className="skeleton mt-3 h-4 w-3/4 rounded" />
    <div className="skeleton mt-2 h-3 w-1/2 rounded" />
  </div>
)

export const GridSkeleton = ({ n = 10 }) => (
  <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
    {Array.from({ length: n }).map((_, i) => <CardSkeleton key={i} />)}
  </div>
)
