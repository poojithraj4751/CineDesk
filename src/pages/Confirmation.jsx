import React, { useRef } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { CheckCircle, Download, Home, Ticket, Calendar, MapPin, Clock } from "lucide-react";
import "./Confirmation.css";

// Minimal QR code placeholder using canvas-like SVG
function QRPlaceholder({ bookingId }) {
  const cells = [];
  const seed = bookingId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = (seed * (r + 1) * (c + 1) * 7 + r * 13 + c * 17) % 2;
      cells.push({ r, c, filled: val === 0 });
    }
  }
  // Corner markers
  const corners = [[0, 0], [0, 6], [6, 0]].flatMap(([br, bc]) =>
    [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[1,1]].map(([dr, dc]) => `${br+dr}-${bc+dc}`)
  );

  return (
    <svg viewBox="0 0 90 90" width="120" height="120" className="qr-svg">
      <rect width="90" height="90" fill="white" rx="6" />
      {cells.map(({ r, c, filled }) => {
        const isCorner = corners.includes(`${r}-${c}`);
        const fill = (filled || isCorner) ? "#060810" : "white";
        return <rect key={`${r}-${c}`} x={c * 9 + 9} y={r * 9 + 9} width={8} height={8} fill={fill} rx={1} />;
      })}
    </svg>
  );
}

export default function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const ticketRef = useRef();
  const { booking } = location.state || {};

  if (!booking) {
    return (
      <div className="page" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <h2>No booking information found.</h2>
          <button className="btn btn-gold" style={{ marginTop: 20 }} onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    );
  }

  const handleDownload = () => {
    const content = `
CINEVAULT TICKET
================
Booking ID: ${booking.id}
Movie: ${booking.movieTitle}
Date: ${booking.date}
Time: ${booking.time}
Theater: ${booking.theater}, ${booking.theaterLocation}
Format: ${booking.format}
Seats: ${booking.seats.map((s) => `${s.row}${s.number}(${s.category})`).join(", ")}
Total Paid: ₹${booking.totalPrice}
Booked At: ${new Date(booking.bookedAt).toLocaleString()}
Name: ${booking.user.name}
Email: ${booking.user.email}
Phone: ${booking.user.phone}
================
Enjoy your movie!
    `.trim();
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `CineDesk_${booking.id}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="page animate-fade">
      <div className="container" style={{ paddingTop: 60, paddingBottom: 60, display: "flex", justifyContent: "center" }}>
        <div className="confirmation-wrapper animate-up">
          {/* Success Header */}
          <div className="confirmation-success">
            <div className="success-icon-ring animate-pop">
              <CheckCircle size={40} strokeWidth={2} />
            </div>
            <h1 className="font-display confirmation-title">Booking Confirmed!</h1>
            <p style={{ color: "var(--text-secondary)" }}>Your tickets have been booked successfully.</p>
          </div>

          {/* Ticket */}
          <div className="ticket-card" ref={ticketRef}>
            <div className="ticket-left">
              <img src={booking.moviePoster} alt={booking.movieTitle} className="ticket-poster" />
            </div>
            <div className="ticket-body">
              <div className="ticket-movie-title font-display">{booking.movieTitle}</div>
              <div className="ticket-meta">
                <div className="ticket-meta-item"><Calendar size={13} />{booking.date}</div>
                <div className="ticket-meta-item"><Clock size={13} />{booking.time}</div>
                <div className="ticket-meta-item"><MapPin size={13} />{booking.theater}</div>
                <div className="ticket-meta-item"><Ticket size={13} />{booking.format}</div>
              </div>
              <div className="ticket-divider"><span>Seats</span></div>
              <div className="ticket-seats">
                {booking.seats.map((s) => (
                  <span key={s.id} className="ticket-seat-badge">{s.row}{s.number}</span>
                ))}
              </div>
              <div className="ticket-divider" style={{ marginTop: 12 }}><span>Booking ID</span></div>
              <div className="ticket-id">{booking.id}</div>
              <div className="ticket-price">Total Paid: <strong style={{ color: "var(--gold-400)" }}>₹{booking.totalPrice}</strong></div>
            </div>
            <div className="ticket-qr">
              <QRPlaceholder bookingId={booking.id} />
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 8, textAlign: "center" }}>Scan at theater</div>
            </div>
            {/* Tear line */}
            <div className="ticket-tear-line" />
          </div>

          {/* Actions */}
          <div className="confirmation-actions">
            <button className="btn btn-gold" onClick={handleDownload}>
              <Download size={16} /> Download Ticket
            </button>
            <Link to="/my-bookings" className="btn btn-outline">
              <Ticket size={16} /> My Bookings
            </Link>
            <Link to="/" className="btn btn-ghost">
              <Home size={16} /> Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
