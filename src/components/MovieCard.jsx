import React from "react";
import { Link } from "react-router-dom";
import { Star, Clock, Globe, Maximize } from "lucide-react";
import "./MovieCard.css";

export default function MovieCard({ movie }) {
  const { id, title, genre, language, format, duration, rating, poster } = movie;

  const formatBadgeClass = {
    IMAX: "badge-gold",
    "3D": "badge-blue",
    "2D": "badge-grey",
  };

  return (
    <Link to={`/movie/${id}`} className="movie-card card">
      <div className="movie-card-poster-wrap">
        <img src={poster} alt={title} className="movie-card-poster" loading="lazy" />
        <div className="movie-card-overlay">
          <span className="btn btn-gold btn-sm">Book Now</span>
        </div>
        <div className="movie-card-formats">
          {format.map((f) => (
            <span key={f} className={`badge ${formatBadgeClass[f] || "badge-grey"}`}>{f}</span>
          ))}
        </div>
        <div className="movie-card-rating">
          <Star size={12} fill="currentColor" />
          <span>{rating}</span>
        </div>
      </div>
      <div className="movie-card-body">
        <h3 className="movie-card-title">{title}</h3>
        <div className="movie-card-meta">
          <span className="meta-item"><Globe size={12} />{language}</span>
          <span className="meta-item"><Clock size={12} />{duration}m</span>
        </div>
        <div className="movie-card-genres">
          {genre.slice(0, 2).map((g) => (
            <span key={g} className="genre-tag">{g}</span>
          ))}
        </div>
      </div>
    </Link>
  );
}
