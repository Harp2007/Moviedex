import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MovieCard from './MovieCard'
import { CardSkeleton, ErrorState } from './States'

export default function MovieRow({ title, subtitle, movies, loading, error, ranked }) {
  const ref = useRef(null)
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: 'smooth' })
  return (
    <section className="container-x py-8">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">{title}</h2>
          {subtitle && <p className="text-sm text-zinc-400">{subtitle}</p>}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label={`Scroll ${title} left`} className="btn-ghost !p-2"><ChevronLeft size={18} /></button>
          <button onClick={() => scroll(1)} aria-label={`Scroll ${title} right`} className="btn-ghost !p-2"><ChevronRight size={18} /></button>
        </div>
      </div>
      {error ? <ErrorState text={error} /> : (
        <div ref={ref} className="scrollbar-none -mx-4 flex gap-5 overflow-x-auto px-4 pb-4 pt-2 sm:-mx-6 sm:px-6">
          {loading
            ? Array.from({ length: 7 }).map((_, i) => <div key={i} className="w-40 shrink-0 sm:w-44"><CardSkeleton /></div>)
            : movies.map((m, i) => (
                <div key={m.id} className="w-40 shrink-0 sm:w-44"><MovieCard movie={m} rank={ranked ? i + 1 : undefined} /></div>
              ))}
        </div>
      )}
    </section>
  )
}
