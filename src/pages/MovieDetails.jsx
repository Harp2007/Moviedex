import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Clock, Calendar, MessageSquarePlus, Star, Film } from 'lucide-react'
import { getMovie } from '../lib/tmdb'
import { supabase } from '../lib/supabase'
import { fmtDate } from '../lib/hooks'
import ReviewSection from '../components/ReviewSection'
import { RatingBadge } from '../components/StarRating'
import { ErrorState } from '../components/States'
import { PosterFallback } from '../components/MovieCard'
import Avatar from '../components/Avatar'

export default function MovieDetails() {
  const { id } = useParams()
  const [movie, setMovie] = useState(null)
  const [error, setError] = useState(null)
  const [reviews, setReviews] = useState([])
  const [rLoading, setRLoading] = useState(true)
  const [rError, setRError] = useState(null)
  const [posterBad, setPosterBad] = useState(false)
  const reviewRef = useRef(null)

  useEffect(() => {
    let alive = true
    setMovie(null); setError(null); setPosterBad(false)
    getMovie(id).then((m) => alive && setMovie(m)).catch((e) => alive && setError(e.message))
    return () => { alive = false }
  }, [id])

  const loadReviews = useCallback(async () => {
    setRError(null)
    const { data, error: err } = await supabase
      .from('reviews').select('*, profiles(username, avatar_url)').eq('movie_id', Number(id))
    if (err) setRError(err.message); else setReviews(data || [])
    setRLoading(false)
  }, [id])
  useEffect(() => { setRLoading(true); loadReviews() }, [loadReviews])

  if (error) return <div className="container-x pt-32"><ErrorState title="Movie not found" text="We couldn’t load this film. It may not exist." /></div>
  if (!movie) return (
    <div className="container-x pt-32"><div className="grid gap-8 md:grid-cols-[300px_1fr]"><div className="skeleton aspect-[2/3] rounded-2xl" /><div className="space-y-4"><div className="skeleton h-12 w-2/3 rounded-xl" /><div className="skeleton h-6 w-1/3 rounded" /><div className="skeleton h-32 rounded-xl" /></div></div></div>
  )

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null

  return (
    <>
      <div className="relative isolate">
        <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-br from-navy to-violet-600/20">
          {movie.backdrop && <img src={movie.backdrop} alt="" className={`h-full w-full object-cover ${movie.backdropIsPoster ? 'scale-125 blur-2xl opacity-50' : 'opacity-60'}`} />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
        </div>
        <div className="container-x grid gap-8 pb-10 pt-32 md:grid-cols-[300px_1fr] md:pt-44">
          <div className="mx-auto w-56 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10 md:w-full">
            <div className="aspect-[2/3] bg-coal">
              {movie.poster && !posterBad ? <img src={movie.poster} alt={`${movie.title} poster`} onError={() => setPosterBad(true)} className="h-full w-full object-cover" /> : <PosterFallback title={movie.title} />}
            </div>
          </div>
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">{movie.title}</h1>
            {movie.tagline && <p className="mt-2 italic text-zinc-400">{movie.tagline}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-300">
              {movie.releaseDate ? <span className="flex items-center gap-1.5"><Calendar size={15} />{fmtDate(movie.releaseDate)}</span> : <span>{movie.year}</span>}
              {movie.runtime ? <span className="flex items-center gap-1.5"><Clock size={15} />{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span> : null}
              {movie.rating ? <span className="flex items-center gap-1.5 font-semibold text-white"><Star size={15} className="fill-amber-400 text-amber-400" />{movie.rating} TMDB</span> : null}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {movie.genres.map((g) => <span key={g} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">{g}</span>)}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <RatingBadge value={avg} count={reviews.length} />
              <button onClick={() => reviewRef.current?.startWriting()} className="btn-primary px-6 py-3"><MessageSquarePlus size={18} /> Write a review</button>
            </div>
            <h2 className="mt-8 font-display text-lg font-bold text-white">Overview</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-zinc-300">{movie.overview || 'No overview available yet.'}</p>
            {movie.director && <p className="mt-5 text-sm"><span className="text-zinc-500">Directed by </span><span className="font-semibold text-white">{movie.director}</span></p>}
          </div>
        </div>
      </div>

      {movie.cast?.length > 0 && (
        <section className="container-x py-6">
          <h2 className="mb-4 font-display text-2xl font-extrabold text-white">Cast</h2>
          <div className="scrollbar-none flex gap-4 overflow-x-auto pb-2">
            {movie.cast.map((c) => (
              <div key={c.name + c.character} className="w-28 shrink-0 text-center">
                <div className="mx-auto"><Avatar src={c.photo} name={c.name} size={96} /></div>
                <p className="mt-2 truncate text-sm font-semibold text-white">{c.name}</p>
                <p className="truncate text-xs text-zinc-500">{c.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="container-x py-6">
        <h2 className="mb-4 font-display text-2xl font-extrabold text-white">Trailer</h2>
        {movie.trailer ? (
          <div className="aspect-video max-w-4xl overflow-hidden rounded-2xl ring-1 ring-white/10">
            <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${movie.trailer}`} title={`${movie.title} trailer`} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
          </div>
        ) : (
          <div className="panel flex max-w-4xl items-center gap-3 p-6 text-sm text-zinc-400"><Film size={20} className="text-violet-400" />No trailer available for this film.</div>
        )}
      </section>

      <ReviewSection ref={reviewRef} movie={movie} reviews={reviews} loading={rLoading} error={rError} onChange={loadReviews} />
    </>
  )
}
