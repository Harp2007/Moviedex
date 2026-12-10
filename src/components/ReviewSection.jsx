import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Pencil, Trash2, MessageSquarePlus, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { fmtDate } from '../lib/hooks'
import Avatar from './Avatar'
import { RatingPicker } from './StarRating'
import { EmptyState, ErrorState } from './States'

const ReviewSection = forwardRef(function ReviewSection({ movie, reviews, loading, error, onChange }, outerRef) {
  const { user, isSuspended } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const formRef = useRef(null)
  const [sort, setSort] = useState('recent')
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const mine = reviews.find((r) => r.user_id === user?.id)

  const startWriting = () => {
    if (!user) return nav('/login', { state: { from: loc.pathname } })
    setRating(mine?.rating || 0)
    setBody(mine?.body || '')
    setEditing(true)
    setMsg('')
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }
  useImperativeHandle(outerRef, () => ({ startWriting }))

  useEffect(() => { setEditing(false) }, [movie.id])

  const sorted = useMemo(() => {
    const a = [...reviews]
    if (sort === 'high') a.sort((x, y) => y.rating - x.rating || new Date(y.created_at) - new Date(x.created_at))
    else if (sort === 'low') a.sort((x, y) => x.rating - y.rating || new Date(y.created_at) - new Date(x.created_at))
    else a.sort((x, y) => new Date(y.created_at) - new Date(x.created_at))
    return a
  }, [reviews, sort])

  const save = async (e) => {
    e.preventDefault()
    if (!rating) return setMsg('Choose a rating from 1 to 10.')
    if (body.trim().length < 10) return setMsg('Write at least 10 characters so your review is useful.')
    setBusy(true); setMsg('')
    const payload = { rating, body: body.trim() }
    const { error: err } = mine
      ? await supabase.from('reviews').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', mine.id)
      : await supabase.from('reviews').insert({ ...payload, movie_id: movie.id, movie_title: movie.title, user_id: user.id })
    setBusy(false)
    if (err) return setMsg(err.code === '23505' ? 'You already reviewed this movie. Edit your existing review instead.' : err.message)
    setEditing(false)
    onChange()
  }

  const remove = async () => {
    if (!window.confirm('Delete your review? This cannot be undone.')) return
    const { error: err } = await supabase.from('reviews').delete().eq('id', mine.id)
    if (err) return setMsg(err.message)
    onChange()
  }

  return (
    <section id="reviews" className="container-x py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-white">Reviews</h2>
        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor="sort">Sort reviews</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="input !w-auto !py-2">
            <option value="recent">Most recent</option>
            <option value="high">Highest rated</option>
            <option value="low">Lowest rated</option>
          </select>
          <button onClick={startWriting} className="btn-primary" disabled={isSuspended}>
            {mine ? <><Pencil size={16} /> Edit your review</> : <><MessageSquarePlus size={16} /> Write a review</>}
          </button>
        </div>
      </div>

      {isSuspended && <p className="mb-4 rounded-xl bg-crimson-500/10 p-3 text-sm text-crimson-400">Your account is suspended, so you can’t post or edit reviews.</p>}

      {editing && (
        <form ref={formRef} onSubmit={save} className="panel mb-6 space-y-4 p-5">
          <h3 className="font-display font-bold text-white">{mine ? 'Edit your review' : `Review ${movie.title}`}</h3>
          <RatingPicker value={rating} onChange={setRating} />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={2000} placeholder="What stayed with you? Avoid spoilers where you can." className="input resize-y" aria-label="Review text" />
          {msg && <p role="alert" className="text-sm text-crimson-400">{msg}</p>}
          <div className="flex items-center gap-3">
            <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : mine ? 'Save changes' : 'Post review'}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
            <span className="ml-auto text-xs text-zinc-500">{body.length}/2000</span>
          </div>
        </form>
      )}
      {!editing && msg && <p role="alert" className="mb-4 text-sm text-crimson-400">{msg}</p>}

      {loading ? (
        <div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
      ) : error ? (
        <ErrorState title="Couldn’t load reviews" text={error} onRetry={onChange} />
      ) : sorted.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" text="Be the first to rate this film and start the conversation." action={<button onClick={startWriting} className="btn-primary">Write a review</button>} />
      ) : (
        <ul className="space-y-4">
          {sorted.map((r) => (
            <li key={r.id} className={`panel p-5 ${r.user_id === user?.id ? 'border-violet-500/30' : ''}`}>
              <div className="flex items-start gap-3">
                <Avatar src={r.profiles?.avatar_url} name={r.profiles?.username} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-white">{r.profiles?.username || 'Member'}</span>
                    {r.user_id === user?.id && <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-xs text-violet-400">You</span>}
                    <span className="text-xs text-zinc-500">{fmtDate(r.created_at)}{r.updated_at !== r.created_at && ' (edited)'}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-zinc-300">{r.body}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-xl bg-violet-500/15 px-2.5 py-1 font-display font-extrabold text-violet-400">
                  <Star size={14} className="fill-violet-400" />{r.rating}
                </span>
              </div>
              {r.user_id === user?.id && (
                <div className="mt-3 flex gap-2 pl-[54px]">
                  <button onClick={startWriting} className="btn-ghost !px-3 !py-1.5 text-xs"><Pencil size={14} /> Edit</button>
                  <button onClick={remove} className="btn-danger !px-3 !py-1.5 text-xs"><Trash2 size={14} /> Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
})
export default ReviewSection
