import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import TmdbBanner from './components/TmdbBanner'
import Footer from './components/Footer'
import { RequireAuth, RequireAdmin } from './components/Guards'
import { supabaseConfigured } from './lib/supabase'
import Home from './pages/Home'
import Explore from './pages/Explore'
import TopRated from './pages/TopRated'
import About from './pages/About'
import MovieDetails from './pages/MovieDetails'
import { Login, Signup } from './pages/Auth'
import Profile from './pages/Profile'
import Admin, { AdminLogin } from './pages/Admin'
import NotFound from './pages/NotFound'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollTop />
      <Navbar />
      <TmdbBanner />
      {!supabaseConfigured && (
        <div className="mt-16 bg-crimson-500/15 px-4 py-2 text-center text-sm text-crimson-400">
          Supabase isn’t configured. Copy <code>.env.example</code> to <code>.env</code> and add your keys to enable accounts and reviews.
        </div>
      )}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/top-rated" element={<TopRated />} />
          <Route path="/about" element={<About />} />
          <Route path="/movie/:id" element={<MovieDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
