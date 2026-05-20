import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { ToastProvider } from "./components/Toast";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import MovieDetail from "./pages/MovieDetail";
import SeatSelection from "./pages/SeatSelection";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";
import Transactions from "./pages/Transactions";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Reset from "./pages/Reset";
import "./index.css";

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <BrowserRouter>
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/movie/:id" element={<MovieDetail />} />
                <Route path="/seats/:showtimeId" element={<SeatSelection />} />
                <Route path="/checkout/:showtimeId" element={<Checkout />} />
                <Route path="/confirmation" element={<Confirmation />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/login" element={<Login />} />
                <Route path="/reset" element={<Reset />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AppProvider>
  );
}
