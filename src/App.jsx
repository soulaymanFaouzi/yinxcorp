import { useState, useEffect } from "react";
import { searchMovies } from "./services/tmdb";
import { supabase } from "./services/supabase";

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange(star === value ? null : star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="text-xl leading-none transition"
        >
          <span className={(hover || value) >= star ? "text-amber-400" : "text-gray-600"}>
            ★
          </span>
        </button>
      ))}
    </div>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [addedIds, setAddedIds] = useState(new Set());
  const [filter, setFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("search");

  useEffect(() => {
    loadWatchlist();
  }, []);

  async function loadWatchlist() {
    const { data } = await supabase
      .from("watchlist")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) {
      setWatchlist(data);
      setAddedIds(new Set(data.map((m) => m.movie_id)));
    }
  }

  async function handleSearch() {
    if (!query.trim()) return;
    const data = await searchMovies(query);
    setResults(data);
  }

  async function handleAdd(movie) {
    const { error } = await supabase.from("watchlist").insert({
      movie_id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path || null,
      release_year: movie.release_date ? movie.release_date.substring(0, 4) : null,
      status: "a_voir",
    });
    if (!error) loadWatchlist();
  }

  async function handleDelete(id) {
    await supabase.from("watchlist").delete().eq("id", id);
    loadWatchlist();
  }

  async function handleStatus(id, current) {
    const next = current === "vu" ? "a_voir" : "vu";
    await supabase.from("watchlist").update({ status: next }).eq("id", id);
    loadWatchlist();
  }

  async function handleRating(id, rating) {
    await supabase.from("watchlist").update({ rating }).eq("id", id);
    loadWatchlist();
  }

  const filtered =
    filter === "all" ? watchlist : watchlist.filter((m) => m.status === filter);
  const vuCount = watchlist.filter((m) => m.status === "vu").length;
  const aVoirCount = watchlist.filter((m) => m.status === "a_voir").length;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="bg-gray-900 border-b border-gray-800 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-amber-400">🎬 CineList</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("search")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === "search"
                  ? "bg-amber-400 text-gray-950"
                  : "text-gray-400 hover:text-gray-100"
              }`}
            >
              Rechercher
            </button>
            <button
              onClick={() => setActiveTab("watchlist")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === "watchlist"
                  ? "bg-amber-400 text-gray-950"
                  : "text-gray-400 hover:text-gray-100"
              }`}
            >
              Ma liste ({watchlist.length})
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === "search" && (
          <div>
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="Rechercher un film..."
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-400"
              />
              <button
                onClick={handleSearch}
                className="bg-amber-400 text-gray-950 px-6 py-3 rounded-lg font-medium hover:bg-amber-300 transition"
              >
                Rechercher
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {results.map((movie) => (
                <div
                  key={movie.id}
                  className="bg-gray-800 rounded-xl overflow-hidden flex flex-col"
                >
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full aspect-[2/3] object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-[2/3] bg-gray-700 flex items-center justify-center text-4xl">
                      🎬
                    </div>
                  )}
                  <div className="p-3 flex flex-col gap-2 flex-1">
                    <p className="text-sm font-medium text-gray-100 leading-tight line-clamp-2">
                      {movie.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {movie.release_date ? movie.release_date.substring(0, 4) : "—"}
                    </p>
                    <button
                      onClick={() => handleAdd(movie)}
                      disabled={addedIds.has(movie.id)}
                      className={`mt-auto text-xs py-2 rounded-lg font-medium transition ${
                        addedIds.has(movie.id)
                          ? "bg-gray-700 text-gray-500 cursor-default"
                          : "bg-amber-400 text-gray-950 hover:bg-amber-300"
                      }`}
                    >
                      {addedIds.has(movie.id) ? "Ajouté ✓" : "+ Ajouter"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "watchlist" && (
          <div>
            <div className="flex gap-4 mb-6">
              <div className="bg-gray-800 rounded-xl px-5 py-3 text-center">
                <p className="text-2xl font-bold text-amber-400">{watchlist.length}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
              <div className="bg-gray-800 rounded-xl px-5 py-3 text-center">
                <p className="text-2xl font-bold text-green-400">{vuCount}</p>
                <p className="text-xs text-gray-500">Vus</p>
              </div>
              <div className="bg-gray-800 rounded-xl px-5 py-3 text-center">
                <p className="text-2xl font-bold text-blue-400">{aVoirCount}</p>
                <p className="text-xs text-gray-500">À voir</p>
              </div>
            </div>

            <div className="flex gap-2 mb-4">
              {[
                ["all", "Tous"],
                ["a_voir", "À voir"],
                ["vu", "Vus"],
              ].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setFilter(val)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                    filter === val
                      ? "bg-amber-400 text-gray-950"
                      : "bg-gray-800 text-gray-400 hover:text-gray-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <p className="text-gray-500 text-center py-12">
                Aucun film dans cette liste.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {filtered.map((movie) => (
                  <div
                    key={movie.id}
                    className="bg-gray-800 rounded-xl flex gap-4 p-3 items-start"
                  >
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                        alt={movie.title}
                        className="w-14 rounded-lg flex-shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-20 bg-gray-700 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
                        🎬
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-100">{movie.title}</p>
                      <p className="text-xs text-gray-500 mb-2">
                        {movie.release_year || "—"}
                      </p>
                      <StarRating
                        value={movie.rating}
                        onChange={(r) => handleRating(movie.id, r)}
                      />
                    </div>
                    <div className="flex flex-col gap-2 items-end flex-shrink-0">
                      <button
                        onClick={() => handleDelete(movie.id)}
                        className="text-gray-600 hover:text-red-400 transition text-lg leading-none"
                      >
                        ✕
                      </button>
                      <button
                        onClick={() => handleStatus(movie.id, movie.status)}
                        className={`text-xs px-3 py-1 rounded-full font-medium transition ${
                          movie.status === "vu"
                            ? "bg-green-900 text-green-400 hover:bg-green-800"
                            : "bg-blue-900 text-blue-400 hover:bg-blue-800"
                        }`}
                      >
                        {movie.status === "vu" ? "✓ Vu" : "À voir"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
