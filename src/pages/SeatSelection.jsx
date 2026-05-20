import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, MapPin, AlertCircle, Timer } from "lucide-react";
import { useApp } from "../context/AppContext";
import "./SeatSelection.css";

const CATEGORY_COLORS = {
  Regular: { base: "seat-regular", selected: "seat-regular-sel" },
  Premium: { base: "seat-premium", selected: "seat-premium-sel" },
  Recliner: { base: "seat-recliner", selected: "seat-recliner-sel" },
};

function Seat({ seat, selected, onToggle }) {
  const cat = CATEGORY_COLORS[seat.category] || CATEGORY_COLORS.Regular;
  const isBooked = seat.status === "booked";
  const isSelected = selected;

  let cls = "seat ";
  if (isBooked) cls += "seat-booked";
  else if (isSelected) cls += cat.selected;
  else cls += cat.base;

  return (
    <button
      className={cls}
      disabled={isBooked}
      onClick={() => !isBooked && onToggle(seat)}
      title={`${seat.row}${seat.number} — ${seat.category}${isBooked ? " (Booked)" : ""}`}
      aria-label={`Seat ${seat.row}${seat.number}`}
    >
      <span className="seat-label">{seat.row}{seat.number}</span>
    </button>
  );
}

export default function SeatSelection() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const { getSeats, getShowtime, getTheater, getMovie } = useApp();

  const showtime = getShowtime(showtimeId);
  const theater = showtime ? getTheater(showtime.theaterId) : null;
  const movie = showtime ? getMovie(showtime.movieId) : null;
  const seats = getSeats(showtimeId);

  const [selected, setSelected] = useState([]);
  const [timer, setTimer] = useState(10 * 60); // 10 min hold

  const isSelecting = selected.length > 0;

  // Countdown timer
  useEffect(() => {
    if (!isSelecting) { 
      setTimeout(() => setTimer(10 * 60), 0); 
      return; 
    }
    const id = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { 
          setSelected([]); 
          return 10 * 60; 
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isSelecting]);

  const toggleSeat = useCallback((seat) => {
    setSelected((prev) => {
      const exists = prev.find((s) => s.id === seat.id);
      if (exists) return prev.filter((s) => s.id !== seat.id);
      if (prev.length >= 10) return prev; // max 10 seats
      return [...prev, seat];
    });
  }, []);

  if (!showtime || !movie) {
    return (
      <div className="page" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <h2>Showtime not found</h2>
          <button className="btn btn-gold" style={{ marginTop: 20 }} onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    );
  }

  // Group seats by row
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const seatsByRow = {};
  rows.forEach((r) => { seatsByRow[r] = seats.filter((s) => s.row === r); });

  const totalPrice = selected.reduce((sum, s) => sum + showtime.price[s.category], 0);
  const timerStr = `${String(Math.floor(timer / 60)).padStart(2, "0")}:${String(timer % 60).padStart(2, "0")}`;
  const timerCritical = timer < 60;

  const catGroups = [
    { label: "Regular", rows: ["A", "B", "C", "D"], color: "var(--accent-blue)" },
    { label: "Premium", rows: ["E", "F", "G", "H"], color: "#8b5cf6" },
    { label: "Recliner", rows: ["I", "J"], color: "var(--accent-green)" },
  ];

  return (
    <div className="page animate-fade">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        {/* Header */}
        <div className="seat-page-header">
          <div>
            <h1 className="section-title">{movie.title}</h1>
            <div className="seat-meta flex gap-16 wrap" style={{ marginTop: 8 }}>
              <span className="flex gap-8 items-center" style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                <MapPin size={14} /> {theater?.name}, {theater?.location}
              </span>
              <span className="flex gap-8 items-center" style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                <Clock size={14} /> {showtime.date} at {showtime.time}
              </span>
              <span className={`badge ${showtime.format === "IMAX" ? "badge-gold" : showtime.format === "3D" ? "badge-blue" : "badge-grey"}`}>{showtime.format}</span>
            </div>
          </div>
          {selected.length > 0 && (
            <div className={`timer-badge ${timerCritical ? "timer-critical" : ""}`}>
              <Timer size={16} />
              <span>Seat hold expires in {timerStr}</span>
            </div>
          )}
        </div>

        <div className="seat-layout">
          {/* Seat Map */}
          <div className="seat-map-container card">
            {/* Screen */}
            <div className="screen-wrap">
              <div className="screen" />
              <div className="screen-label">SCREEN</div>
            </div>

            {/* Category row labels */}
            {catGroups.map((cat) => (
              <div key={cat.label} className="cat-group">
                <div className="cat-label" style={{ color: cat.color }}>
                  {cat.label} — ₹{showtime.price[cat.label]}
                </div>
                {cat.rows.map((row) => (
                  <div key={row} className="seat-row">
                    <span className="row-label">{row}</span>
                    <div className="seats-in-row">
                      {seatsByRow[row]?.map((seat, idx) => (
                        <div key={seat.id} style={{ display: "contents" }}>
                          {idx === 6 && <div className="seat-aisle-spacer" />}
                          <Seat seat={seat} selected={!!selected.find((s) => s.id === seat.id)} onToggle={toggleSeat} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {/* Legend */}
            <div className="seat-legend">
              <div className="legend-item"><div className="legend-dot seat-regular" /><span>Available</span></div>
              <div className="legend-item"><div className="legend-dot seat-booked" /><span>Booked</span></div>
              <div className="legend-item"><div className="legend-dot seat-regular-sel" /><span>Regular (Selected)</span></div>
              <div className="legend-item"><div className="legend-dot seat-premium-sel" /><span>Premium (Selected)</span></div>
              <div className="legend-item"><div className="legend-dot seat-recliner-sel" /><span>Recliner (Selected)</span></div>
            </div>
          </div>

          {/* Summary Panel */}
          <div className="seat-summary">
            <div className="card" style={{ padding: 24 }}>
              <h3 className="font-display" style={{ marginBottom: 20 }}>Booking <span style={{ color: "var(--gold-400)" }}>Summary</span></h3>

              <div className="summary-row">
                <span style={{ color: "var(--text-muted)" }}>Movie</span>
                <span style={{ fontWeight: 600, textAlign: "right", maxWidth: 160 }}>{movie.title}</span>
              </div>
              <div className="summary-row">
                <span style={{ color: "var(--text-muted)" }}>Date & Time</span>
                <span style={{ fontWeight: 500 }}>{showtime.date} · {showtime.time}</span>
              </div>
              <div className="summary-row">
                <span style={{ color: "var(--text-muted)" }}>Theater</span>
                <span style={{ fontWeight: 500, textAlign: "right", maxWidth: 160 }}>{theater?.name}</span>
              </div>
              <div className="summary-row">
                <span style={{ color: "var(--text-muted)" }}>Format</span>
                <span>{showtime.format}</span>
              </div>

              <div className="divider" />

              <div style={{ marginBottom: 12 }}>
                <div style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: 8 }}>Selected Seats ({selected.length})</div>
                {selected.length === 0 ? (
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>No seats selected</div>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {selected.map((s) => (
                      <span key={s.id} className="seat-chip" onClick={() => toggleSeat(s)}>
                        {s.row}{s.number}
                        <span style={{ fontSize: "0.7rem", opacity: 0.7, marginLeft: 2 }}>×</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {selected.length > 0 && (
                <div className="price-breakdown">
                  {["Regular", "Premium", "Recliner"].map((cat) => {
                    const count = selected.filter((s) => s.category === cat).length;
                    if (!count) return null;
                    return (
                      <div key={cat} className="price-row">
                        <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{cat} × {count}</span>
                        <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>₹{showtime.price[cat] * count}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="divider" />
              <div className="total-row">
                <span style={{ fontWeight: 600 }}>Total</span>
                <span className="total-price">₹{totalPrice}</span>
              </div>

              {selected.length > 10 && (
                <div style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--accent-red)", fontSize: "0.82rem", marginTop: 8 }}>
                  <AlertCircle size={14} /> Max 10 seats per booking
                </div>
              )}

              <button
                className="btn btn-gold"
                style={{ width: "100%", marginTop: 20, justifyContent: "center" }}
                disabled={selected.length === 0}
                onClick={() => navigate(`/checkout/${showtimeId}`, { state: { selectedSeats: selected, totalPrice } })}
              >
                Proceed to Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
