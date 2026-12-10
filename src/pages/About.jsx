export default function About() {
  return (
    <div className="container-x max-w-3xl pb-10 pt-28">
      <h1 className="font-display text-5xl font-extrabold leading-tight text-white">A film log for people who argue about endings.</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-zinc-300">
        <p>MovieDex is a place to rate what you watch out of ten, write down why, and see how your taste lines up with everyone else’s.</p>
        <p>Every film has its own review page. Sign up, leave one review per film, and edit it whenever your opinion changes. The community score is the average of those reviews, nothing more.</p>
        <p>Film data, posters and trailers come from TMDB. Accounts, reviews and moderation run on Supabase.</p>
      </div>
    </div>
  )
}
