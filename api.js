const API_KEY='cca7f892';

async function request(params, signal) {
  const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&${params}`, { signal });
  if (!response.ok) throw new Error(`OMDb HTTP ${response.status}`);
  return response.json();
}

export async function searchMovies(search, signal) {
  const query = encodeURIComponent(search);
  const first = await request(`s=${query}&page=1`, signal);
  if (first.Response === 'False') {
    if (['Movie not found!', 'Too many results.'].includes(first.Error)) return [];
    throw new Error(first.Error);
  }
  const movies = first.Search;
  if (Number(first.totalResults) <= movies.length || signal?.aborted) return movies;
  const second = await request(`s=${query}&page=2`, signal);
  return movies.concat(second.Search ?? []);
}

export async function fetchDescription(imdbID, signal) {
  const movie = await request(`i=${encodeURIComponent(imdbID)}&plot=full`, signal);
  if (movie.Response === 'False') throw new Error(movie.Error);
  return movie;
}
