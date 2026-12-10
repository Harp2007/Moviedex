# MovieDex

A cinematic movie review site. React + Vite, Tailwind CSS, Supabase (auth, database, row level security), React Router, Lucide icons, and TMDB for posters and film data.

## 1. Install

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
```

## 2. Posters

Posters work out of the box with **no key**: they are pulled from each film's Wikipedia article. TMDB is optional and adds backdrops, cast, runtime, director and trailers.

### Optional: TMDB

1. Create a free account at https://www.themoviedb.org and request an API key (Settings > API).
2. Put the **v3 API Key** in `.env` as `VITE_TMDB_API_KEY`.

Either the v3 API Key or the long v4 Read Access Token works. **Restart `npm run dev` after editing `.env`.** A yellow banner at the top of the site tells you if the key is missing, invalid, or if TMDB is blocked on your network.

Without a key the site still runs, but posters show a styled fallback card and cast/trailers are hidden.
The 25 homepage films are listed in `src/data/movies.js` by TMDB id. If a poster looks wrong, check the id at `themoviedb.org/movie/<id>`.

## 3. Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
3. Copy **Project URL** and **anon public key** (Settings > API) into `.env`.
4. For quick local testing, you can turn off email confirmation under Authentication > Providers > Email.

## 4. Create your first admin

Admin status is a `role` column in the `profiles` table, enforced by Row Level Security. There is no hardcoded password and the frontend check is cosmetic only.

1. Sign up through the app.
2. In the SQL Editor run:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
3. Sign in at `/admin/login`.

Admins can view users and reviews, search both, suspend or reinstate users, delete users (via the `admin_delete_user` function) and delete reviews. Suspended users cannot post or edit reviews. Roles used: `user` (default) and `admin`.

## 5. Run

```bash
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

```
src/
  components/   Navbar, Hero, MovieCard, MovieRow, ReviewSection, States, Guards...
  pages/        Home, Explore, TopRated, About, MovieDetails, Auth, Profile, Admin
  context/      AuthContext (session + profile + role)
  lib/          supabase client, TMDB client, hooks
  data/         the 25-film catalogue
supabase/schema.sql   tables, triggers, RLS policies, admin function
```

## Notes

- Profile pictures are image URLs (no storage bucket setup needed).
- Reviews are keyed by TMDB movie id; one review per user per film is enforced by a unique constraint.
- Deploying: set the same three env vars on your host and add an SPA fallback that serves `index.html` for all routes.
