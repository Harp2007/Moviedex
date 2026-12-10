# MovieDex

MovieDex is a movie discovery and review website built with React and Vite. It includes a curated catalogue, movie search, ratings, member reviews, account profiles, and an administration area.

The project uses Supabase for authentication and data storage. TMDB is optional: without a TMDB key, the app can use its built-in catalogue and retrieve poster images from Wikipedia.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Supabase setup](#supabase-setup)
- [Creating the first administrator](#creating-the-first-administrator)
- [Running and building](#running-and-building)
- [Project structure](#project-structure)
- [How the app works](#how-the-app-works)
- [Route reference](#route-reference)
- [Feature walkthroughs](#feature-walkthroughs)
- [Database overview](#database-overview)
- [Manual verification guide](#manual-verification-guide)
- [Contributing](#contributing)
- [Git and GitHub workflow](#git-and-github-workflow)
- [Troubleshooting](#troubleshooting)
- [Glossary](#glossary)
- [Deployment notes](#deployment-notes)
- [Credits](#credits)

## Features

### Discover movies

- Browse a curated catalogue of 25 films.
- Search the catalogue by movie title.
- Explore films by genre and rating.
- Open a detail page for each movie.
- See built-in film information when the TMDB key is unavailable.
- Load posters from Wikipedia when TMDB does not provide them.
- Optionally load TMDB metadata, including backdrops, cast, runtime, director, and trailers.

### Accounts and profiles

- Create an account with a username, email address, and password.
- Log in and log out through Supabase Authentication.
- Maintain a profile with a username and optional avatar image URL.
- Protect account pages so they are shown only to signed-in users.

### Reviews

- Read reviews written by members.
- Rate a film from 1 to 10.
- Write, edit, and delete your own review.
- Sort reviews by newest, highest rating, or lowest rating.
- Keep one review per member for each movie.
- Prevent suspended accounts from posting or editing reviews.

### Administration

- View summary counts for members, films, and reviews.
- Search registered members and reviews.
- Review recent activity.
- Suspend or reinstate eligible member accounts.
- Delete member accounts through a database function.
- Delete reviews.
- View the catalogue from the administration area.

## Technology

- React 18 for the user interface.
- Vite for local development and production builds.
- React Router for page navigation.
- Tailwind CSS for styling.
- Lucide React for icons.
- Supabase Authentication and PostgreSQL for accounts and reviews.
- Row Level Security policies for database access control.
- TMDB as an optional source for film metadata and images.
- Wikipedia article summaries as a fallback poster source.

## Getting started

### Requirements

Install a current supported version of Node.js. npm is included with Node.js.

You also need a Supabase project to use sign-in, profiles, reviews, and administration features. TMDB is optional.

### Install dependencies

Open a terminal in the project directory and run:

```bash
npm install
```

Create a local environment file by copying the example:

```bash
cp .env.example .env
```

On Windows Command Prompt, use:

```bat
copy .env.example .env
```

Edit `.env` and replace the example values with the settings for your own services. Do not commit `.env` to Git.

### Start the development server

```bash
npm run dev
```

Vite prints a local address in the terminal. Open that address in a browser. The default is `http://localhost:5173`.

Keep the terminal running while using the site. Press `q` and Enter in that terminal to stop the development server.

## Environment variables

The Vite client reads environment variables that start with `VITE_`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes for accounts and reviews | URL of the Supabase project. |
| `VITE_SUPABASE_ANON_KEY` | Yes for accounts and reviews | Public client key for the Supabase project. |
| `VITE_TMDB_API_KEY` | No | TMDB v3 API key or v4 Read Access Token. |

Example format:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
VITE_TMDB_API_KEY=your-tmdb-key
```

The names above must match exactly. Do not add quotes unless the value itself requires them.

After changing `.env`, stop and restart the development server so Vite can load the new values.

The Supabase anon key is intended for use by a browser client and is not an administrator credential. Never put a Supabase `service_role` key in this frontend project. Do not publish personal passwords, access tokens, or other private credentials.

## Supabase setup

1. Create a Supabase project.
2. Open the project's SQL Editor.
3. Open `supabase/schema.sql` from this repository.
4. Paste the complete SQL file into a new SQL Editor query and run it.
5. Open the project's API settings.
6. Copy the project URL and anon public key into the matching variables in `.env`.
7. Restart the Vite development server.
8. Create a test account through the MovieDex sign-up page.
9. Open a movie page and try posting a review.

The schema creates the `profiles` and `reviews` tables, supporting functions, triggers, indexes, and Row Level Security policies. The sign-up trigger creates a profile for each new authentication user.

For local evaluation, email confirmation can be adjusted in the Supabase Authentication provider settings. Choose a setting appropriate for your project and test setup.

Without Supabase configuration, the app can display its local movie catalogue, but account and review features require the database connection.

## Creating the first administrator

Administrator status is stored in `public.profiles.role`. The schema gives new users the `user` role by default.

1. Sign up through MovieDex using the account that should become an administrator.
2. In Supabase SQL Editor, update that account's profile. Replace the example email with the email used at sign-up:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'you@example.com';
   ```

3. Sign in through `/admin/login`.

The client-side route guard only controls the displayed interface. Database policies and functions are responsible for enforcing access to protected data and actions. Review the policies in `supabase/schema.sql` before using this project with real users.

The admin delete-user function prevents an administrator from deleting their own account and prevents the dashboard from deleting another administrator.

## Running and building

Start the development server:

```bash
npm run dev
```

Build production files into `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The project currently defines `dev`, `build`, and `preview` npm scripts. It does not define a dedicated test script.

## Project structure

```text
moviedex/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/       Shared interface components
│   ├── context/          Authentication state and profile context
│   ├── data/             Curated movie catalogue and fallback data
│   ├── lib/              Supabase client, movie API, and helpers
│   ├── pages/            Home, exploration, details, account, and admin pages
│   ├── App.jsx           Routes and shared application shell
│   ├── index.css         Global styles and Tailwind directives
│   └── main.jsx          React entry point
├── supabase/
│   └── schema.sql        Tables, functions, triggers, and RLS policies
├── .env.example          Environment variable template
├── index.html            Vite HTML entry point
├── package.json          Dependencies and npm scripts
├── postcss.config.js     PostCSS configuration
├── tailwind.config.js    Tailwind configuration
└── vite.config.js        Vite configuration
```

### Main pages

- `src/pages/Home.jsx` presents the featured film and catalogue rows.
- `src/pages/Explore.jsx` supports browsing and searching the catalogue.
- `src/pages/TopRated.jsx` presents highly rated films.
- `src/pages/About.jsx` describes the project.
- `src/pages/MovieDetails.jsx` loads film details and reviews.
- `src/pages/Auth.jsx` contains sign-up and sign-in screens.
- `src/pages/Profile.jsx` contains member profile features.
- `src/pages/Admin.jsx` contains the admin login and dashboard.
- `src/pages/NotFound.jsx` handles unknown routes.

### Shared components and libraries

- `src/components/Navbar.jsx` provides primary navigation.
- `src/components/MovieCard.jsx` displays a movie in catalogue views.
- `src/components/MovieRow.jsx` displays a horizontal movie collection.
- `src/components/ReviewSection.jsx` handles member reviews on movie pages.
- `src/components/Guards.jsx` contains route-level authentication checks.
- `src/context/AuthContext.jsx` exposes the current user and profile state.
- `src/lib/supabase.js` creates the Supabase client from environment variables.
- `src/lib/tmdb.js` loads film data and handles the poster fallback.
- `src/data/movies.js` stores the curated catalogue and fallback metadata.

## How the app works

### Navigation

React Router maps URL paths to page components in `src/App.jsx`.

Unknown paths are sent to the not-found page.

The application scrolls to the top when the route changes.

### Movie catalogue and data

The catalogue is defined in `src/data/movies.js` as a list of movie records. Each record includes a TMDB movie ID, title, year, genres, rating, and overview used as fallback content.

The TMDB movie ID is used to load optional details and to connect reviews to the correct film.

To add or update a catalogue entry, edit the `MOVIES` array and make sure the ID points to the intended TMDB film. Update the `WIKI` mapping if a Wikipedia poster fallback is needed.

### TMDB behavior

When a TMDB key is present, the client requests movie details, credits, and videos from the TMDB API.

The client supports either a v3 API key or a v4 Read Access Token. The v4 token is sent in an authorization header; the v3 key is sent as an API query parameter.

When TMDB is not configured or a movie request fails, the app falls back to built-in catalogue information. It attempts to find a poster using the movie's Wikipedia article mapping.

TMDB poster and backdrop image paths are converted into TMDB image URLs by the helper in `src/lib/tmdb.js`.

### Authentication and profiles

`AuthContext` keeps the current Supabase session and loads the matching profile row.

The sign-up flow stores the requested username as authentication user metadata. A database trigger creates the corresponding profile row.

The profile's role and suspension status are read from the database. New profiles receive the `user` role and are not suspended by default.

### Reviews

Reviews are stored in `public.reviews` and associated with a movie ID and a profile ID.

The database enforces a rating from 1 to 10 and review text between 10 and 2,000 characters.

A unique constraint on `(movie_id, user_id)` ensures one review per user for each film. Members edit their existing review to change their rating or text.

The review interface sorts the loaded reviews in the browser. Review reads are scoped to the current movie ID.

### Administration

The administration interface reads profile and review data through the Supabase client.

The admin route checks the profile role to decide whether to show the dashboard. The SQL policies and admin functions provide the database-side authorization.

The catalogue shown in the admin Movies tab is still maintained in `src/data/movies.js`; the dashboard does not edit the source catalogue.

## Database overview

### `profiles`

The profile table stores the profile ID, username, optional email, optional avatar URL, role, suspension flag, and creation timestamp.

The profile ID references the matching Supabase authentication user. Deleting that authentication user cascades to their profile.

Usernames must contain 3–20 letters, numbers, or underscores. Roles are restricted to `user` and `admin`.

### `reviews`

The reviews table stores the review ID, movie ID, movie title, author profile ID, rating, review text, and timestamps.

Each review references a profile. Deleting a profile cascades to that member's reviews.

The database includes indexes for movie and user review lookups.

### Functions and triggers

- `handle_new_user` creates a profile after a new authentication user is created.
- `protect_profile_columns` prevents ordinary users from changing their role, suspension status, or stored email through profile updates.
- `is_admin` checks whether the signed-in profile has the admin role.
- `is_active_user` checks that the signed-in profile is not suspended.
- `admin_delete_user` deletes an eligible authentication user and relies on cascading foreign keys to remove related rows.

### Row Level Security

Row Level Security is enabled for both `profiles` and `reviews`.

The schema includes policies for reading profiles and reviews, updating a member's own profile, inserting and updating a member's own review, deleting a member's own review, and admin actions.

The profile read policy currently allows authenticated and unauthenticated database clients to select profile rows. Review the policy and the profile fields before using this setup with real personal information.

## Contributing

Contributions are welcome. Keep changes focused, explain the reason for the change, and include clear steps for reviewing it.

### Before making a change

1. Read this README and inspect the relevant source files.
2. Check whether the issue already exists in the project discussion or issue tracker.
3. Choose one specific improvement to work on.
4. Avoid including environment files, credentials, generated bundles, or `node_modules` in a change.

### Suggested contribution areas

- Improve keyboard navigation and screen-reader labels.
- Add loading, empty, and error states where data is fetched.
- Improve responsive layouts on small screens.
- Add validation and helpful messages to forms.
- Improve the catalogue data or correct a movie mapping.
- Improve resilience when TMDB or Supabase is unavailable.
- Add automated tests for routes, forms, or data helpers.
- Improve documentation with reproducible setup or troubleshooting steps.
- Review database policies and propose privacy improvements.

### Local contribution workflow

1. Create a branch for the change.
2. Install dependencies with `npm install`.
3. Create `.env` and use your own development credentials when a feature needs Supabase or TMDB.
4. Make a focused change.
5. Run `npm run build` and resolve build errors.
6. Manually check the pages or flows affected by the change.
7. Review the final diff and ensure no secrets or generated files are included.
8. Commit the change with a short, descriptive message.
9. Open a pull request that explains the change and how it was checked.

### Pull request description checklist

- State what changed.
- Explain why the change is useful.
- List the files or areas affected.
- Include the commands or manual steps used to check it.
- Add screenshots for visible interface changes when useful.
- Mention known limitations or follow-up work.

### Code style

- Follow the existing JavaScript and JSX patterns in nearby files.
- Use the current React component and Tailwind CSS conventions.
- Keep components small enough to understand and maintain.
- Use descriptive names for state, handlers, and data.
- Preserve loading, empty, success, and error feedback for asynchronous operations.
- Avoid adding a dependency when the existing stack can handle the requirement.
- Keep API keys and other private credentials out of source code.

### Database changes

Database changes belong in `supabase/schema.sql` or in a clearly documented migration workflow.

When changing a table, update the code that reads and writes that table.

When changing a policy or function, explain which users can perform the affected action and how the rule is enforced.

Do not rely only on a hidden button or client-side route guard to protect database data.

## Troubleshooting

### The app says Supabase is not configured

Check that `.env` exists in the project root and contains `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

Check for spelling mistakes and extra spaces around the values.

Restart `npm run dev` after editing the file.

### Sign-up fails or no profile appears

Check that `supabase/schema.sql` was run successfully in the intended project.

Check the Supabase Authentication settings and the SQL trigger on `auth.users`.

Check that the username uses 3–20 letters, numbers, or underscores and is not already in use.

If email confirmation is enabled, confirm the address before attempting to sign in.

### Reviews do not load or save

Confirm that the project URL and anon key belong to the same Supabase project.

Confirm that the `reviews` and `profiles` tables exist and that Row Level Security is enabled with the expected policies.

Sign in before trying to create or edit a review.

Use a rating from 1 to 10 and review text between 10 and 2,000 characters.

Each user can have only one review per movie. Edit the existing review if one is already present.

### TMDB details are missing

The app can run without a TMDB key. Confirm that the built-in movie data and Wikipedia fallback appear as expected.

If using TMDB, confirm that `VITE_TMDB_API_KEY` contains a valid v3 key or v4 Read Access Token.

Restart the Vite server after changing `.env` and check the TMDB status banner.

### A direct route shows a 404 after deployment

Configure the hosting provider to serve `index.html` for application routes. This is commonly called an SPA fallback or rewrite.

## Deployment notes

The production build is created in `dist/` with `npm run build`.

Set the required environment variables in the deployment provider's environment settings. Add the TMDB key only if the deployment should use TMDB.

Configure the hosting provider to serve the SPA entry point for routes such as `/movie/:id`, `/profile`, and `/admin`.

Vite environment variables prefixed with `VITE_` are bundled into client-side code. Treat the Supabase anon key as a public client key and rely on database policies for authorization. Never expose a service role key in the app or build environment.

Before a public deployment, review database policies, profile data visibility, authentication settings, and any administrative operations for the intended audience.

## Route reference

The routes below are registered in `src/App.jsx`.

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home page | Public |
| `/explore` | Catalogue search and browsing | Public |
| `/top-rated` | Top rated films | Public |
| `/about` | Project information | Public |
| `/movie/:id` | Movie details and reviews | Public to view; sign-in to post |
| `/login` | Member sign-in | Public |
| `/signup` | Account creation | Public |
| `/profile` | Member profile | Signed-in user |
| `/admin/login` | Administrator sign-in | Public entry point |
| `/admin` | Administrator dashboard | Administrator profile |
| Any other path | Not found page | Public |

### Page files

- Home route: `src/pages/Home.jsx`.
- Explore route: `src/pages/Explore.jsx`.
- Top rated route: `src/pages/TopRated.jsx`.
- About route: `src/pages/About.jsx`.
- Movie detail route: `src/pages/MovieDetails.jsx`.
- Login and sign-up routes: `src/pages/Auth.jsx`.
- Profile route: `src/pages/Profile.jsx`.
- Administrator routes: `src/pages/Admin.jsx`.
- Not found route: `src/pages/NotFound.jsx`.

### Route guards

`RequireAuth` in `src/components/Guards.jsx` waits for authentication state before showing the profile page.

If a visitor is not signed in, the route guard sends the visitor to the login page and remembers the route to return to.

`RequireAdmin` checks the loaded profile role before rendering the dashboard.

The admin route redirects users without the admin role to the admin login page.

These guards control navigation and rendering. Supabase Row Level Security and SQL functions enforce data permissions on the server.

## Feature walkthroughs

### Browse the home page

1. Start the Vite development server.
2. Open the local address printed in the terminal.
3. Review the featured film and catalogue rows.
4. Use the navigation links to open Explore, Top Rated, and About.
5. Select a film card to open its detail page.

The home page and shared film components are in `src/pages/Home.jsx`, `src/components/Hero.jsx`, `src/components/MovieRow.jsx`, and `src/components/MovieCard.jsx`.

### Search and filter films

1. Open `/explore`.
2. Enter a movie title in the search box.
3. Try clearing the search and selecting one or more available filters.
4. Open a result to confirm that the card links to its matching detail page.

Search and filter behavior is implemented in `src/pages/Explore.jsx`.

The list of catalogue entries and genres is defined in `src/data/movies.js`.

### Open movie details

1. Select a film from Home or Explore.
2. Confirm the page shows the title and available built-in details.
3. If TMDB is configured, check for returned metadata such as cast and runtime.
4. If no poster is returned, check that the fallback path is used where a Wikipedia mapping exists.
5. Use the review section to read, sort, or write reviews.

Movie data loading is in `src/lib/tmdb.js` and the detail page is in `src/pages/MovieDetails.jsx`.

The review interface is in `src/components/ReviewSection.jsx`.

### Create an account

1. Open `/signup`.
2. Enter a username that follows the displayed format rules.
3. Enter a valid email address and a password of at least eight characters.
4. Submit the form.
5. If email confirmation is enabled, follow the confirmation process configured for the Supabase project.
6. Return to the app and sign in.

The UI validates username, email, and password input in `src/pages/Auth.jsx`.

Supabase creates the authentication user. The trigger in `supabase/schema.sql` inserts the related profile.

### Write and maintain a review

1. Sign in to a test account.
2. Open a movie detail page.
3. Choose the action to write a review.
4. Select a rating from 1 to 10.
5. Enter at least 10 characters, up to the 2,000 character limit.
6. Save the review and confirm it appears in the list.
7. Edit the review and confirm the updated content appears.
8. Delete the review only when you intend to remove that test record.

The database's unique constraint allows one review for each user and movie pair.

The client-side review form checks input before sending it. The database constraints and policies independently validate the write.

### Use the profile page

1. Sign in.
2. Open `/profile` from the navigation or by entering the route.
3. Check the available profile information and controls.
4. If adding an avatar, use an image URL as described in the app.
5. Sign out and confirm protected profile access requires signing in again.

Profile UI is in `src/pages/Profile.jsx`; profile state is loaded in `src/context/AuthContext.jsx`.

### Use the administrator area

1. Create a regular test account and sign in once.
2. Promote that account to admin in the Supabase SQL Editor.
3. Open `/admin/login` and sign in with the promoted account.
4. Review the Overview, Users, Reviews, and Movies tabs.
5. Use a separate test member for suspension and deletion checks.
6. Avoid deleting real accounts or reviews during evaluation.

The dashboard is in `src/pages/Admin.jsx`.

The SQL function `admin_delete_user` blocks self-deletion and deletion of another admin account.

### Test without optional services

To view the catalogue without TMDB, leave `VITE_TMDB_API_KEY` unset.

To view the UI without Supabase, leave the Supabase variables unset. Account and review actions will not work without a valid project connection.

The app displays a configuration notice when the Supabase client is not configured.

The catalogue fallback data is stored in `src/data/movies.js`.

## Manual verification guide

The package does not currently include a dedicated automated test script. Use the following manual checks when reviewing a change.

### Before opening the app

- Confirm dependencies install with `npm install`.
- Confirm environment values are placed in a local `.env` file.
- Confirm `.env` is ignored by Git.
- Confirm the SQL schema has been applied if testing account or review behavior.
- Confirm the local development server starts with `npm run dev`.
- Confirm the production build completes with `npm run build`.
- Confirm the built application can be served with `npm run preview`.

### Navigation checks

- Open the home page directly.
- Open Explore from the navigation.
- Open Top Rated from the navigation.
- Open About from the navigation.
- Open a movie card and verify the expected movie title.
- Use the browser back button from a detail page.
- Enter a random path and verify the not found page appears.
- Open `/profile` while signed out and verify the login redirect.
- Open `/admin` while signed out and verify access is restricted.

### Catalogue checks

- Confirm the homepage catalogue renders without a TMDB key.
- Search for a title that exists in the built-in catalogue.
- Search for a title that does not exist in the built-in catalogue.
- Clear the search and confirm the catalogue is restored.
- Try a genre filter.
- Confirm movie cards remain usable at a narrow viewport.
- Open a film whose poster is mapped in `WIKI`.
- Confirm a missing image does not prevent opening the film page.

### Authentication checks

- Submit the sign-in form with empty values.
- Submit the sign-up form with an invalid username.
- Submit the sign-up form with an invalid email.
- Submit the sign-up form with a short password.
- Create a test user using valid input.
- Confirm the app handles email confirmation according to project settings.
- Sign in with the new test user.
- Sign out and confirm the session clears.
- Refresh the page while signed in and confirm session restoration.

### Review checks

- Open a movie page while signed out and read its reviews.
- Start writing a review while signed out and confirm the login flow.
- Sign in and submit a rating without review text.
- Submit text shorter than the database minimum.
- Submit a valid review and confirm it appears.
- Try to create a second review for the same film from the same user.
- Edit the existing review and confirm the updated rating and text.
- Sort the list by highest rating.
- Sort the list by lowest rating.
- Sort the list by most recent.
- Delete a disposable test review and confirm it is removed.

### Administrator checks

- Sign in to `/admin/login` with a non-admin account.
- Confirm a non-admin cannot access the dashboard.
- Promote a test account using the provided SQL step.
- Sign in again and confirm the admin dashboard opens.
- Check that the dashboard loads its member and review counts.
- Search for a test user by username.
- Search for a test review by movie title.
- Suspend a disposable test member.
- Sign in as that member and confirm review posting is blocked.
- Reinstate the test member and confirm review posting is available again.
- Delete only disposable test data.
- Confirm the signed-in admin cannot delete their own account through the dashboard.

### Accessibility and presentation checks

- Navigate visible controls using the keyboard.
- Confirm form fields have readable labels.
- Confirm validation and server errors are visibly presented.
- Confirm text remains readable over the page background.
- Confirm focus is visible when navigating with the keyboard.
- Check loading and empty states for fetched content.
- Check the layout at a desktop width and a mobile width.
- Confirm images have useful alternative text where appropriate.

### After a code change

- Review the changed files and remove temporary debug output.
- Run the production build.
- Repeat the relevant manual checks above.
- Inspect the final Git diff before committing.
- Ensure no `.env`, credentials, or `node_modules` files are included.

## Git and GitHub workflow

### Start a repository

If this project is not already a Git repository, initialize it from the project root:

```bash
git init
git add .
git commit -m "Add MovieDex project"
```

Create an empty repository on GitHub, then connect it using the repository URL GitHub provides:

```bash
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

Do not include an access token or password in the remote URL. Use the normal GitHub sign-in flow or a configured credential helper.

### Contribute on a branch

Create a focused branch for each improvement:

```bash
git switch -c docs/improve-readme
```

Make a small, reviewable change and inspect it:

```bash
git status
git diff
```

Stage only the intended files:

```bash
git add README.md
```

Commit with a message that describes the change:

```bash
git commit -m "docs: expand setup and contribution guide"
```

Push the branch:

```bash
git push -u origin docs/improve-readme
```

Open a pull request and explain what changed, why it helps, and how you checked it.

### Keep contributions meaningful

GitHub contribution activity is associated with actions such as commits and pull requests, not with the number of lines in a README.

For a school or team rubric, follow the rubric's specific requirements and make the README useful to someone who has not seen the project before.

Avoid adding repeated or unrelated text just to increase a line count. A focused documentation improvement is easier for another person to review.

Useful documentation improvements include tested setup steps, clear troubleshooting instructions, accurate feature explanations, code pointers, and a repeatable review checklist.

## Glossary

**Anon key**: A public Supabase client key intended for browser use. Database access must still be restricted with Row Level Security.

**Authentication user**: The account record managed by Supabase Authentication.

**Catalogue**: The curated list of 25 movies defined in `src/data/movies.js`.

**Environment variable**: A setting loaded by Vite from a local `.env` file or the deployment environment.

**Movie ID**: The numeric TMDB ID used to identify a movie in the catalogue and review table.

**Profile**: The MovieDex row in `public.profiles` associated with an authentication user.

**RLS**: Row Level Security, PostgreSQL policies that restrict which rows a database client can read or change.

**SPA fallback**: A hosting rule that returns the app's `index.html` for client-side routes.

**TMDB v3 key**: A TMDB API key sent as a query parameter by the client.

**TMDB v4 token**: A TMDB Read Access Token sent as an authorization header by the client.

**Vite**: The development server and production bundler used by this project.

## Credits

MovieDex uses TMDB optionally for movie information and image assets. The curated catalogue contains fallback data so the browsing experience can still load when TMDB is not configured.

Wikipedia article summaries are used as a fallback poster source for mapped films.

This project is an independent movie discovery and review application.
