import { useEffect, useState } from 'react'
import { getMovies } from './tmdb'

export function useMovies(ids) {
  const [state, setState] = useState({ movies: [], loading: true, error: null })
  const key = ids.join(',')
  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, loading: true, error: null }))
    getMovies(ids)
      .then((movies) => alive && setState({ movies, loading: false, error: null }))
      .catch((e) => alive && setState({ movies: [], loading: false, error: e.message }))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return state
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : ''
