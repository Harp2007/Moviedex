import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, Mail, CalendarDays, MessageSquare, Pencil } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { fmtDate } from '../lib/hooks'
import Avatar from '../components/Avatar'
import { EmptyState, ErrorState } from '../components/States'

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [edit, setEdit] = useState(false)
  const [username, setUsername] = useState('')
  const [avatar, setAvatar] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data, error: err } = await supabase.from('reviews').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    if (err) setError(err.message); else { setReviews(data); setError(null) }
    setLoading(false)
  }
  useEffect(() => { load() }, [user.id])
  useEffect(() => { setUsername(profile?.username || ''); setAvatar(profile?.avatar_url || '') }, [profile])

  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '–'

  const save = async (e) => {
    e.preventDefault()
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return setMsg({ type: 'error', text: 'Username must be 3 to 20 letters, numbers or underscores.' })
    if (avatar && !/^https?:\/\//i.test(avatar)) return setMsg({ type: 'error', text: 'Profile picture must be an image URL starting with http(s).' })
    setBusy(true)
    const { error: err } = await supabase.from('profiles').update({ username, avatar_url: avatar || null }).eq('id', user.id)
    setBusy(false)
    if (err) return setMsg({ type: 'error', text: err.code === '23505' ? 'That username is taken.' : err.message })
    await refreshProfile()
    setMsg({ type: 'ok', text: 'Profile updated.' })
    setEdit(false)
  }

  return (
    <div className="container-x pb-10 pt-28">
      <div className="panel flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <Avatar src={profile?.avatar_url} name={profile?.username || user.email} size={96} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-extrabold text-white">{profile?.username || 'Member'}</h1>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-400">
            <span className="flex items-center gap-1.5"><Mail size={14} />{user.email}</span>
            <span className="flex items-center gap-1.5"><CalendarDays size={14} />Joined {fmtDate(profile?.created_at || user.created_at)}</span>
          </div>
        </div>
        <button onClick={() => { setEdit((v) => !v); setMsg({ type: '', text: '' }) }} className="btn-ghost"><Pencil size={16} /> Edit profile</button>
      </div>

      {msg.text && !edit && <p role="status" className="mt-3 text-sm text-emerald-400">{msg.text}</p>}
      {edit && (
        <form onSubmit={save} className="panel mt-4 grid gap-4 p-6 sm:grid-cols-2">
          <div><label htmlFor="un" className="mb-1.5 block text-sm text-zinc-300">Username</label><input id="un" className="input" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
          <div><label htmlFor="av" className="mb-1.5 block text-sm text-zinc-300">Profile picture URL</label><input id="av" className="input" value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://…/me.jpg" /></div>
          {msg.type === 'error' && <p role="alert" className="text-sm text-crimson-400 sm:col-span-2">{msg.text}</p>}
          <div className="flex gap-3 sm:col-span-2"><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button><button type="button" className="btn-ghost" onClick={() => setEdit(false)}>Cancel</button></div>
        </form>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:max-w-md">
        <div className="panel p-5"><MessageSquare size={18} className="text-violet-400" /><p className="mt-2 font-display text-3xl font-extrabold text-white">{reviews.length}</p><p className="text-xs text-zinc-400">Total reviews</p></div>
        <div className="panel p-5"><Star size={18} className="text-violet-400" /><p className="mt-2 font-display text-3xl font-extrabold text-white">{avg}</p><p className="text-xs text-zinc-400">Average rating given</p></div>
      </div>

      <h2 className="mb-4 mt-10 font-display text-2xl font-extrabold text-white">Your review history</h2>
      {error ? <ErrorState text={error} onRetry={load} /> : loading ? <div className="skeleton h-24 rounded-2xl" /> : reviews.length === 0 ? (
        <EmptyState icon={Star} title="You haven’t reviewed anything yet" text="Pick a film and tell people what you thought." action={<Link to="/explore" className="btn-primary">Find a film</Link>} />
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="panel flex items-start gap-4 p-5">
              <div className="min-w-0 flex-1">
                <Link to={`/movie/${r.movie_id}`} className="font-display text-lg font-bold text-white hover:text-violet-400">{r.movie_title || `Movie #${r.movie_id}`}</Link>
                <p className="text-xs text-zinc-500">{fmtDate(r.created_at)}</p>
                <p className="mt-2 line-clamp-3 text-sm text-zinc-300">{r.body}</p>
              </div>
              <span className="flex items-center gap-1 rounded-xl bg-violet-500/15 px-2.5 py-1 font-display font-extrabold text-violet-400"><Star size={14} className="fill-violet-400" />{r.rating}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
