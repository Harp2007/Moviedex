// 25 curated films. `id` is the TMDB movie id. Posters, backdrops, cast, runtime and
// trailers are fetched live from TMDB using these ids (needs VITE_TMDB_API_KEY).
// Everything else here is a built-in fallback so the site still works without a key.
// If a poster ever looks wrong, open https://www.themoviedb.org/movie/<id> to verify the id.
export const MOVIES = [
  { id: 27205, title: 'Inception', year: '2010', genres: ['Sci-Fi', 'Thriller'], rating: 8.4, overview: 'A thief who steals secrets from dreams is offered a chance to erase his past: plant an idea in a target’s mind.' },
  { id: 155, title: 'The Dark Knight', year: '2008', genres: ['Action', 'Crime'], rating: 8.5, overview: 'Batman faces the Joker, an anarchist mastermind who pushes Gotham to the edge of chaos.' },
  { id: 157336, title: 'Interstellar', year: '2014', genres: ['Sci-Fi', 'Drama'], rating: 8.4, overview: 'With Earth dying, a team of explorers travels through a wormhole in search of a new home for humanity.' },
  { id: 872585, title: 'Oppenheimer', year: '2023', genres: ['Drama', 'History'], rating: 8.1, overview: 'The story of J. Robert Oppenheimer and the creation of the atomic bomb.' },
  { id: 496243, title: 'Parasite', year: '2019', genres: ['Thriller', 'Drama'], rating: 8.5, overview: 'A poor family schemes its way into the lives of a wealthy household, with consequences nobody planned.' },
  { id: 299534, title: 'Avengers: Endgame', year: '2019', genres: ['Action', 'Sci-Fi'], rating: 8.3, overview: 'The surviving Avengers assemble once more to undo the damage caused by Thanos.' },
  { id: 438631, title: 'Dune', year: '2021', genres: ['Sci-Fi', 'Adventure'], rating: 7.8, overview: 'Paul Atreides travels to the desert planet Arrakis, the most dangerous place in the universe, to secure his family’s future.' },
  { id: 129, title: 'Spirited Away', year: '2001', genres: ['Animation', 'Fantasy'], rating: 8.5, overview: 'A girl wanders into a world of spirits and must work in a bathhouse to free her parents.' },
  { id: 862, title: 'Toy Story', year: '1995', genres: ['Animation', 'Comedy'], rating: 8.0, overview: 'A cowboy doll is threatened when a flashy new space ranger toy arrives in his owner’s bedroom.' },
  { id: 324857, title: 'Spider-Man: Into the Spider-Verse', year: '2018', genres: ['Animation', 'Action'], rating: 8.4, overview: 'Miles Morales becomes Spider-Man and meets spider-heroes from other dimensions.' },
  { id: 597, title: 'Titanic', year: '1997', genres: ['Romance', 'Drama'], rating: 7.9, overview: 'A young aristocrat and a penniless artist fall in love aboard the ill-fated RMS Titanic.' },
  { id: 313369, title: 'La La Land', year: '2016', genres: ['Romance', 'Musical'], rating: 7.9, overview: 'A jazz pianist and an aspiring actress chase their dreams, and each other, in Los Angeles.' },
  { id: 680, title: 'Pulp Fiction', year: '1994', genres: ['Crime', 'Thriller'], rating: 8.5, overview: 'Intertwined stories of hitmen, a boxer and a gangster’s wife in Los Angeles.' },
  { id: 13, title: 'Forrest Gump', year: '1994', genres: ['Drama', 'Romance'], rating: 8.5, overview: 'A kind-hearted man with a low IQ drifts through decades of American history.' },
  { id: 278, title: 'The Shawshank Redemption', year: '1994', genres: ['Drama'], rating: 8.7, overview: 'Two imprisoned men bond over years, finding solace and eventual redemption through acts of decency.' },
  { id: 475557, title: 'Joker', year: '2019', genres: ['Crime', 'Drama'], rating: 8.1, overview: 'A failed comedian in Gotham slides into madness and becomes the symbol of a city’s unrest.' },
  { id: 76341, title: 'Mad Max: Fury Road', year: '2015', genres: ['Action', 'Adventure'], rating: 7.6, overview: 'In a wasteland, a drifter and a rebel commander race across the desert to escape a tyrant.' },
  { id: 603, title: 'The Matrix', year: '1999', genres: ['Sci-Fi', 'Action'], rating: 8.2, overview: 'A hacker learns the world he knows is a simulation and joins the fight against its machine masters.' },
  { id: 354912, title: 'Coco', year: '2017', genres: ['Animation', 'Family'], rating: 8.2, overview: 'Aspiring musician Miguel enters the Land of the Dead to find his great-great-grandfather.' },
  { id: 20453, title: '3 Idiots', year: '2009', genres: ['Comedy', 'Drama'], rating: 8.0, overview: 'Two friends search for their long-lost companion, recalling their college years under his free-thinking influence.' },
  { id: 360814, title: 'Dangal', year: '2016', genres: ['Drama', 'Sport'], rating: 8.0, overview: 'A former wrestler trains his daughters to become world-class wrestlers against all odds.' },
  { id: 579974, title: 'RRR', year: '2022', genres: ['Action', 'Drama'], rating: 7.8, overview: 'Two revolutionaries form an unlikely friendship while fighting British colonial rule in 1920s India.' },
  { id: 19404, title: 'Dilwale Dulhania Le Jayenge', year: '1995', genres: ['Romance', 'Drama'], rating: 8.5, overview: 'Raj and Simran fall in love on a Europe trip, but her father has already arranged her marriage.' },
  { id: 614934, title: 'K.G.F: Chapter 2', year: '2022', genres: ['Action', 'Crime'], rating: 7.6, overview: 'Rocky, now ruler of the Kolar Gold Fields, faces new enemies as his empire grows.' },
  { id: 350312, title: 'Baahubali 2: The Conclusion', year: '2017', genres: ['Action', 'Drama'], rating: 7.5, overview: 'Shivudu learns who his father was and why Kattappa killed him, in an epic of betrayal and succession.' },
]

export const GENRES = ['All', ...Array.from(new Set(MOVIES.flatMap((m) => m.genres))).sort()]
export const FEATURED_ID = 438631

// Wikipedia article titles, used as a free, key-less poster source.
export const WIKI = {
  27205: 'Inception', 155: 'The Dark Knight (film)', 157336: 'Interstellar (film)', 872585: 'Oppenheimer (film)',
  496243: 'Parasite (2019 film)', 299534: 'Avengers: Endgame', 438631: 'Dune (2021 film)', 129: 'Spirited Away',
  862: 'Toy Story', 324857: 'Spider-Man: Into the Spider-Verse', 597: 'Titanic (1997 film)', 313369: 'La La Land',
  680: 'Pulp Fiction', 13: 'Forrest Gump', 278: 'The Shawshank Redemption', 475557: 'Joker (2019 film)',
  76341: 'Mad Max: Fury Road', 603: 'The Matrix', 354912: 'Coco (2017 film)', 20453: '3 Idiots',
  360814: 'Dangal (film)', 579974: 'RRR (film)', 19404: 'Dilwale Dulhania Le Jayenge',
  614934: 'K.G.F: Chapter 2', 350312: 'Baahubali 2: The Conclusion',
}
