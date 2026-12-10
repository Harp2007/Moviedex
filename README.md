# MovieDex

A cinematic movie review site built with React, Vite, Tailwind CSS, Supabase, React Router, Lucide icons, and TMDB.

## 1. Install

```bash
npm install
cp .env.example .env
```

On Windows, use:

```bat
copy .env.example .env
```

## 2. Posters and TMDB

Posters work without an API key. They’re loaded from each film’s Wikipedia article.

TMDB is optional. Add a TMDB key to get backdrops, cast, runtime, director, and trailers.

### Set up TMDB

1. Create an account at [themoviedb.org](https://www.themoviedb.org) and request an API key under **Settings → API**.
2. Add the v3 API key to `.env`:

   ```env
   VITE_TMDB_API_KEY=your_v3_api_key
   ```

You can use either a v3 API key or a v4 Read Access Token. Restart `npm run dev` after editing `.env`.

A yellow banner at the top of the site reports when the key is missing or invalid, or when TMDB can’t be reached.

Without a key, the site still runs, but posters use a styled fallback card and cast and trailers are hidden.

The 25 homepage films are listed by TMDB ID in `src/data/movies.js`. If a poster looks wrong, check the ID at `https://www.themoviedb.org/movie/<id>`.

## 3. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it.
3. Copy the **Project URL** and **anon public key** from **Settings → API** into `.env`:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

For quick local testing, you can turn off email confirmation under **Authentication → Providers → Email**.

## 4. Create your first admin

Admin status is stored in the `role` column of the `profiles` table and enforced by Row Level Security. The project has no hardcoded admin password; the frontend admin check is cosmetic, while database access is controlled by RLS.

1. Sign up through the app.
2. In the SQL Editor, promote your account to admin. Replace the email with the one you used to sign up:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'you@example.com';
   ```

3. Sign in at `/admin/login`.

Admins can view and search users and reviews, suspend or reinstate users, delete users through the `admin_delete_user` function, and delete reviews. Suspended users can’t post or edit reviews. Supported roles are `user` (default) and `admin`.

## 5. Run

```bash
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>.

To create a production build in `dist/`, run:

```bash
npm run build
```

## Project structure

```text
src/
  components/   Navbar, Hero, MovieCard, MovieRow, ReviewSection, States, Guards, ...
  pages/        Home, Explore, TopRated, About, MovieDetails, Auth, Profile, Admin
  context/      AuthContext (session, profile, and role)
  lib/          Supabase client, TMDB client, hooks
  data/         25-film catalogue

supabase/schema.sql   Tables, triggers, RLS policies, admin function
```

## Notes

- Profile pictures use image URLs; no Supabase Storage bucket is needed.
- Reviews are keyed by TMDB movie ID. A unique constraint allows one review per user per film.
- For deployment, set the same three environment variables on your host and configure an SPA fallback that serves `index.html` for all routes.
- Keep `.env` private. Never put a Supabase `service_role` key in frontend code.
