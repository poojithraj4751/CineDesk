import { useState } from "react";
import { useNavigate, Navigate, useLocation } from "react-router-dom";
import { Ticket, Calendar, MapPin, Clock, Film, XCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../components/Toast";
import Modal from "../components/Modal";
import "./MyBookings.css";

const STATUS_BADGE = {
  Upcoming: "badge-green",
  Completed: "badge-grey",
  Cancelled: "badge-red",
};

export default function MyBookings() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const addToast = useToast();
  const [filter, setFilter] = useState("All");
  const [cancelTarget, setCancelTarget] = useState(null);

  if (!state.user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const statuses = ["All", "Upcoming", "Completed", "Cancelled"];

  // Filter bookings for the current user and mark past ones as Completed
  const today = new Date().toISOString().split("T")[0];
  const bookings = state.bookings
    .filter((b) => b.userId === state.user.uid) // Only show current user's bookings
    .map((b) => (b.status === "Upcoming" && b.date < today ? { ...b, status: "Completed" } : b))
    .reverse(); // newest first

  const filtered = filter === "All" ? bookings : bookings.filter((b) => b.status === filter);

  const handleCancel = () => {
    dispatch({ type: "CANCEL_BOOKING", payload: { bookingId: cancelTarget.id } });
    addToast("Booking cancelled successfully.", "success");
    setCancelTarget(null);
  };

  return (
    <div className="page animate-fade">
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div className="section-header">
          <div>
            <h1 className="section-title">My <span className="title-accent">Bookings</span></h1>
            <p className="section-subtitle">{bookings.length} total bookings</p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="tabs" style={{ marginBottom: 28 }}>
          {statuses.map((s) => (
            <button key={s} className={`tab ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)}>
              {s}
              {s !== "All" && (
                <span className="tab-count">{bookings.filter((b) => b.status === s).length}</span>
              )}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state card" style={{ padding: 60 }}>
            <Ticket size={48} style={{ color: "var(--text-muted)", marginBottom: 16 }} />
            <h3>No {filter !== "All" ? filter.toLowerCase() : ""} bookings</h3>
            <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>
              {filter === "All" ? "You haven't booked any tickets yet." : `No ${filter.toLowerCase()} bookings found.`}
            </p>
            <button className="btn btn-gold" style={{ marginTop: 20 }} onClick={() => navigate("/")}>
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="bookings-list">
            {filtered.map((booking, i) => (
              <div key={booking.id} className="booking-card card animate-up" style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="booking-poster-wrap">
                  <img src={booking.moviePoster} alt={booking.movieTitle} className="booking-poster" />
                </div>
                <div className="booking-info">
                  <div className="booking-top">
                    <div>
                      <h3 className="booking-movie-title font-display">{booking.movieTitle}</h3>
                      <div className="booking-meta">
                        <span><Calendar size={13} />{booking.date}</span>
                        <span><Clock size={13} />{booking.time}</span>
                        <span><MapPin size={13} />{booking.theater}</span>
                        <span><Film size={13} />{booking.format}</span>
                      </div>
                    </div>
                    <span className={`badge ${STATUS_BADGE[booking.status]}`}>{booking.status}</span>
                  </div>

                  <div className="booking-divider" />

                  <div className="booking-seats-row">
                    <div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 6 }}>Seats</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {booking.seats.map((s) => (
                          <span key={s.id} className="booking-seat-tag">{s.row}{s.number} <span style={{ opacity: 0.6, fontSize: "0.7rem" }}>({s.category})</span></span>
                        ))}
                      </div>
                    </div>
                    <div className="booking-price-col">
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 4 }}>Total Paid</div>
                      <div className="booking-total">₹{booking.totalPrice}</div>
                    </div>
                  </div>

                  <div className="booking-footer">
                    <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontFamily: "monospace" }}>
                      ID: {booking.id}
                    </span>
                    <div style={{ display: "flex", gap: 10 }}>
                      {booking.status === "Upcoming" && (
                        <button className="btn btn-danger btn-sm" onClick={() => setCancelTarget(booking)}>
                          <XCircle size={14} /> Cancel
                        </button>
                      )}
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/movie/${booking.movieId}`)}>
                        <Film size={14} /> View Movie
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        {cancelTarget && (
          <Modal title="Cancel Booking" onClose={() => setCancelTarget(null)}>
            <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>
              Are you sure you want to cancel your booking for <strong>{cancelTarget.movieTitle}</strong> on {cancelTarget.date} at {cancelTarget.time}?
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setCancelTarget(null)}>Keep Booking</button>
              <button className="btn btn-danger btn-sm" onClick={handleCancel}>Yes, Cancel</button>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
