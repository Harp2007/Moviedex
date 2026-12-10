import MovieCard from '../components/MovieCard'
import { ErrorState, GridSkeleton } from '../components/States'
import { useMovies } from '../lib/hooks'
import { MOVIES } from '../data/movies'

const ids = [...MOVIES].sort((a, b) => b.rating - a.rating).map((m) => m.id)

export default function TopRated() {
  const { movies, loading, error } = useMovies(ids)
  const sorted = [...movies].sort((a, b) => b.rating - a.rating)
  return (
    <div className="container-x pb-10 pt-28">
      <h1 className="font-display text-4xl font-extrabold text-white">Top rated</h1>
      <p className="mb-8 mt-2 text-zinc-400">Our collection, ranked by TMDB score.</p>
      {error ? <ErrorState text={error} /> : loading ? <GridSkeleton /> : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {sorted.map((m, i) => <MovieCard key={m.id} movie={m} rank={i + 1} />)}
        </div>
      )}
    </div>
  )
}
