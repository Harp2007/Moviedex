import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import MovieCard from '../components/MovieCard'
import { EmptyState, ErrorState, GridSkeleton } from '../components/States'
import { useMovies } from '../lib/hooks'
import { searchMovies } from '../lib/tmdb'
import { MOVIES, GENRES } from '../data/movies'

const ids = MOVIES.map((m) => m.id)

export default function Explore() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [genre, setGenre] = useState('All')
  const lib = useMovies(ids)
  const [res, setRes] = useState({ movies: [], loading: false, error: null })

  useEffect(() => {
    if (!q) return
    let alive = true
    setRes({ movies: [], loading: true, error: null })
    searchMovies(q)
      .then((movies) => alive && setRes({ movies, loading: false, error: null }))
      .catch((e) => alive && setRes({ movies: [], loading: false, error: e.message }))
    return () => { alive = false }
  }, [q])

  const list = useMemo(() => (genre === 'All' ? lib.movies : lib.movies.filter((m) => m.genres.some((g) => g.includes(genre)))), [lib.movies, genre])
  const state = q ? res : lib
  const movies = q ? res.movies : list

  return (
    <div className="container-x pb-10 pt-28">
      <h1 className="font-display text-4xl font-extrabold text-white">{q ? `Results for “${q}”` : 'Explore'}</h1>
      {!q && (
        <div className="scrollbar-none -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Filter by genre">
          {GENRES.map((g) => (
            <button key={g} onClick={() => setGenre(g)} aria-pressed={genre === g}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${genre === g ? 'bg-violet-600 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>{g}</button>
          ))}
        </div>
      )}
      <div className="mt-8">
        {state.error ? <ErrorState text={state.error} /> : state.loading ? <GridSkeleton /> : movies.length === 0 ? (
          <EmptyState icon={SearchX} title="No films found" text="Try a different title or clear the genre filter." />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </div>
    </div>
  )
}
