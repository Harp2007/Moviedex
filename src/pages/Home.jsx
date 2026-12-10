import { useMemo } from 'react'
import Hero from '../components/Hero'
import MovieRow from '../components/MovieRow'
import MovieCard from '../components/MovieCard'
import { GridSkeleton, ErrorState } from '../components/States'
import { useMovies } from '../lib/hooks'
import { MOVIES } from '../data/movies'

const all = MOVIES.map((m) => m.id)
const trending = [872585, 438631, 579974, 614934, 496243, 299534, 475557, 157336, 324857, 76341].filter((id) => all.includes(id))
const popular = [155, 27205, 603, 597, 862, 13, 313369, 350312, 354912, 129]
const topRated = [...MOVIES].sort((a, b) => b.rating - a.rating).slice(0, 10).map((m) => m.id)
const recent = [...MOVIES].sort((a, b) => b.year - a.year).slice(0, 10).map((m) => m.id)

export default function Home() {
  const { movies, loading, error } = useMovies(all)
  const by = useMemo(() => Object.fromEntries(movies.map((m) => [m.id, m])), [movies])
  const pick = (ids) => ids.map((id) => by[id]).filter(Boolean)
  return (
    <>
      <Hero />
      <MovieRow title="Trending now" subtitle="What everyone is talking about" movies={pick(trending)} loading={loading} error={error} />
      <MovieRow title="Popular movies" subtitle="Crowd favourites across genres" movies={pick(popular)} loading={loading} error={error} />
      <MovieRow title="Top rated" subtitle="The highest scores in our collection" movies={pick(topRated)} loading={loading} error={error} ranked />
      <MovieRow title="Recently released" subtitle="Newest films first" movies={pick(recent)} loading={loading} error={error} />
      <section className="container-x py-10">
        <h2 className="font-display text-2xl font-extrabold text-white">The MovieDex 25</h2>
        <p className="mb-6 text-sm text-zinc-400">Hollywood, Indian cinema, animation and everything between.</p>
        {error ? <ErrorState text={error} /> : loading ? <GridSkeleton n={10} /> : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </section>
    </>
  )
}
