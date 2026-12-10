import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, Menu, X, User, LogOut, ShieldCheck } from 'lucide-react'
import Logo from './Logo'
import Avatar from './Avatar'
import { useAuth } from '../context/AuthContext'

const links = [['/', 'Home'], ['/explore', 'Explore'], ['/top-rated', 'Top Rated'], ['/about', 'About']]

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [solid, setSolid] = useState(false)
  const nav = useNavigate()
  const ref = useRef(null)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', onClick)
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('mousedown', onClick) }
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (!q.trim()) return
    nav(`/explore?q=${encodeURIComponent(q.trim())}`)
    setOpen(false)
  }
  const cls = ({ isActive }) => `text-sm font-medium transition ${isActive ? 'text-white' : 'text-zinc-400 hover:text-white'}`

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition duration-300 ${solid || open ? 'border-b border-white/5 bg-ink/85 backdrop-blur-xl' : 'bg-gradient-to-b from-ink/80 to-transparent'}`}>
      <div className="container-x flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{label}</NavLink>)}
        </nav>
        <form onSubmit={submit} className="ml-auto hidden w-64 md:block lg:w-80" role="search">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search movies" aria-label="Search movies" className="input !rounded-full !py-2 pl-9" />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu((v) => !v)} aria-haspopup="menu" aria-expanded={menu} aria-label="Account menu" className="rounded-full">
                <Avatar src={profile?.avatar_url} name={profile?.username || user.email} size={36} />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-coal shadow-2xl">
                  <div className="border-b border-white/5 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-white">{profile?.username || 'Member'}</p>
                    <p className="truncate text-xs text-zinc-500">{user.email}</p>
                  </div>
                  <Link role="menuitem" onClick={() => setMenu(false)} to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-white/5"><User size={16} /> Profile</Link>
                  {isAdmin && <Link role="menuitem" onClick={() => setMenu(false)} to="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-white/5"><ShieldCheck size={16} /> Admin dashboard</Link>}
                  <button role="menuitem" onClick={() => { setMenu(false); signOut().then(() => nav('/')) }} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-crimson-400 hover:bg-white/5"><LogOut size={16} /> Log out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost hidden !py-2 sm:inline-flex">Log in</Link>
              <Link to="/signup" className="btn-primary !py-2">Sign up</Link>
            </>
          )}
          <button className="btn-ghost !p-2 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {open && (
        <div className="container-x space-y-4 pb-5 md:hidden">
          <form onSubmit={submit}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search movies" aria-label="Search movies" className="input" /></form>
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={cls}>{label}</NavLink>)}
            {!user && <Link to="/login" onClick={() => setOpen(false)} className="text-sm text-zinc-400">Log in</Link>}
          </nav>
        </div>
      )}
    </header>
  )
}
