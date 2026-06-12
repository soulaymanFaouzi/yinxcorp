
const API_KEY = "004057a161cd718a5e8b02f5917681d2";
const BASE_URL = "https://api.themoviedb.org/3";

export async function searchMovies(query) {
  const response = await fetch(
    `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=fr-FR`
  );

  const data = await response.json();
  return data.results || [];
}