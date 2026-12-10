import { MOVIES, WIKI } from '../data/movies'

const KEY = import.meta.env.VITE_TMDB_API_KEY
const BASE = 'https://api.themoviedb.org/3'
export const hasTmdb = Boolean(KEY)
export const img = (path, size = 'w500') => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null)

const seedById = Object.fromEntries(MOVIES.map((m) => [m.id, m]))
const cache = new Map()

// Accepts either the v3 API key (32 chars) or the v4 "Read Access Token" (starts with eyJ).
const isToken = Boolean(KEY && KEY.trim().startsWith('eyJ'))

async function api(path, params = {}) {
  const u = new URL(BASE + path)
  const headers = {}
  if (isToken) headers.Authorization = `Bearer ${KEY.trim()}`
  else u.searchParams.set('api_key', (KEY || '').trim())
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v))
  const r = await fetch(u, { headers })
  if (!r.ok) throw new Error(`TMDB ${r.status}`)
  return r.json()
}

function fromSeed(s) {
  return { ...s, poster: null, backdrop: null, cast: [], runtime: null, director: null, trailer: null }
}

function normalize(d) {
  const s = seedById[d.id] || {}
  return {
    id: d.id,
    title: d.title || s.title,
    year: (d.release_date || '').slice(0, 4) || s.year,
    releaseDate: d.release_date,
    genres: d.genres?.map((g) => g.name) || s.genres || [],
    rating: d.vote_average ? +d.vote_average.toFixed(1) : s.rating,
    overview: d.overview || s.overview,
    tagline: d.tagline,
    poster: img(d.poster_path),
    backdrop: img(d.backdrop_path, 'w1280'),
    runtime: d.runtime,
    director: d.credits?.crew?.find((c) => c.job === 'Director')?.name,
    cast: (d.credits?.cast || []).slice(0, 10).map((c) => ({ name: c.name, character: c.character, photo: img(c.profile_path, 'w185') })),
    trailer: d.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer')?.key,
  }
}

async function wikiPoster(id) {
  const title = WIKI[id]
  if (!title) return {}
  try {
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`)
    if (!r.ok) return {}
    const d = await r.json()
    const src = d.thumbnail?.source || d.originalimage?.source
    if (!src) return {}
    const sized = (w) => src.replace(/\/(\d+)px-/, `/${w}px-`)
    return { poster: sized(500), backdrop: sized(960), backdropIsPoster: true }
  } catch { return {} }
}

export async function getMovie(id) {
  id = Number(id)
  if (cache.has(id)) return cache.get(id)
  let movie = null
  if (KEY) {
    try { movie = normalize(await api(`/movie/${id}`, { append_to_response: 'credits,videos' })) } catch { movie = null }
  }
  if (!movie) {
    if (!seedById[id]) throw new Error('Movie not found')
    movie = fromSeed(seedById[id])
  }
  // No TMDB poster (no key, blocked, or missing)? Use Wikipedia's film poster instead.
  if (!movie.poster && seedById[id]) Object.assign(movie, await wikiPoster(id))
  cache.set(id, movie)
  return movie
}

export async function getMovies(ids) {
  const all = await Promise.all(ids.map((id) => getMovie(id).catch(() => null)))
  return all.filter(Boolean)
}

export async function searchMovies(q) {
  if (KEY) {
    const d = await api('/search/movie', { query: q, include_adult: false })
    return d.results.slice(0, 24).map((r) => ({
      id: r.id, title: r.title, year: (r.release_date || '').slice(0, 4),
      rating: r.vote_average ? +r.vote_average.toFixed(1) : null,
      poster: img(r.poster_path), genres: [], overview: r.overview,
    }))
  }
  const t = q.toLowerCase()
  return MOVIES.filter((m) => m.title.toLowerCase().includes(t)).map(fromSeed)
}

// Used by the status banner: 'missing' | 'ok' | 'invalid' | 'unreachable'
export async function checkTmdb() {
  if (!KEY) return 'ok' // no key is fine: posters come from Wikipedia
  try {
    await api('/configuration')
    return 'ok'
  } catch (e) {
    return /TMDB 401/.test(e.message) ? 'invalid' : 'unreachable'
  }
}
