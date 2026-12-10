import { useCallback, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Users, Film, MessageSquare, Search, Trash2, Ban, CheckCircle2, ShieldCheck, Mail, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { fmtDate } from '../lib/hooks'
import { MOVIES } from '../data/movies'
import Avatar from '../components/Avatar'
import { EmptyState, ErrorState } from '../components/States'
import { AuthShell, Field, PasswordField } from './Auth'

export function AdminLogin() {
  const { signIn, signOut, user, profile, isAdmin } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  if (user && isAdmin) return <Navigate to="/admin" replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { data, error } = await signIn(f.email, f.password)
    if (error) { setBusy(false); return setMsg('Email or password is incorrect.') }
    // Role comes from the database, never from the client.
    const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    setBusy(false)
    if (p?.role !== 'admin') { await signOut(); return setMsg('This account does not have admin access.') }
    nav('/admin', { replace: true })
  }
  return (
    <AuthShell title="Admin sign in" subtitle="Restricted to MovieDex administrators.">
      <form onSubmit={submit} className="space-y-4">
        <Field id="ae" label="Email" icon={Mail} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <PasswordField id="ap" label="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        {msg && <p role="alert" className="rounded-xl bg-crimson-500/10 p-3 text-sm text-crimson-400">{msg}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
      </form>
    </AuthShell>
  )
}

const TABS = [['overview', 'Overview'], ['users', 'Users'], ['reviews', 'Reviews'], ['movies', 'Movies']]

export default function Admin() {
  const [tab, setTab] = useState('overview')
  return (
    <div className="container-x pb-10 pt-28">
      <div className="mb-6 flex items-center gap-3"><ShieldCheck className="text-violet-400" /><h1 className="font-display text-3xl font-extrabold text-white">Admin dashboard</h1></div>
      <div className="mb-8 flex gap-2 overflow-x-auto" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === k ? 'bg-violet-600 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>{l}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'users' && <UsersTab />}
      {tab === 'reviews' && <ReviewsTab />}
      {tab === 'movies' && <MoviesTab />}
    </div>
  )
}

function Stat({ icon: Icon, label, value }) {
  return <div className="panel p-5"><Icon size={18} className="text-violet-400" /><p className="mt-2 font-display text-3xl font-extrabold text-white">{value ?? '…'}</p><p className="text-xs text-zinc-400">{label}</p></div>
}

function Overview() {
  const [s, setS] = useState({})
  const [recent, setRecent] = useState({ users: [], reviews: [] })
  const [error, setError] = useState(null)
  useEffect(() => {
    (async () => {
      const [u, r, ru, rr] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('reviews').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('id, username, avatar_url, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('reviews').select('id, movie_title, rating, created_at, profiles(username)').order('created_at', { ascending: false }).limit(6),
      ])
      const err = u.error || r.error || ru.error || rr.error
      if (err) return setError(err.message)
      setS({ users: u.count, reviews: r.count })
      setRecent({ users: ru.data, reviews: rr.data })
    })()
  }, [])
  if (error) return <ErrorState text={error} />
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Users} label="Registered users" value={s.users} />
        <Stat icon={Film} label="Movies in catalogue" value={MOVIES.length} />
        <Stat icon={MessageSquare} label="Reviews" value={s.reviews} />
      </div>
      <h2 className="mb-3 mt-10 font-display text-xl font-bold text-white">Recent activity</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel divide-y divide-white/5">
          <p className="px-5 py-3 text-sm font-semibold text-zinc-300">New members</p>
          {recent.users.map((u) => <div key={u.id} className="flex items-center gap-3 px-5 py-3"><Avatar src={u.avatar_url} name={u.username} size={32} /><span className="flex-1 text-sm text-white">{u.username}</span><span className="text-xs text-zinc-500">{fmtDate(u.created_at)}</span></div>)}
        </div>
        <div className="panel divide-y divide-white/5">
          <p className="px-5 py-3 text-sm font-semibold text-zinc-300">Latest reviews</p>
          {recent.reviews.map((r) => <div key={r.id} className="flex items-center gap-3 px-5 py-3 text-sm"><span className="flex-1 truncate text-white">{r.profiles?.username} on {r.movie_title}</span><span className="text-violet-400">{r.rating}/10</span><span className="text-xs text-zinc-500">{fmtDate(r.created_at)}</span></div>)}
        </div>
      </div>
    </>
  )
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative mb-4 max-w-sm">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
      <input className="input pl-9" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  )
}

