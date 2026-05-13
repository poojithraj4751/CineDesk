import React, { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, Clock, Globe, Calendar, MapPin, ChevronRight, User, Film } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../components/Toast";
import "./MovieDetail.css";

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="star-input">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          className={`star-btn ${n <= (hovered || value) ? "filled" : ""}`}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
        >★</button>
      ))}
    </div>
  );
}

export default function MovieDetail() {
  const { id } = useParams();
  const { state, dispatch, getShowtimesForMovie, getTheater } = useApp();
  const navigate = useNavigate();
  const addToast = useToast();

  const movie = state.movies.find((m) => m.id === id);
  const showtimes = getShowtimesForMovie(id);
  const reviews = state.reviews[id] || [];

  // Group showtimes by date
  const groupedShowtimes = useMemo(() => {
    const map = {};
    showtimes.forEach((st) => {
      if (!map[st.date]) map[st.date] = [];
      map[st.date].push(st);
    });
    return map;
  }, [showtimes]);

  const sortedDates = Object.keys(groupedShowtimes).sort();

  // Review form
  const [reviewForm, setReviewForm] = useState({ name: "", rating: 0, text: "" });
  const [showReviewForm, setShowReviewForm] = useState(false);

  const submitReview = (e) => {
    e.preventDefault();
    if (!reviewForm.name || !reviewForm.rating || !reviewForm.text) {
      addToast("Please fill in all review fields.", "error");
      return;
    }
    dispatch({ type: "ADD_REVIEW", payload: { movieId: id, review: { ...reviewForm, date: new Date().toISOString() } } });
    setReviewForm({ name: "", rating: 0, text: "" });
    setShowReviewForm(false);
    addToast("Review submitted!", "success");
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : movie?.rating;

  if (!movie) {
    return (
      <div className="page" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <h2>Movie not found</h2>
          <button className="btn btn-gold" style={{ marginTop: 20 }} onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page animate-fade">
      {/* Dark Header Banner */}
      <div className="detail-banner">
        <div className="detail-backdrop" style={{ backgroundImage: `url(${movie.backdrop})` }}>
          <div className="detail-backdrop-overlay" />
        </div>

        <div className="container detail-banner-content">
          <div className="detail-header">
          <div className="detail-poster-wrap">
            <img src={movie.poster} alt={movie.title} className="detail-poster" />
          </div>
          <div className="detail-info animate-up">
            <div className="flex wrap gap-8" style={{ marginBottom: 12 }}>
              {movie.genre.map((g) => <span key={g} className="badge badge-gold">{g}</span>)}
              {movie.format.map((f) => <span key={f} className="badge badge-blue">{f}</span>)}
            </div>
            <h1 className="detail-title">{movie.title}</h1>
            <div className="detail-meta">
              <div className="meta-pill">
                <Star size={14} fill="currentColor" style={{ color: "var(--gold-400)" }} />
                <strong style={{ color: "var(--gold-400)" }}>{avgRating}</strong>
                <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>({reviews.length + 1})</span>
              </div>
              <div className="meta-pill"><Clock size={14} />{movie.duration} min</div>
              <div className="meta-pill"><Globe size={14} />{movie.language}</div>
            </div>
            <p className="detail-synopsis">{movie.synopsis}</p>
            <div className="detail-credits">
              <div className="credit-item">
                <span className="credit-label">Director</span>
                <span className="credit-value">{movie.director}</span>
              </div>
              <div className="credit-item">
                <span className="credit-label">Cast</span>
                <span className="credit-value">{movie.cast.join(", ")}</span>
              </div>
              <div className="credit-item">
                <span className="credit-label">Release</span>
                <span className="credit-value">{new Date(movie.releaseDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>

        {/* Showtimes */}
        <div className="showtimes-section">
          <h2 className="section-title" style={{ marginBottom: 24 }}>Available <span className="title-accent">Showtimes</span></h2>
          {sortedDates.length === 0 ? (
            <div className="card" style={{ padding: 32, textAlign: "center", color: "var(--text-secondary)" }}>
              No showtimes available for this movie.
            </div>
          ) : (
            sortedDates.map((date) => {
              const d = new Date(date);
              const isToday = new Date().toISOString().split("T")[0] === date;
              return (
                <div key={date} className="showtime-date-group">
                  <div className="showtime-date-label">
                    <Calendar size={15} />
                    <span>{isToday ? "Today — " : ""}{d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span>
                  </div>
                  <div className="showtime-cards">
                    {groupedShowtimes[date].map((st) => {
                      const theater = getTheater(st.theaterId);
                      return (
                        <div key={st.id} className="showtime-card card">
                          <div className="showtime-venue">
                            <MapPin size={13} />
                            <div>
                              <div className="showtime-theater">{theater?.name}</div>
                              <div className="showtime-location">{theater?.location}</div>
                            </div>
                          </div>
                          <div className="showtime-time">{st.time}</div>
                          <div className="showtime-format-badge">
                            <span className={`badge ${st.format === "IMAX" ? "badge-gold" : st.format === "3D" ? "badge-blue" : "badge-grey"}`}>{st.format}</span>
                          </div>
                          <div className="showtime-price">from ₹{Math.min(...Object.values(st.price))}</div>
                          <button className="btn btn-gold btn-sm" onClick={() => navigate(`/seats/${st.id}`)}>
                            Book <ChevronRight size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="divider" />

        {/* Reviews */}
        <div className="reviews-section">
          <div className="section-header">
            <h2 className="section-title">Reviews <span className="title-accent">& Ratings</span></h2>
            <button className="btn btn-outline btn-sm" onClick={() => setShowReviewForm((s) => !s)}>
              {showReviewForm ? "Cancel" : "+ Add Review"}
            </button>
          </div>

          {showReviewForm && (
            <form className="review-form card animate-up" onSubmit={submitReview} style={{ padding: 24, marginBottom: 24 }}>
              <div className="form-row">
                <div className="form-group">
                  <label>Your Name</label>
                  <input className="input" placeholder="e.g. John Doe" value={reviewForm.name} onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Rating</label>
                  <StarRating value={reviewForm.rating} onChange={(r) => setReviewForm((f) => ({ ...f, rating: r }))} />
                </div>
              </div>
              <div className="form-group">
                <label>Your Review</label>
                <textarea className="textarea" rows={3} placeholder="Share your thoughts…" value={reviewForm.text} onChange={(e) => setReviewForm((f) => ({ ...f, text: e.target.value }))} style={{ resize: "vertical" }} />
              </div>
              <button type="submit" className="btn btn-gold btn-sm" style={{ alignSelf: "flex-start" }}>Submit Review</button>
            </form>
          )}

          {reviews.length === 0 ? (
            <div className="card" style={{ padding: 32, textAlign: "center", color: "var(--text-secondary)" }}>
              <Star size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p>No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            <div className="reviews-list">
              {reviews.map((r, i) => (
                <div key={i} className="review-card card animate-up" style={{ padding: 20 }}>
                  <div className="review-header">
                    <div className="review-avatar">
                      <User size={16} />
                    </div>
                    <div>
                      <div className="review-name">{r.name}</div>
                      <div className="review-date">{new Date(r.date).toLocaleDateString()}</div>
                    </div>
                    <div className="review-stars ml-auto">
                      {"★".repeat(r.rating)}<span style={{ color: "var(--text-muted)" }}>{"★".repeat(5 - r.rating)}</span>
                    </div>
                  </div>
                  <p className="review-text">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
