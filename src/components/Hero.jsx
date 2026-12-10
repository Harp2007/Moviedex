import { Link } from 'react-router-dom'
import { Info, Star } from 'lucide-react'
import { useState } from 'react'
import { PosterFallback } from './MovieCard'
import { useMovies } from '../lib/hooks'
import { FEATURED_ID } from '../data/movies'

export default function Hero() {
  const { movies, loading } = useMovies([FEATURED_ID])
  const m = movies[0]
  const [bad, setBad] = useState(false)
  return (
    <section className="relative isolate flex min-h-[78vh] items-end overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-navy via-ink to-violet-600/20" />
      {m?.backdrop && <img src={m.backdrop} alt="" className={`hero-bg absolute inset-0 -z-10 h-full w-full object-cover ${m.backdropIsPoster ? 'scale-125 blur-2xl opacity-60' : ''}`} />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/60" />
      <div className="container-x grid items-end gap-10 pb-16 pt-32 sm:pb-24 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_320px]">
        {loading || !m ? (
          <div className="max-w-xl space-y-4"><div className="skeleton h-14 w-3/4 rounded-xl" /><div className="skeleton h-20 w-full rounded-xl" /></div>
        ) : (
          <div className="hero-copy max-w-2xl">
            <span className="inline-block rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400">Featured this week</span>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-7xl">{m.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-300">
              {m.rating && <span className="flex items-center gap-1 font-bold text-white"><Star size={15} className="fill-amber-400 text-amber-400" />{m.rating} TMDB</span>}
              <span>{m.year}</span>
              <span>{m.genres.join(' / ')}</span>
            </div>
            <p className="mt-4 line-clamp-3 max-w-xl text-base text-zinc-300">{m.overview}</p>
            <div className="mt-7 flex gap-3">
              <Link to={`/movie/${m.id}`} className="btn-primary px-6 py-3"><Info size={18} /> View details</Link>
              <Link to="/explore" className="btn-ghost px-6 py-3">Browse films</Link>
            </div>
          </div>
        )}
        {m && (
          <Link to={`/movie/${m.id}`} aria-label={`${m.title} poster`} className="hero-copy hidden justify-self-end md:block">
            <div className="aspect-[2/3] w-[280px] overflow-hidden rounded-2xl bg-coal shadow-2xl ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:shadow-glow lg:w-[320px]">
              {m.poster && !bad ? <img src={m.poster} alt={`${m.title} poster`} onError={() => setBad(true)} className="h-full w-full object-cover" /> : <PosterFallback title={m.title} />}
            </div>
          </Link>
        )}
      </div>
    </section>
  )
}
