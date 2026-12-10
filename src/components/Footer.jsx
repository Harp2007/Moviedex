import { Link } from 'react-router-dom'
import Logo from './Logo'
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/5 bg-coal/60">
      <div className="container-x flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div><Logo /><p className="mt-3 max-w-xs text-sm text-zinc-500">Rate films out of ten. Read honest takes from people who watch.</p></div>
        <nav className="flex gap-6 text-sm text-zinc-400" aria-label="Footer">
          <Link to="/explore" className="hover:text-white">Explore</Link>
          <Link to="/top-rated" className="hover:text-white">Top Rated</Link>
          <Link to="/about" className="hover:text-white">About</Link>
        </nav>
      </div>
      <p className="container-x pb-8 text-xs text-zinc-600">Film data and images provided by TMDB. MovieDex is not endorsed or certified by TMDB.</p>
    </footer>
  )
}
