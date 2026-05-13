import React from "react";
import { Film } from "lucide-react";
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/logo.jpg" alt="CineDesk" className="footer-logo" />
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} CineDesk. Your premium cinema experience.</p>
        <div className="footer-links">
          <Link to="/" className="footer-link">Movies</Link>
          <Link to="/my-bookings" className="footer-link">My Bookings</Link>
          <Link to="/admin" className="footer-link">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
