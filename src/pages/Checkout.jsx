import { useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { CreditCard, Tag, User, CheckCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../components/Toast";
import { PROMO_CODES } from "../data/initialData";
import "./Checkout.css";

function generateBookingId() {
  return "CV" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

export default function Checkout() {
  const { showtimeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, dispatch, getShowtime, getTheater, getMovie } = useApp();
  const addToast = useToast();

  const { selectedSeats = [], totalPrice: basePrice = 0 } = location.state || {};

  const showtime = getShowtime(showtimeId);
  const theater = showtime ? getTheater(showtime.theaterId) : null;
  const movie = showtime ? getMovie(showtime.movieId) : null;

  const [form, setForm] = useState({ 
    name: state.user?.name || "", 
    email: state.user?.email || "", 
    phone: "" 
  });
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [paying, setPaying] = useState(false);
  const [errors, setErrors] = useState({});

  if (!showtime || !movie || selectedSeats.length === 0) {
    return (
      <div className="page" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <h2>No booking data found</h2>
          <button className="btn btn-gold" style={{ marginTop: 20 }} onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    );
  }

  const discount = promoApplied ? Math.floor(basePrice * promoApplied / 100) : 0;
  const finalPrice = basePrice - discount;
  const convFee = Math.floor(finalPrice * 0.02);
  const grandTotal = finalPrice + convFee;

  const applyPromo = () => {
    const code = promo.toUpperCase().trim();
    if (PROMO_CODES[code]) {
      setPromoApplied(PROMO_CODES[code]);
      setPromoError("");
      addToast(`Promo applied! ${PROMO_CODES[code]}% off.`, "success");
    } else {
      setPromoError("Invalid promo code.");
      setPromoApplied(null);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Valid email required";
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) e.phone = "10-digit phone required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = async () => {
    if (!validate()) return;
    setPaying(true);
    await new Promise((r) => setTimeout(r, 2000)); // Simulate payment
    const bookingId = generateBookingId();
    const booking = {
      id: bookingId,
      showtimeId,
      movieId: movie.id,
      movieTitle: movie.title,
      moviePoster: movie.poster,
      theater: theater?.name,
      theaterLocation: theater?.location,
      date: showtime.date,
      time: showtime.time,
      format: showtime.format,
      seats: selectedSeats,
      totalPrice: grandTotal,
      status: "Upcoming",
      bookedAt: new Date().toISOString(),
      user: form,
      userId: state.user?.uid || "guest", // Link booking to user
    };
    dispatch({ type: "ADD_BOOKING", payload: { booking, seatIds: selectedSeats.map((s) => s.id), showtimeId } });
    navigate("/confirmation", { state: { booking } });
  };

  return (
    <div className="page animate-fade">
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <h1 className="section-title" style={{ marginBottom: 32 }}>Complete Your <span className="title-accent">Booking</span></h1>

        <div className="checkout-grid">
          {/* Left: Form */}
          <div className="checkout-form-panel">
            {/* User Details */}
            <div className="card checkout-card">
              <div className="checkout-card-header">
                <User size={18} style={{ color: "var(--gold-400)" }} />
                <h3>Your Details</h3>
              </div>
              <div className="form-group">
                <label>Full Name *</label>
                <input className={`input ${errors.name ? "input-error" : ""}`} placeholder="John Doe" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email Address *</label>
                  <input className={`input ${errors.email ? "input-error" : ""}`} type="email" placeholder="john@example.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input className={`input ${errors.phone ? "input-error" : ""}`} type="tel" placeholder="10-digit number" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
              </div>
            </div>

            {/* Promo Code */}
            <div className="card checkout-card">
              <div className="checkout-card-header">
                <Tag size={18} style={{ color: "var(--gold-400)" }} />
                <h3>Promo Code</h3>
              </div>
              <div className="promo-row">
                <input className="input" placeholder="Enter promo code (CINE10, GOLD20, FIRST50)" value={promo} onChange={(e) => setPromo(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyPromo()} />
                <button className="btn btn-outline btn-sm" onClick={applyPromo} disabled={!!promoApplied}>Apply</button>
              </div>
              {promoError && <span className="field-error" style={{ marginTop: 4 }}>{promoError}</span>}
              {promoApplied && (
                <div className="promo-success">
                  <CheckCircle size={14} /> {promoApplied}% discount applied! You save ₹{discount}
                </div>
              )}
              <div className="promo-hints">Available codes: <strong>CINE10</strong>, <strong>GOLD20</strong>, <strong>FIRST50</strong></div>
            </div>

            {/* Payment */}
            <div className="card checkout-card">
              <div className="checkout-card-header">
                <CreditCard size={18} style={{ color: "var(--gold-400)" }} />
                <h3>Payment (Simulated)</h3>
              </div>
              <div className="payment-sim">
                <div className="sim-card">
                  <div className="sim-chip" />
                  <div className="sim-number">•••• •••• •••• 4242</div>
                  <div className="sim-name">DEMO CARD</div>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 12 }}>Payment is simulated. No real transaction will occur.</p>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="order-summary card">
            <h3 className="font-display" style={{ marginBottom: 20, fontSize: "1.2rem" }}>Order <span style={{ color: "var(--gold-400)" }}>Summary</span></h3>
            <img src={movie.poster} alt={movie.title} className="summary-poster" />
            <div className="summary-movie-title font-display">{movie.title}</div>
            <div className="summary-meta">
              <span>{showtime.date}</span><span>·</span><span>{showtime.time}</span>
            </div>
            <div className="summary-meta" style={{ marginTop: 4 }}>
              <span>{theater?.name}</span><span>·</span><span>{showtime.format}</span>
            </div>

            <div className="divider" />

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 8 }}>Seats</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {selectedSeats.map((s) => (
                  <span key={s.id} className="seat-chip-sm">{s.row}{s.number} <span style={{ opacity: 0.6, fontSize: "0.7rem" }}>({s.category})</span></span>
                ))}
              </div>
            </div>

            <div className="divider" />

            <div className="price-line"><span>Subtotal</span><span>₹{basePrice}</span></div>
            {promoApplied && <div className="price-line promo-line"><span>Promo ({promoApplied}%)</span><span>−₹{discount}</span></div>}
            <div className="price-line"><span>Convenience fee (2%)</span><span>₹{convFee}</span></div>
            <div className="divider" />
            <div className="price-line grand-total"><span>Grand Total</span><span>₹{grandTotal}</span></div>

            <button
              className="btn btn-gold"
              style={{ width: "100%", justifyContent: "center", marginTop: 24, gap: 10 }}
              onClick={handlePay}
              disabled={paying}
            >
              {paying ? (
                <><span className="spinner" />Processing…</>
              ) : (
                <><CreditCard size={18} />Pay ₹{grandTotal}</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
