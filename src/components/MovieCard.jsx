import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, Film } from 'lucide-react'

export function PosterFallback({ title }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-navy via-coal to-violet-600/20 p-4 text-center">
      <Film className="text-violet-400" size={34} />
      <span className="font-display text-sm font-bold text-zinc-300">{title}</span>
    </div>
  )
}

export default function MovieCard({ movie, rank }) {
  const [failed, setFailed] = useState(false)
  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group block w-full rounded-2xl focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-coal ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-glow">
        {movie.poster && !failed ? (
          <img
            src={movie.poster} alt={`${movie.title} poster`} loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <PosterFallback title={movie.title} />
        )}
        {rank && (
          <span className="absolute left-0 top-0 rounded-br-2xl bg-ink/80 px-3 py-1 font-display text-lg font-extrabold text-white backdrop-blur">
            {rank}
          </span>
        )}
        {movie.rating ? (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-ink/75 px-2 py-1 text-xs font-bold text-white backdrop-blur">
            <Star size={12} className="fill-amber-400 text-amber-400" /> {Number(movie.rating).toFixed(1)}
          </span>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-ink via-ink/90 to-transparent p-3 pt-10 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          <p className="line-clamp-2 text-xs text-zinc-300">{movie.overview}</p>
          <span className="mt-2 inline-block rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">View details</span>
        </div>
      </div>
      <h3 className="mt-3 truncate font-display font-bold text-white">{movie.title}</h3>
      <p className="truncate text-xs text-zinc-400">
        {movie.year}{movie.genres?.length ? ` • ${movie.genres.slice(0, 2).join(', ')}` : ''}
      </p>
    </Link>
  )
}
