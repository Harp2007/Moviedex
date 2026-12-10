import { useEffect, useState } from 'react'
import { checkTmdb } from '../lib/tmdb'

const MESSAGES = {
  missing: 'No TMDB key found, so posters can’t load. Add VITE_TMDB_API_KEY to your .env file, then stop and restart `npm run dev`.',
  invalid: 'TMDB rejected your key. Copy the “API Key” (or the “API Read Access Token”) from themoviedb.org/settings/api into .env, then restart `npm run dev`.',
  unreachable: 'Can’t reach TMDB from this network. Some ISPs (for example Jio in India) block it. Try another network, a VPN, or switching DNS to 1.1.1.1 or 8.8.8.8.',
}

export default function TmdbBanner() {
  const [status, setStatus] = useState('ok')
  useEffect(() => { checkTmdb().then(setStatus) }, [])
  if (status === 'ok') return null
  return <div role="status" className="mt-16 bg-amber-500/15 px-4 py-2 text-center text-sm text-amber-300">{MESSAGES[status]}</div>
}
