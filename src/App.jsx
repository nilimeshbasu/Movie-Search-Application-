import { useEffect, useState } from "react";
import "./App.css";

const API_KEY = "5ad71a82";
const BASE_URL = "https://www.omdbapi.com/";
const FAVORITES_KEY = "omdb_favorite_movies_v1";
const FALLBACK_POSTER =
  "https://via.placeholder.com/300x445/1f1f1f/9ca3af?text=No+Poster";

export default function App() {
  const [query, setQuery] = useState("Avengers");
  const [debouncedQuery, setDebouncedQuery] = useState("Avengers");
  const [year, setYear] = useState("");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [activeTab, setActiveTab] = useState("search");
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 450);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      return;
    }

    const controller = new AbortController();

    async function searchMovies() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          apikey: API_KEY,
          s: debouncedQuery,
          page: String(page),
        });
        if (year.trim()) params.set("y", year.trim());
        if (type !== "all") params.set("type", type);

        const res = await fetch(`${BASE_URL}?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Network error while searching OMDb API");

        const data = await res.json();
        if (data.Response === "False") {
          setMovies([]);
          setTotalResults(0);
          setError(data.Error || "No titles found.");
          return;
        }

        setMovies(data.Search || []);
        setTotalResults(Number(data.totalResults) || 0);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Failed to fetch titles.");
          setMovies([]);
          setTotalResults(0);
        }
      } finally {
        setLoading(false);
      }
    }

    searchMovies();
    return () => controller.abort();
  }, [debouncedQuery, year, type, page]);

  useEffect(() => {
    if (!selectedId) {
      setDetails(null);
      setDetailsError("");
      return;
    }

    const controller = new AbortController();

    async function fetchMovieDetails() {
      try {
        setDetailsLoading(true);
        setDetailsError("");

        const params = new URLSearchParams({
          apikey: API_KEY,
          i: selectedId,
          plot: "full",
        });

        const res = await fetch(`${BASE_URL}?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load title details");

        const data = await res.json();
        if (data.Response === "False") {
          throw new Error(data.Error || "Title details unavailable");
        }
        setDetails(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setDetailsError(err.message || "Could not load details.");
        }
      } finally {
        setDetailsLoading(false);
      }
    }

    fetchMovieDetails();
    return () => controller.abort();
  }, [selectedId]);

  function isFavorite(imdbID) {
    return favorites.some((item) => item.imdbID === imdbID);
  }

  function toggleFavorite(movie) {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.imdbID === movie.imdbID);
      if (exists) {
        return prev.filter((item) => item.imdbID !== movie.imdbID);
      }
      return [
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Type: movie.Type,
          Poster: movie.Poster,
        },
        ...prev,
      ];
    });
  }

  const totalPages = Math.max(1, Math.ceil(totalResults / 10));
  const displayedList = activeTab === "favorites" ? favorites : movies;
  const featuredMovie =
    movies.find((m) => m.Poster && m.Poster !== "N/A") || movies[0] || null;

  return (
    <div className="nf-app">
      <nav className="nf-navbar">
        <div className="nf-nav-left">
          <span
            className="nf-logo"
            onClick={() => {
              setActiveTab("search");
              setSelectedId(null);
            }}
          >
            CINEFLIX
          </span>
          <button
            type="button"
            className={`nf-nav-link ${activeTab === "search" ? "active" : ""}`}
            onClick={() => setActiveTab("search")}
          >
            Browse
          </button>
          <button
            type="button"
            className={`nf-nav-link ${activeTab === "favorites" ? "active" : ""}`}
            onClick={() => setActiveTab("favorites")}
          >
            My List ({favorites.length})
          </button>
        </div>

        {activeTab === "search" && (
          <div className="nf-search-cluster">
            <input
              type="search"
              className="nf-search-input"
              placeholder="Titles, genres, keywords..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="nf-filter-select"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Formats</option>
              <option value="movie">Movies</option>
              <option value="series">TV Series</option>
              <option value="episode">Episodes</option>
            </select>
            <input
              type="text"
              maxLength={4}
              className="nf-year-input"
              placeholder="Year"
              value={year}
              onChange={(e) => {
                setYear(e.target.value.replace(/\D/g, ""));
                setPage(1);
              }}
            />
          </div>
        )}
      </nav>

      {activeTab === "search" && featuredMovie && (
        <header className="nf-hero">
          <div
            className="nf-hero-backdrop"
            style={{
              backgroundImage:
                featuredMovie.Poster && featuredMovie.Poster !== "N/A"
                  ? `url(${featuredMovie.Poster})`
                  : "none",
            }}
          />
          <div className="nf-hero-vignette" />
          <div className="nf-hero-content">
            <span className="nf-badge-top">FEATURED MATCH • {featuredMovie.Type.toUpperCase()}</span>
            <h1 className="nf-hero-title">{featuredMovie.Title}</h1>
            <p className="nf-hero-meta">
              Release Year: <strong>{featuredMovie.Year}</strong> • {totalResults} titles matching{" "}
              <em>&ldquo;{debouncedQuery}&rdquo;</em>
            </p>
            <div className="nf-hero-actions">
              <button
                type="button"
                className="nf-btn-play"
                onClick={() => setSelectedId(featuredMovie.imdbID)}
              >
                ▶ More Info & Ratings
              </button>
              <button
                type="button"
                className="nf-btn-mylist"
                onClick={() => toggleFavorite(featuredMovie)}
              >
                {isFavorite(featuredMovie.imdbID) ? "✓ In My List" : "+ My List"}
              </button>
            </div>
          </div>
        </header>
      )}

      <main className="nf-main">
        <div className="nf-section-header">
          <h2>
            {activeTab === "favorites"
              ? "My List"
              : debouncedQuery
              ? `Results for "${debouncedQuery}"`
              : "Search Titles"}
          </h2>
          {activeTab === "search" && totalResults > 0 && (
            <span className="nf-result-count">{totalResults} titles found</span>
          )}
        </div>

        {activeTab === "search" && loading && (
          <div className="nf-status">
            <div className="nf-spinner" />
            <p>Loading catalog from OMDb...</p>
          </div>
        )}

        {activeTab === "search" && !loading && error && (
          <div className="nf-status">
            <p className="nf-error">{error}</p>
          </div>
        )}

        {activeTab === "favorites" && favorites.length === 0 && (
          <div className="nf-status">
            <p>Your list is empty. Add movies or series from Browse to keep them here.</p>
          </div>
        )}

        {!loading && displayedList.length > 0 && (
          <section className="nf-grid">
            {displayedList.map((movie) => {
              const saved = isFavorite(movie.imdbID);
              const posterSrc =
                movie.Poster && movie.Poster !== "N/A"
                  ? movie.Poster
                  : FALLBACK_POSTER;

              return (
                <article key={movie.imdbID} className="nf-card">
                  <div
                    className="nf-card-poster"
                    onClick={() => setSelectedId(movie.imdbID)}
                  >
                    <img src={posterSrc} alt={movie.Title} loading="lazy" />
                    <div className="nf-card-overlay">
                      <span className="nf-card-type">{movie.Type}</span>
                      <h3 className="nf-card-title">{movie.Title}</h3>
                      <span className="nf-card-year">{movie.Year}</span>
                    </div>
                  </div>

                  <div className="nf-card-footer">
                    <button
                      type="button"
                      className="nf-card-info-btn"
                      onClick={() => setSelectedId(movie.imdbID)}
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      className={`nf-card-save-btn ${saved ? "saved" : ""}`}
                      onClick={() => toggleFavorite(movie)}
                      title={saved ? "Remove from My List" : "Add to My List"}
                    >
                      {saved ? "✓ Saved" : "+ List"}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {activeTab === "search" && !loading && totalResults > 10 && (
          <div className="nf-pagination">
            <button
              type="button"
              className="nf-page-btn"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Previous
            </button>
            <span className="nf-page-indicator">
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <button
              type="button"
              className="nf-page-btn"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next →
            </button>
          </div>
        )}
      </main>

      {(details || detailsLoading || detailsError) && (
        <div
          className="nf-modal-backdrop"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="nf-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="nf-modal-close"
              onClick={() => setSelectedId(null)}
              aria-label="Close modal"
            >
              ✕
            </button>

            {detailsLoading && (
              <div className="nf-status">
                <div className="nf-spinner" />
                <p>Fetching full synopsis & ratings...</p>
              </div>
            )}

            {detailsError && (
              <div className="nf-status">
                <p className="nf-error">{detailsError}</p>
              </div>
            )}

            {details && !detailsLoading && (
              <div className="nf-modal-body">
                <img
                  src={
                    details.Poster && details.Poster !== "N/A"
                      ? details.Poster
                      : FALLBACK_POSTER
                  }
                  alt={details.Title}
                  className="nf-modal-poster"
                />

                <div className="nf-modal-details">
                  <div className="nf-modal-top">
                    <div>
                      <h2>
                        {details.Title} <span>({details.Year})</span>
                      </h2>
                      <p className="nf-modal-sub">
                        <span className="nf-match-tag">IMDb {details.imdbRating}/10</span>
                        <span>{details.Rated}</span>
                        <span>{details.Runtime}</span>
                        <span>{details.Genre}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      className={`nf-btn-mylist ${isFavorite(details.imdbID) ? "active-list" : ""}`}
                      onClick={() => toggleFavorite(details)}
                    >
                      {isFavorite(details.imdbID) ? "✓ In My List" : "+ Add to My List"}
                    </button>
                  </div>

                  <p className="nf-modal-plot">{details.Plot}</p>

                  <div className="nf-modal-credits">
                    <p>
                      <span>Director:</span> {details.Director}
                    </p>
                    <p>
                      <span>Cast:</span> {details.Actors}
                    </p>
                    <p>
                      <span>Votes:</span> {details.imdbVotes}
                    </p>
                  </div>

                  {Array.isArray(details.Ratings) && details.Ratings.length > 0 && (
                    <div className="nf-ratings-section">
                      <h3>Critic & Audience Ratings</h3>
                      <div className="nf-ratings-grid">
                        {details.Ratings.map((rating) => (
                          <div key={rating.Source} className="nf-rating-card">
                            <span className="nf-rating-source">{rating.Source}</span>
                            <strong className="nf-rating-score">{rating.Value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}