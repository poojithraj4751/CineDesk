import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Film, Ticket, User, LayoutDashboard, Menu, X, Search, LogOut, Activity, CreditCard } from "lucide-react";
import { useApp } from "../context/AppContext";
import "./Navbar.css";

export default function Navbar() {
  const { state, dispatch } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      const query = searchVal.trim().toLowerCase();
      // Look for a perfect match in titles
      const match = state.movies.find(m => m.title.toLowerCase() === query);
      
      if (match) {
        navigate(`/movie/${match.id}`);
      } else {
        navigate(`/?search=${encodeURIComponent(searchVal.trim())}`);
      }
      
      setSearchOpen(false);
      setSearchVal("");
      setMobileOpen(false);
    }
  };

  const baseLinks = [{ to: "/", label: "Movies", icon: <Film size={16} /> }];
  const authLinks = state.user ? [
    { to: "/my-bookings", label: "My Bookings", icon: <Ticket size={16} /> },
    { to: "/transactions", label: "Payments", icon: <CreditCard size={16} /> },
    ...(state.user.isAdmin ? [
      { to: "/admin", label: "Admin", icon: <LayoutDashboard size={16} /> },
      { to: "/admin-dashboard", label: "Analytics", icon: <Activity size={16} /> }
    ] : []),
  ] : [];

  const navLinks = [...baseLinks, ...authLinks];

  return (
    <nav className="navbar glass">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <img src="/logo.jpg" alt="CineDesk" className="brand-logo" />
        </Link>

        <div className="navbar-search desktop-only">
          <form onSubmit={handleSearch} className="nav-search-form">
            <Search size={16} className="nav-search-icon" />
            <input 
              className="nav-search-input" 
              placeholder="Search for Movies, Events, Plays, Sports and Activities" 
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
            />
          </form>
        </div>

        <div className="navbar-links desktop-only">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} className="nav-link">
              {l.icon} {l.label}
            </Link>
          ))}
          {state.user ? (
            <div className="user-profile-nav">
              <div className="user-avatar-circle">
                <User size={18} />
              </div>
              <div className="user-info-text desktop-only">
                <span className="user-name">{state.user.name}</span>
                <span className="user-role">{state.user.isAdmin ? "Partner" : "Member"}</span>
              </div>
              <button className="logout-btn" onClick={handleLogout} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="navbar-actions" style={{ marginLeft: 8 }}>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/login" className="btn btn-gold btn-sm">Sign Up</Link>
            </div>
          )}
        </div>

        <div className="navbar-actions">
          <button className="icon-btn mobile-only" onClick={() => setMobileOpen((s) => !s)} aria-label="Menu">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Search Bar (Mobile Only) */}
      {searchOpen && (
        <div className="search-bar-wrapper animate-fade">
          <div className="container">
            <form onSubmit={handleSearch} className="search-form">
              <Search size={18} className="search-icon" />
              <input
                autoFocus
                className="search-input"
                placeholder="Search movies, genres…"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
              />
              <button type="submit" className="btn btn-gold btn-sm">Search</button>
              <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)}><X size={18} /></button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mobile-menu glass animate-slide-down">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
              {l.icon} {l.label}
            </Link>
          ))}
          {state.user ? (
            <button className="mobile-nav-link" style={{ background: "transparent", border: "none", width: "100%", textAlign: "left" }} onClick={() => { handleLogout(); setMobileOpen(false); }}>
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
              <Link to="/login" state={{ isSignup: false }} className="btn btn-ghost btn-sm" onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link to="/login" state={{ isSignup: true }} className="btn btn-gold btn-sm" onClick={() => setMobileOpen(false)}>Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
