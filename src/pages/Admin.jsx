import React, { useState, useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { 
  Plus, Edit2, Trash2, Eye, ChevronDown, ChevronUp, Search, Filter,
  LayoutDashboard, Film, Calendar, Ticket, MapPin, TrendingUp, Users, DollarSign
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../components/Toast";
import Modal from "../components/Modal";
import { theaters } from "../data/initialData";
import "./Admin.css";

const SIDEBAR_ITEMS = [
  { id: "Dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
  { id: "Movies", label: "Movies", icon: <Film size={20} /> },
  { id: "Showtimes", label: "Showtimes", icon: <Calendar size={20} /> },
  { id: "Bookings", label: "Bookings", icon: <Ticket size={20} /> },
];

const FORMATS = ["2D", "3D", "IMAX"];
const TIMES = ["09:00 AM", "10:00 AM", "11:30 AM", "12:00 PM", "01:00 PM", "02:30 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM", "07:30 PM", "08:00 PM", "08:30 PM", "09:00 PM"];

const BLANK_MOVIE = { id: "", title: "", genre: [], language: "English", format: [], duration: "", rating: "", poster: "", backdrop: "", synopsis: "", director: "", cast: [], releaseDate: "", featured: false };
const BLANK_SHOWTIME = { id: "", movieId: "", theaterId: "", date: "", time: "", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } };

function genId(prefix) { return prefix + Date.now().toString(36); }

export default function Admin() {
  const { state, dispatch } = useApp();
  const addToast = useToast();
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [movieModal, setMovieModal] = useState(null); // null | 'add' | 'edit'
  const [showtimeModal, setShowtimeModal] = useState(false);
  const [movieForm, setMovieForm] = useState(BLANK_MOVIE);
  const [showtimeForm, setShowtimeForm] = useState(BLANK_SHOWTIME);
  const [bookingFilter, setBookingFilter] = useState({ search: "", status: "All" });
  const [expandedBooking, setExpandedBooking] = useState(null);
  const location = useLocation();

  if (!state.user || !state.user.isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ─── ANALYTICS ──────────────────────────────────────────
  const stats = useMemo(() => {
    const totalRevenue = state.bookings.reduce((sum, b) => b.status !== "Cancelled" ? sum + b.totalPrice : sum, 0);
    const totalTickets = state.bookings.reduce((sum, b) => b.status !== "Cancelled" ? sum + (b.seats?.length || 0) : sum, 0);
    return {
      revenue: totalRevenue,
      tickets: totalTickets,
      movies: state.movies.length,
      theaters: theaters.length
    };
  }, [state.bookings, state.movies]);

  // ─── MOVIE CRUD ───────────────────────────────────────────
  const openAddMovie = () => { setMovieForm({ ...BLANK_MOVIE }); setMovieModal("add"); };
  const openEditMovie = (m) => { setMovieForm({ ...m, genre: [...m.genre], format: [...m.format], cast: [...m.cast] }); setMovieModal("edit"); };
  const saveMovie = () => {
    if (!movieForm.title.trim() || !movieForm.director.trim()) { addToast("Title and Director are required.", "error"); return; }
    if (movieModal === "add") {
      dispatch({ type: "ADD_MOVIE", payload: { ...movieForm, id: genId("m"), genre: Array.isArray(movieForm.genre) ? movieForm.genre : movieForm.genre.split(",").map(s => s.trim()), format: movieForm.format.filter(Boolean), cast: Array.isArray(movieForm.cast) ? movieForm.cast : movieForm.cast.split(",").map((s) => s.trim()) } });
      addToast("Movie added!", "success");
    } else {
      dispatch({ type: "UPDATE_MOVIE", payload: { ...movieForm, genre: Array.isArray(movieForm.genre) ? movieForm.genre : movieForm.genre.split(",").map(s => s.trim()), format: movieForm.format.filter(Boolean), cast: Array.isArray(movieForm.cast) ? movieForm.cast : movieForm.cast.split(",").map((s) => s.trim()) } });
      addToast("Movie updated!", "success");
    }
    setMovieModal(null);
  };
  const deleteMovie = (id) => { if (window.confirm("Delete this movie?")) { dispatch({ type: "DELETE_MOVIE", payload: id }); addToast("Movie deleted.", "info"); } };

  // ─── SHOWTIME CRUD ────────────────────────────────────────
  const saveShowtime = () => {
    if (!showtimeForm.movieId || !showtimeForm.theaterId || !showtimeForm.date) { addToast("Fill all required fields.", "error"); return; }
    dispatch({ type: "ADD_SHOWTIME", payload: { ...showtimeForm, id: genId("st") } });
    addToast("Showtime added!", "success");
    setShowtimeModal(false);
    setShowtimeForm(BLANK_SHOWTIME);
  };
  const deleteShowtime = (id) => { if (window.confirm("Delete this showtime?")) { dispatch({ type: "DELETE_SHOWTIME", payload: id }); addToast("Showtime deleted.", "info"); } };

  // ─── BOOKINGS ─────────────────────────────────────────────
  const today = new Date().toISOString().split("T")[0];
  const bookings = state.bookings
    .map((b) => (b.status === "Upcoming" && b.date < today ? { ...b, status: "Completed" } : b))
    .filter((b) => {
      if (bookingFilter.status !== "All" && b.status !== bookingFilter.status) return false;
      if (bookingFilter.search) {
        const q = bookingFilter.search.toLowerCase();
        return b.movieTitle?.toLowerCase().includes(q) || b.id?.toLowerCase().includes(q) || b.user?.name?.toLowerCase().includes(q);
      }
      return true;
    })
    .reverse();

  const mf = (key, val) => setMovieForm((f) => ({ ...f, [key]: val }));
  const toggleArr = (key, val) => setMovieForm((f) => {
    const arr = f[key] || [];
    return { ...f, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] };
  });

  return (
    <div className="admin-layout animate-fade">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">Partner Portal</div>
        </div>
        <nav className="sidebar-nav">
          {SIDEBAR_ITEMS.map((item) => (
            <button 
              key={item.id} 
              className={`sidebar-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">{activeTab}</h1>
            <p className="admin-subtitle">Manage your cinema operations and data</p>
          </div>
          {activeTab === "Movies" && (
            <button className="btn btn-gold btn-sm" onClick={openAddMovie}><Plus size={16} /> Add Movie</button>
          )}
          {activeTab === "Showtimes" && (
            <button className="btn btn-gold btn-sm" onClick={() => setShowtimeModal(true)}><Plus size={16} /> Add Showtime</button>
          )}
        </div>

        {/* ─── DASHBOARD TAB ─── */}
        {activeTab === "Dashboard" && (
          <div className="animate-fade">
            <div className="dashboard-grid">
              <div className="stat-card">
                <div className="stat-icon revenue"><DollarSign size={24} /></div>
                <div className="stat-info">
                  <div className="stat-label">Total Revenue</div>
                  <div className="stat-value">₹{stats.revenue.toLocaleString()}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon bookings"><Ticket size={24} /></div>
                <div className="stat-info">
                  <div className="stat-label">Tickets Sold</div>
                  <div className="stat-value">{stats.tickets}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon movies"><Film size={24} /></div>
                <div className="stat-info">
                  <div className="stat-label">Active Movies</div>
                  <div className="stat-value">{stats.movies}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon theaters"><MapPin size={24} /></div>
                <div className="stat-info">
                  <div className="stat-label">Partner Theaters</div>
                  <div className="stat-value">{stats.theaters}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={20} /> Recent Performance
              </h3>
              <p style={{ color: '#666' }}>Dashboard analytics and visual charts will appear here as more booking data is collected.</p>
            </div>
          </div>
        )}

        {/* ─── MOVIES TAB ─── */}
        {activeTab === "Movies" && (
          <div className="admin-table-wrap card animate-fade">
            <table className="admin-table">
              <thead><tr><th>Poster</th><th>Title</th><th>Genre</th><th>Format</th><th>Rating</th><th>Featured</th><th>Actions</th></tr></thead>
              <tbody>
                {state.movies.map((m) => (
                  <tr key={m.id}>
                    <td><img src={m.poster} alt={m.title} className="table-poster" /></td>
                    <td><div className="table-title">{m.title}</div><div className="table-sub">{m.language} · {m.duration}m</div></td>
                    <td><div className="table-tags" style={{ display: 'flex', gap: 4 }}>{m.genre.map((g) => <span key={g} className="badge badge-blue">{g}</span>)}</div></td>
                    <td><div className="table-tags" style={{ display: 'flex', gap: 4 }}>{m.format.map((f) => <span key={f} className="badge badge-grey">{f}</span>)}</div></td>
                    <td><span className="badge badge-gold">★ {m.rating}</span></td>
                    <td><span className={`badge ${m.featured ? "badge-green" : "badge-grey"}`}>{m.featured ? "Yes" : "No"}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="icon-btn" onClick={() => openEditMovie(m)} title="Edit"><Edit2 size={14} /></button>
                        <button className="icon-btn" style={{ color: "var(--accent-red)" }} onClick={() => deleteMovie(m.id)} title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ─── SHOWTIMES TAB ─── */}
        {activeTab === "Showtimes" && (
          <div className="admin-table-wrap card animate-fade">
            <table className="admin-table">
              <thead><tr><th>Movie</th><th>Theater</th><th>Date</th><th>Time</th><th>Format</th><th>Price (Regular)</th><th>Actions</th></tr></thead>
              <tbody>
                {state.showtimes.map((st) => {
                  const m = state.movies.find((x) => x.id === st.movieId);
                  const t = theaters.find((x) => x.id === st.theaterId);
                  return (
                    <tr key={st.id}>
                      <td><div className="table-title">{m?.title || st.movieId}</div></td>
                      <td><div className="table-sub">{t?.name || st.theaterId}</div></td>
                      <td>{st.date}</td>
                      <td>{st.time}</td>
                      <td><span className={`badge ${st.format === "IMAX" ? "badge-gold" : st.format === "3D" ? "badge-blue" : "badge-grey"}`}>{st.format}</span></td>
                      <td>₹{st.price?.Regular}</td>
                      <td>
                        <button className="icon-btn" style={{ color: "var(--accent-red)" }} onClick={() => deleteShowtime(st.id)}><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ─── BOOKINGS TAB ─── */}
        {activeTab === "Bookings" && (
          <div>
            <div className="admin-booking-filters card" style={{ padding: "14px 20px", marginBottom: 16 }}>
              <div className="search-field" style={{ flex: 1, position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: "#718096" }} />
                <input className="sf-input" placeholder="Search by movie, name, or booking ID…" value={bookingFilter.search} onChange={(e) => setBookingFilter((f) => ({ ...f, search: e.target.value }))} />
              </div>
              <select className="select" style={{ width: "auto" }} value={bookingFilter.status} onChange={(e) => setBookingFilter((f) => ({ ...f, status: e.target.value }))}>
                {["All", "Upcoming", "Completed", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="admin-table-wrap card animate-fade">
              <table className="admin-table">
                <thead><tr><th>Booking ID</th><th>Movie</th><th>Date / Time</th><th>Seats</th><th>User</th><th>Total</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {bookings.map((b) => (
                    <React.Fragment key={b.id}>
                      <tr>
                        <td><span style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{b.id}</span></td>
                        <td><div className="table-title">{b.movieTitle}</div></td>
                        <td><div>{b.date}</div><div className="table-sub">{b.time}</div></td>
                        <td>{b.seats?.length} seats</td>
                        <td><div className="table-title">{b.user?.name}</div><div className="table-sub">{b.user?.email}</div></td>
                        <td><span style={{ color: "var(--gold-400)", fontWeight: 700 }}>₹{b.totalPrice}</span></td>
                        <td><span className={`badge ${b.status === "Upcoming" ? "badge-green" : b.status === "Cancelled" ? "badge-red" : "badge-grey"}`}>{b.status}</span></td>
                        <td>
                          <button className="icon-btn" onClick={() => setExpandedBooking(expandedBooking === b.id ? null : b.id)}>
                            {expandedBooking === b.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>
                        </td>
                      </tr>
                      {expandedBooking === b.id && (
                        <tr className="expanded-row" style={{ backgroundColor: '#f7fafc' }}>
                          <td colSpan={8} style={{ padding: '0 24px' }}>
                            <div className="expanded-details" style={{ padding: '16px 0', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                              <div><strong>Theater:</strong> <div className="table-sub">{b.theater}, {b.theaterLocation}</div></div>
                              <div><strong>Format:</strong> <div className="table-sub">{b.format}</div></div>
                              <div><strong>Seats:</strong> <div className="table-sub">{b.seats?.map((s) => `${s.row}${s.number}(${s.category})`).join(", ")}</div></div>
                              <div><strong>Booked At:</strong> <div className="table-sub">{new Date(b.bookedAt).toLocaleString()}</div></div>
                              <div><strong>Phone:</strong> <div className="table-sub">{b.user?.phone}</div></div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* ─── MODALS (SAME AS BEFORE) ─── */}
      {movieModal && (
        <Modal title={movieModal === "add" ? "Add Movie" : "Edit Movie"} onClose={() => setMovieModal(null)}>
          <div className="movie-form">
            <div className="form-row">
              <div className="form-group"><label>Title *</label><input className="input" value={movieForm.title} onChange={(e) => mf("title", e.target.value)} /></div>
              <div className="form-group"><label>Director *</label><input className="input" value={movieForm.director} onChange={(e) => mf("director", e.target.value)} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Duration (min)</label><input className="input" type="number" value={movieForm.duration} onChange={(e) => mf("duration", +e.target.value)} /></div>
              <div className="form-group"><label>Rating (0–10)</label><input className="input" type="number" step="0.1" value={movieForm.rating} onChange={(e) => mf("rating", +e.target.value)} /></div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Language</label>
                <select className="select" value={movieForm.language} onChange={(e) => mf("language", e.target.value)}>
                  <option>English</option><option>Hindi</option><option>Tamil</option><option>Telugu</option>
                </select>
              </div>
              <div className="form-group">
                <label>Release Date</label>
                <input className="input" type="date" value={movieForm.releaseDate} onChange={(e) => mf("releaseDate", e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Format</label>
              <div className="check-group">
                {FORMATS.map((f) => <label key={f} className="check-label"><input type="checkbox" checked={movieForm.format.includes(f)} onChange={() => toggleArr("format", f)} />{f}</label>)}
              </div>
            </div>
            <div className="form-group">
              <label>Genre (comma-separated)</label>
              <input className="input" value={Array.isArray(movieForm.genre) ? movieForm.genre.join(", ") : movieForm.genre} onChange={(e) => mf("genre", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Cast (comma-separated)</label>
              <input className="input" value={Array.isArray(movieForm.cast) ? movieForm.cast.join(", ") : movieForm.cast} onChange={(e) => mf("cast", e.target.value)} />
            </div>
            <div className="form-group"><label>Poster URL</label><input className="input" value={movieForm.poster} onChange={(e) => mf("poster", e.target.value)} /></div>
            <div className="form-group"><label>Backdrop URL</label><input className="input" value={movieForm.backdrop} onChange={(e) => mf("backdrop", e.target.value)} /></div>
            <div className="form-group"><label>Synopsis</label><textarea className="textarea" rows={3} value={movieForm.synopsis} onChange={(e) => mf("synopsis", e.target.value)} style={{ resize: "vertical" }} /></div>
            <label className="check-label"><input type="checkbox" checked={movieForm.featured} onChange={(e) => mf("featured", e.target.checked)} />Featured on Hero Banner</label>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setMovieModal(null)}>Cancel</button>
              <button className="btn btn-gold btn-sm" onClick={saveMovie}>Save Movie</button>
            </div>
          </div>
        </Modal>
      )}

      {showtimeModal && (
        <Modal title="Add Showtime" onClose={() => setShowtimeModal(false)}>
          <div className="movie-form">
            <div className="form-group">
              <label>Movie *</label>
              <select className="select" value={showtimeForm.movieId} onChange={(e) => setShowtimeForm((f) => ({ ...f, movieId: e.target.value }))}>
                <option value="">Select movie…</option>
                {state.movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Theater *</label>
                <select className="select" value={showtimeForm.theaterId} onChange={(e) => setShowtimeForm((f) => ({ ...f, theaterId: e.target.value }))}>
                  <option value="">Select theater…</option>
                  {theaters.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Format</label>
                <select className="select" value={showtimeForm.format} onChange={(e) => setShowtimeForm((f) => ({ ...f, format: e.target.value }))}>
                  {FORMATS.map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Date *</label><input className="input" type="date" value={showtimeForm.date} onChange={(e) => setShowtimeForm((f) => ({ ...f, date: e.target.value }))} /></div>
              <div className="form-group">
                <label>Time</label>
                <select className="select" value={showtimeForm.time} onChange={(e) => setShowtimeForm((f) => ({ ...f, time: e.target.value }))}>
                  {TIMES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label>Regular Price (₹)</label><input className="input" type="number" value={showtimeForm.price.Regular} onChange={(e) => setShowtimeForm((f) => ({ ...f, price: { ...f.price, Regular: +e.target.value } }))} /></div>
            <div className="form-row">
              <div className="form-group"><label>Premium Price (₹)</label><input className="input" type="number" value={showtimeForm.price.Premium} onChange={(e) => setShowtimeForm((f) => ({ ...f, price: { ...f.price, Premium: +e.target.value } }))} /></div>
              <div className="form-group"><label>Recliner Price (₹)</label><input className="input" type="number" value={showtimeForm.price.Recliner} onChange={(e) => setShowtimeForm((f) => ({ ...f, price: { ...f.price, Recliner: +e.target.value } }))} /></div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowtimeModal(false)}>Cancel</button>
              <button className="btn btn-gold btn-sm" onClick={saveShowtime}>Add Showtime</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
