import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, ChevronRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import MovieCard from "../components/MovieCard";
import "./Home.css";

const GENRES = ["Action", "Sci-Fi", "Thriller", "Crime", "Fantasy", "Adventure", "Drama", "Mystery", "Romance", "Horror", "Comedy"];
const LANGUAGES = ["English", "Hindi", "Telugu", "Tamil", "Kannada", "Malayalam"];
const FORMATS = ["2D", "3D", "IMAX"];

export default function Home() {
  const { state } = useApp();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [genre, setGenre] = useState("All");
  const [language, setLanguage] = useState("All");
  const [format, setFormat] = useState("All");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);

  const featured = state.movies.filter((m) => m.featured);

  // Auto-rotate hero
  useEffect(() => {
    const id = setInterval(() => setHeroIdx((i) => (i + 1) % featured.length), 5000);
    return () => clearInterval(id);
  }, [featured.length]);

  // Sync search state with URL params
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  const filtered = useMemo(() => {
    return state.movies.filter((m) => {
      const q = search.toLowerCase();
      if (q && !m.title.toLowerCase().includes(q) && !m.genre.some((g) => g.toLowerCase().includes(q))) return false;
      if (genre !== "All" && !m.genre.includes(genre)) return false;
      if (language !== "All" && m.language !== language) return false;
      if (format !== "All" && !m.format.includes(format)) return false;
      return true;
    });
  }, [state.movies, search, genre, language, format]);

  const heroMovie = featured[heroIdx] || state.movies[0];

  const activeFilters = [genre !== "All" && genre, language !== "All" && language, format !== "All" && format].filter(Boolean);
  const clearFilters = () => { setGenre("All"); setLanguage("All"); setFormat("All"); setSearch(""); };

  return (
    <div className="page">
      {/* Hero section code... */}
      {heroMovie && (
        <section className="hero" style={{ "--hero-bg": `url(${heroMovie.backdrop})` }}>
          <div className="hero-overlay" />
          <div className="container hero-content animate-up">
            <div className="hero-tags">
              {heroMovie.genre.map((g) => <span key={g} className="badge badge-gold">{g}</span>)}
              <span className="badge badge-grey">{heroMovie.duration}m</span>
            </div>
            <h1 className="hero-title font-display">{heroMovie.title}</h1>
            <p className="hero-synopsis">{heroMovie.synopsis.substring(0, 180)}…</p>
            <div className="hero-actions">
              <a href={`/movie/${heroMovie.id}`} className="btn btn-gold btn-lg">Book Now <ChevronRight size={18} /></a>
              <a href={`/movie/${heroMovie.id}`} className="btn btn-outline">View Details</a>
            </div>
          </div>
          <div className="hero-dots">
            {featured.map((_, i) => (
              <button key={i} className={`hero-dot ${i === heroIdx ? "active" : ""}`} onClick={() => setHeroIdx(i)} />
            ))}
          </div>
        </section>
      )}

      {/* Filter bar only (Search is now in Navbar) */}
      <section className="section">
        <div className="container">
          <div className="filter-bar-header">
            <div className="filter-info">
              {search && (
                <div className="search-status">
                  Showing results for <span className="search-query">"{search}"</span>
                  <button className="btn-close-search" onClick={() => clearFilters()}><X size={14} /></button>
                </div>
              )}
            </div>
            <button className="btn btn-ghost btn-sm filter-toggle" onClick={() => setFiltersOpen((s) => !s)}>
              <SlidersHorizontal size={16} />
              Advanced Filters
              {activeFilters.length > 0 && <span className="filter-count">{activeFilters.length}</span>}
            </button>
          </div>

          {filtersOpen && (
            <div className="filters-row card animate-fade" style={{ padding: "16px 20px", marginTop: 8 }}>
              <div className="filter-group">
                <label>Genre</label>
                <div className="filter-chips">
                  <button className={`chip ${genre === "All" ? "active" : ""}`} onClick={() => setGenre("All")}>All</button>
                  {GENRES.map((g) => <button key={g} className={`chip ${genre === g ? "active" : ""}`} onClick={() => setGenre(g)}>{g}</button>)}
                </div>
              </div>
              <div className="filter-group">
                <label>Language</label>
                <div className="filter-chips">
                  <button className={`chip ${language === "All" ? "active" : ""}`} onClick={() => setLanguage("All")}>All</button>
                  {LANGUAGES.map((l) => <button key={l} className={`chip ${language === l ? "active" : ""}`} onClick={() => setLanguage(l)}>{l}</button>)}
                </div>
              </div>
              <div className="filter-group">
                <label>Format</label>
                <div className="filter-chips">
                  <button className={`chip ${format === "All" ? "active" : ""}`} onClick={() => setFormat("All")}>All</button>
                  {FORMATS.map((f) => <button key={f} className={`chip ${format === f ? "active" : ""}`} onClick={() => setFormat(f)}>{f}</button>)}
                </div>
              </div>
              {activeFilters.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ alignSelf: "flex-end" }}>
                  <X size={14} /> Clear All
                </button>
              )}
            </div>
          )}

          {/* Active filter chips */}
          {activeFilters.length > 0 && !filtersOpen && (
            <div className="active-chips animate-fade">
              {activeFilters.map((f) => (
                <span key={f} className="badge badge-gold" style={{ gap: 6 }}>
                  {f}
                  <button onClick={() => { if (genre === f) setGenre("All"); if (language === f) setLanguage("All"); if (format === f) setFormat("All"); }} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", display: "flex" }}><X size={11} /></button>
                </span>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}><X size={12} /> Clear</button>
            </div>
          )}

          {/* Movies Carousel */}
          <div className="section-header" style={{ marginTop: 32 }}>
            <div>
              <h2 className="section-title">Recommended <span className="title-accent">Movies</span></h2>
              <p className="section-subtitle">{filtered.length} movies available</p>
            </div>
            <a href="#" className="btn-link" style={{ color: "var(--gold-400)", fontWeight: 600 }}>See All &rsaquo;</a>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state card">
              <Search size={48} style={{ color: "var(--text-muted)", marginBottom: 16 }} />
              <h3>No movies found</h3>
              <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Try adjusting your search or filters.</p>
              <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => { setSearch(""); clearFilters(); }}>Clear Filters</button>
            </div>
          ) : (
            <div className="movies-carousel">
              {filtered.map((movie, i) => (
                <div key={movie.id} style={{ animationDelay: `${i * 0.05}s` }} className="carousel-item animate-up">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
