import { useState } from "react";
import { searchMovies } from "./services/tmdb";

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);

  async function handleSearch() {
    if (!query) return;

    const results = await searchMovies(query);

    console.log("RESULTS:", results); // debug important

    setMovies(results);
  }

  return (
    <div className="min-h-screen bg-slate-100">

      <header className="bg-slate-900 text-white p-6">
        <h1 className="text-3xl font-bold">🎬 CineList</h1>
      </header>

      <main className="p-6 max-w-5xl mx-auto">

        {/* INPUT */}
        <div className="bg-white p-4 rounded shadow">
          <input
            className="w-full border p-2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un film..."
          />

          <button
            onClick={handleSearch}
            className="mt-3 bg-blue-600 text-white px-4 py-2"
          >
            Rechercher
          </button>
        </div>

        {/* RESULTS */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">

          {movies.length === 0 && (
            <p>Aucun film affiché</p>
          )}

          {movies.map((movie) => (
            <div key={movie.id} className="bg-white p-2 shadow">

              {movie.poster_path && (
                <img
                  src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                  alt={movie.title}
                />
              )}

              <h3 className="font-bold">{movie.title}</h3>
              <p>{movie.release_date?.split("-")[0]}</p>

            </div>
          ))}

        </div>

      </main>
    </div>
  );
}

export default App;