function UsersTab() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)
  const [selReviews, setSelReviews] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const { data, error: err } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (err) setError(err.message); else { setUsers(data); setError(null) }
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const open = async (u) => {
    setSel(u)
    const { data } = await supabase.from('reviews').select('*').eq('user_id', u.id).order('created_at', { ascending: false })
    setSelReviews(data || [])
  }
  const toggleSuspend = async (u) => {
    const { error: err } = await supabase.from('profiles').update({ suspended: !u.suspended }).eq('id', u.id)
    if (err) return alert(err.message)
    setSel((s) => (s && s.id === u.id ? { ...s, suspended: !u.suspended } : s)); load()
  }
  const del = async (u) => {
    if (!window.confirm(`Permanently delete ${u.username} and all their reviews?`)) return
    const { error: err } = await supabase.rpc('admin_delete_user', { target: u.id })
    if (err) return alert(err.message)
    setSel(null); load()
  }

  const list = users.filter((u) => u.username?.toLowerCase().includes(q.toLowerCase()) || u.email?.toLowerCase().includes(q.toLowerCase()))
  if (error) return <ErrorState text={error} onRetry={load} />
  if (loading) return <div className="skeleton h-40 rounded-2xl" />

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <SearchBox value={q} onChange={setQ} placeholder="Search by username or email" />
        {list.length === 0 ? <EmptyState icon={Users} title="No users match" text="Try a different search." /> : (
          <div className="panel overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-zinc-500"><tr><th className="p-3">User</th><th className="p-3">Role</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-white/5">
                {list.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[.03]">
                    <td className="p-3"><button onClick={() => open(u)} className="flex items-center gap-2 text-left"><Avatar src={u.avatar_url} name={u.username} size={28} /><span><span className="block font-medium text-white">{u.username}</span><span className="block text-xs text-zinc-500">{u.email}</span></span></button></td>
                    <td className="p-3 text-zinc-300">{u.role}</td>
                    <td className="p-3 text-zinc-400">{fmtDate(u.created_at)}</td>
                    <td className="p-3">{u.suspended ? <span className="text-crimson-400">Suspended</span> : <span className="text-emerald-400">Active</span>}</td>
                    <td className="p-3 text-right">
                      {u.id !== me.id && u.role !== 'admin' && (
                        <div className="flex justify-end gap-1">
                          <button onClick={() => toggleSuspend(u)} title={u.suspended ? 'Reinstate' : 'Suspend'} aria-label={u.suspended ? 'Reinstate user' : 'Suspend user'} className="btn-ghost !p-2">{u.suspended ? <CheckCircle2 size={15} /> : <Ban size={15} />}</button>
                          <button onClick={() => del(u)} aria-label="Delete user" className="btn-danger !p-2"><Trash2 size={15} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <aside className="panel h-fit p-5">
        {!sel ? <p className="text-sm text-zinc-500">Select a user to see their details.</p> : (
          <div>
            <div className="flex items-center gap-3"><Avatar src={sel.avatar_url} name={sel.username} size={48} /><div className="min-w-0"><p className="truncate font-display font-bold text-white">{sel.username}</p><p className="truncate text-xs text-zinc-500">{sel.email}</p></div></div>
            <dl className="mt-4 space-y-1 text-sm text-zinc-400"><div className="flex justify-between"><dt>Joined</dt><dd>{fmtDate(sel.created_at)}</dd></div><div className="flex justify-between"><dt>Role</dt><dd>{sel.role}</dd></div><div className="flex justify-between"><dt>Reviews</dt><dd>{selReviews.length}</dd></div></dl>
            <ul className="mt-4 space-y-2">{selReviews.slice(0, 8).map((r) => <li key={r.id} className="rounded-xl bg-white/5 p-3 text-xs"><span className="font-semibold text-white">{r.movie_title}</span> <span className="text-violet-400">{r.rating}/10</span><p className="mt-1 line-clamp-2 text-zinc-400">{r.body}</p></li>)}</ul>
          </div>
        )}
      </aside>
    </div>
  )
}

function ReviewsTab() {
  const [rows, setRows] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    const { data, error: err } = await supabase.from('reviews').select('*, profiles(username)').order('created_at', { ascending: false })
    if (err) setError(err.message); else { setRows(data); setError(null) }
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])
  const del = async (r) => {
    if (!window.confirm('Delete this review?')) return
    const { error: err } = await supabase.from('reviews').delete().eq('id', r.id)
    if (err) return alert(err.message)
    load()
  }
  const t = q.toLowerCase()
  const list = rows.filter((r) => [r.body, r.movie_title, r.profiles?.username].some((v) => v?.toLowerCase().includes(t)))
  if (error) return <ErrorState text={error} onRetry={load} />
  if (loading) return <div className="skeleton h-40 rounded-2xl" />
  return (
    <>
      <SearchBox value={q} onChange={setQ} placeholder="Search reviews, movies or users" />
      {list.length === 0 ? <EmptyState icon={MessageSquare} title="No reviews found" /> : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li key={r.id} className="panel flex items-start gap-4 p-4">
              <div className="min-w-0 flex-1"><p className="text-sm"><span className="font-semibold text-white">{r.profiles?.username}</span> <span className="text-zinc-500">on</span> <span className="text-white">{r.movie_title}</span> <span className="text-violet-400">{r.rating}/10</span> <span className="text-xs text-zinc-500">{fmtDate(r.created_at)}</span></p><p className="mt-1 break-words text-sm text-zinc-300">{r.body}</p></div>
              <button onClick={() => del(r)} aria-label="Delete review" className="btn-danger !p-2"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function MoviesTab() {
  return (
    <div className="panel overflow-x-auto">
      <p className="p-4 text-sm text-zinc-400">The catalogue is defined in <code>src/data/movies.js</code>. Edit that file to add, remove or reorder films.</p>
      <table className="w-full text-left text-sm"><thead className="text-xs text-zinc-500"><tr><th className="p-3">Title</th><th className="p-3">Year</th><th className="p-3">Genres</th><th className="p-3">TMDB id</th></tr></thead>
        <tbody className="divide-y divide-white/5">{MOVIES.map((m) => <tr key={m.id}><td className="p-3 text-white">{m.title}</td><td className="p-3 text-zinc-400">{m.year}</td><td className="p-3 text-zinc-400">{m.genres.join(', ')}</td><td className="p-3 text-zinc-500">{m.id}</td></tr>)}</tbody></table>
    </div>
  )
}
