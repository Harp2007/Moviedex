import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo'

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-10 pt-24">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="panel p-7 sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-white">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-zinc-400">{subtitle}</p>
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-zinc-400">{footer}</p>
      </div>
    </div>
  )
}

export function Field({ icon: Icon, label, error, right, ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-300" htmlFor={props.id}>{label}</label>
      <div className="relative">
        <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input {...props} aria-invalid={Boolean(error)} className={`input pl-10 ${right ? 'pr-11' : ''} ${error ? '!border-crimson-500' : ''}`} />
        {right}
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-crimson-400">{error}</p>}
    </div>
  )
}

export function PasswordField({ error, ...props }) {
  const [show, setShow] = useState(false)
  return (
    <Field {...props} icon={Lock} error={error} type={show ? 'text' : 'password'}
      right={<button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>} />
  )
}

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v)

export function Login() {
  const { signIn, user } = useAuth()
  const nav = useNavigate()
  const from = useLocation().state?.from || '/'
  const [f, setF] = useState({ email: '', password: '' })
  const [errs, setErrs] = useState({})
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={from} replace />

  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.'
    if (!f.password) er.password = 'Enter your password.'
    setErrs(er); setMsg('')
    if (Object.keys(er).length) return
    setBusy(true)
    const { error } = await signIn(f.email, f.password)
    setBusy(false)
    if (error) setMsg(error.message === 'Invalid login credentials' ? 'Email or password is incorrect.' : error.message)
    else nav(from, { replace: true })
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to review films and track your ratings."
      footer={<>New to MovieDex? <Link to="/signup" state={{ from }} className="font-semibold text-violet-400 hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="email" label="Email" icon={Mail} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errs.email} placeholder="you@example.com" />
        <PasswordField id="password" label="Password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errs.password} placeholder="Your password" />
        {msg && <p role="alert" className="rounded-xl bg-crimson-500/10 p-3 text-sm text-crimson-400">{msg}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthShell>
  )
}

export function Signup() {
  const { signUp, user } = useAuth()
  const from = useLocation().state?.from || '/'
  const [f, setF] = useState({ username: '', email: '', password: '' })
  const [errs, setErrs] = useState({})
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={from} replace />

  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(f.username)) er.username = 'Use 3 to 20 letters, numbers or underscores.'
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.'
    if (f.password.length < 8) er.password = 'Use at least 8 characters.'
    setErrs(er); setMsg('')
    if (Object.keys(er).length) return
    setBusy(true)
    const { data, error } = await signUp(f.email, f.password, f.username)
    setBusy(false)
    if (error) return setMsg(error.message)
    if (!data.session) setDone(true) // email confirmation is on
  }

  if (done) return (
    <AuthShell title="Check your inbox" subtitle={`We sent a confirmation link to ${f.email}. Open it, then log in.`} footer={<Link to="/login" className="font-semibold text-violet-400">Go to log in</Link>}>
      <p className="text-sm text-zinc-400">Didn’t get it? Check your spam folder.</p>
    </AuthShell>
  )

  return (
    <AuthShell title="Create your account" subtitle="Rate films, write reviews, build your history."
      footer={<>Already have an account? <Link to="/login" state={{ from }} className="font-semibold text-violet-400 hover:underline">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="username" label="Username" icon={User} autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} error={errs.username} placeholder="filmfan_42" />
        <Field id="email" label="Email" icon={Mail} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errs.email} placeholder="you@example.com" />
        <PasswordField id="password" label="Password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errs.password} placeholder="At least 8 characters" />
        {msg && <p role="alert" className="rounded-xl bg-crimson-500/10 p-3 text-sm text-crimson-400">{msg}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
    </AuthShell>
  )
}
