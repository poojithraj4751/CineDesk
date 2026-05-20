import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { CreditCard, Tag, User, CheckCircle, Loader2, ShieldCheck, Smartphone, X, QrCode, Building2, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useToast } from "../components/Toast";
import { PROMO_CODES } from "../data/initialData";
import { socket } from "../lib/socket";

const API_URL = "http://localhost:5000/api";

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
    phone: "",
  });
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [status, setStatus] = useState("idle"); // idle, processing, success, failed
  const [errors, setErrors] = useState({});

  // Payment modal state
  const [showPayModal, setShowPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState("upi"); // upi | card | netbanking | wallet
  const [upiId, setUpiId] = useState("");
  const [cardNum, setCardNum] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  useEffect(() => {
    socket.on("paymentStatus", (data) => {
      if (data.status === "success") {
        setStatus("success");
        addToast("Payment successful! Redirecting...", "success");
      } else if (data.status === "failed") {
        setStatus("failed");
        addToast("Payment failed. Please try again.", "error");
      }
    });

    return () => socket.off("paymentStatus");
  }, [addToast]);

  if (!showtime || !movie || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A] text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No booking data found</h2>
          <button className="bg-amber-500 hover:bg-amber-600 px-6 py-2 rounded-full font-semibold transition" onClick={() => navigate("/")}>Back to Home</button>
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

  const handlePayNow = () => {
    if (!validate()) return;
    setShowPayModal(true);
  };

  const handleConfirmPayment = () => {
    // Basic validation per method
    if (payMethod === "upi" && !/\S+@\S+/.test(upiId)) {
      addToast("Please enter a valid UPI ID (e.g. name@upi)", "error");
      return;
    }
    if (payMethod === "card") {
      if (cardNum.replace(/\s/g,"").length < 16) { addToast("Enter a valid 16-digit card number", "error"); return; }
      if (!cardExp || !cardCvv || !cardName) { addToast("Please fill in all card details", "error"); return; }
    }

    setShowPayModal(false);
    setStatus("processing");

    // Simulate payment processing (2.5 second delay)
    setTimeout(() => {
      setStatus("success");
      addToast("Payment successful! Generating your tickets...", "success");

      const booking = {
        id: `BK-${Date.now()}`,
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
        paymentMethod: payMethod.toUpperCase(),
      };
      dispatch({ type: "ADD_BOOKING", payload: { booking, seatIds: selectedSeats.map((s) => s.id), showtimeId } });
      setTimeout(() => navigate("/confirmation", { state: { booking } }), 2000);
    }, 2500);
  };


  return (
    <div className="min-h-screen bg-primary pt-24 pb-12 px-4">
      <div className="container">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-black text-white mb-8 font-display"
        >
          Secure <span className="text-accent underline decoration-2 underline-offset-8">Checkout</span>
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Details Card */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-6">
                <User className="text-accent" size={20} />
                <h3 className="text-xl font-bold text-white">Contact Information</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-slate-400 text-sm font-medium">Full Name</label>
                  <input 
                    className={`w-full bg-primary border ${errors.name ? 'border-red-500' : 'border-slate-700/50'} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent transition`}
                    placeholder="Enter your name" 
                    value={form.name} 
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} 
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-slate-400 text-sm font-medium">Email Address</label>
                  <input 
                    className={`w-full bg-primary border ${errors.email ? 'border-red-500' : 'border-slate-700/50'} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent transition`}
                    type="email" 
                    placeholder="john@example.com" 
                    value={form.email} 
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} 
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-slate-400 text-sm font-medium">Phone Number</label>
                  <div className="relative">
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                      className={`w-full bg-primary border ${errors.phone ? 'border-red-500' : 'border-slate-700/50'} rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-accent transition`}
                      type="tel" 
                      placeholder="9876543210" 
                      value={form.phone} 
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))}
                      maxLength={10}
                    />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
              </div>
            </motion.div>

            {/* Promo Card */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-6">
                <Tag className="text-accent" size={20} />
                <h3 className="text-xl font-bold text-white">Offers & Coupons</h3>
              </div>
              <div className="flex gap-3">
                <input 
                  className="flex-1 bg-primary border border-slate-700/50 rounded-xl px-4 py-3 text-white uppercase focus:outline-none focus:border-accent transition"
                  placeholder="Enter Promo Code" 
                  value={promo} 
                  onChange={(e) => setPromo(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyPromo()} 
                />
                <button 
                  className="bg-slate-800 hover:bg-slate-700 text-white px-6 rounded-xl font-bold transition disabled:opacity-50"
                  onClick={applyPromo}
                  disabled={!!promoApplied}
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-red-500 text-xs mt-2 font-medium">{promoError}</p>}
              {promoApplied && (
                <div className="mt-4 flex items-center gap-2 text-emerald-500 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                  <CheckCircle size={16} />
                  <span className="text-sm font-semibold">Coupon Applied! You saved ₹{discount}</span>
                </div>
              )}
            </motion.div>

            {/* Payment Method Info */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="text-accent" size={20} />
                <h3 className="text-xl font-bold text-white">Payment Method</h3>
              </div>
              <p className="text-slate-400 text-sm mb-6">Choose your preferred secure payment option. Supports UPI, Credit/Debit Cards, Net Banking & Wallets.</p>
              <div className="flex flex-wrap gap-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.png/800px-UPI-Logo.png" alt="UPI" className="h-6 object-contain" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" alt="Visa" className="h-4 object-contain" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" alt="Mastercard" className="h-6 object-contain" />
                <img src="https://razorpay.com/assets/razorpay-glyph.svg" alt="Razorpay" className="h-6 object-contain" />
              </div>
            </motion.div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-1">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl sticky top-24"
            >
              <h3 className="text-xl font-bold text-white mb-6">Booking Summary</h3>
              
              <div className="flex gap-4 mb-6">
                <img src={movie.poster} alt={movie.title} className="w-20 h-28 object-cover rounded-lg shadow-lg" />
                <div className="flex-1">
                  <h4 className="text-white font-bold leading-tight mb-2 line-clamp-2">{movie.title}</h4>
                  <div className="text-xs text-slate-400 flex flex-col gap-1">
                    <span>{showtime.date} · {showtime.time}</span>
                    <span>{theater?.name}</span>
                    <span className="text-accent font-bold">{showtime.format}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-700/50 py-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Tickets ({selectedSeats.length})</span>
                  <span className="text-white font-semibold">₹{basePrice}</span>
                </div>
                {promoApplied && (
                  <div className="flex justify-between text-sm text-emerald-500 font-medium">
                    <span>Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Convenience Fee</span>
                  <span className="text-white font-semibold">₹{convFee}</span>
                </div>
              </div>

              <div className="border-t border-slate-700/50 pt-4 mb-8">
                <div className="flex justify-between items-baseline">
                  <span className="text-white font-bold">Amount Payable</span>
                  <span className="text-2xl font-black text-accent font-display">₹{grandTotal}</span>
                </div>
              </div>

              <button 
                className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-white transition-all ${status === 'processing' ? 'bg-slate-700 cursor-not-allowed' : 'bg-accent hover:bg-accent-hover hover:scale-[1.02]'}`}
                onClick={handlePayNow}
                disabled={status === 'processing'}
              >
                {status === 'processing' ? (
                  <><Loader2 className="animate-spin" size={20} /> Processing...</>
                ) : (
                  <><CreditCard size={20} /> Pay ₹{grandTotal}</>
                )}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                <ShieldCheck size={12} /> 256-bit SSL Secure Booking
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPayModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowPayModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-[#1E293B] border border-slate-700/50 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-700/50">
                <div>
                  <h3 className="text-white font-bold text-lg">Complete Payment</h3>
                  <p className="text-slate-400 text-sm">Amount: <span className="text-amber-400 font-black">₹{grandTotal}</span></p>
                </div>
                <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-white transition p-1">
                  <X size={22} />
                </button>
              </div>

              {/* Payment Method Tabs */}
              <div className="flex border-b border-slate-700/50">
                {[
                  { id: "upi", label: "UPI", icon: <QrCode size={15} /> },
                  { id: "card", label: "Card", icon: <CreditCard size={15} /> },
                  { id: "netbanking", label: "Net Banking", icon: <Building2 size={15} /> },
                  { id: "wallet", label: "Wallet", icon: <Wallet size={15} /> },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPayMethod(m.id)}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-semibold transition-all border-b-2 ${
                      payMethod === m.id
                        ? "border-amber-400 text-amber-400"
                        : "border-transparent text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {m.icon}
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Method Content */}
              <div className="p-6">
                {payMethod === "upi" && (
                  <div className="space-y-4">
                    <label className="text-slate-400 text-sm font-medium block">UPI ID</label>
                    <div className="relative">
                      <QrCode size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        className="w-full bg-[#0F172A] border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition text-sm"
                        placeholder="yourname@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {["@okaxis", "@paytm", "@ybl", "@ibl"].map((suffix) => (
                        <button key={suffix} onClick={() => setUpiId((prev) => prev.split("@")[0] + suffix)}
                          className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-400 hover:text-amber-400 hover:bg-slate-700 border border-slate-700 transition">
                          {suffix}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {payMethod === "card" && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-2">Card Number</label>
                      <input
                        className="w-full bg-[#0F172A] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition text-sm tracking-widest"
                        placeholder="0000  0000  0000  0000"
                        value={cardNum}
                        maxLength={19}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g,"").slice(0,16);
                          setCardNum(v.replace(/(\d{4})/g,"$1 ").trim());
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-2">Card Holder Name</label>
                      <input
                        className="w-full bg-[#0F172A] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition text-sm uppercase"
                        placeholder="NAME AS ON CARD"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-slate-400 text-xs font-medium block mb-2">Expiry</label>
                        <input
                          className="w-full bg-[#0F172A] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition text-sm"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={cardExp}
                          onChange={(e) => {
                            const v = e.target.value.replace(/\D/g,"").slice(0,4);
                            setCardExp(v.length > 2 ? v.slice(0,2)+"/"+v.slice(2) : v);
                          }}
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 text-xs font-medium block mb-2">CVV</label>
                        <input
                          className="w-full bg-[#0F172A] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition text-sm tracking-widest"
                          placeholder="•••"
                          type="password"
                          maxLength={3}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g,"").slice(0,3))}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {payMethod === "netbanking" && (
                  <div className="space-y-3">
                    <label className="text-slate-400 text-sm font-medium block">Select Your Bank</label>
                    <div className="grid grid-cols-2 gap-3">
                      {["SBI","HDFC","ICICI","Axis","Kotak","Yes Bank"].map((bank) => (
                        <button key={bank}
                          className="py-3 px-4 rounded-xl bg-[#0F172A] border border-slate-700 hover:border-amber-400 hover:text-amber-400 text-slate-300 text-sm font-semibold transition text-left"
                          onClick={() => addToast(`${bank} selected. Click Pay to continue.`, "info")}>
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {payMethod === "wallet" && (
                  <div className="space-y-3">
                    <label className="text-slate-400 text-sm font-medium block">Select Wallet</label>
                    <div className="grid grid-cols-2 gap-3">
                      {["Paytm","PhonePe","Google Pay","Amazon Pay"].map((w) => (
                        <button key={w}
                          className="py-3 px-4 rounded-xl bg-[#0F172A] border border-slate-700 hover:border-amber-400 hover:text-amber-400 text-slate-300 text-sm font-semibold transition text-left"
                          onClick={() => addToast(`${w} selected. Click Pay to continue.`, "info")}>
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Pay Button */}
              <div className="px-6 pb-6">
                <button
                  onClick={handleConfirmPayment}
                  className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 text-base shadow-lg shadow-amber-500/20"
                >
                  <ShieldCheck size={20} />
                  Pay Securely ₹{grandTotal}
                </button>
                <p className="text-center text-[10px] text-slate-600 mt-3 uppercase tracking-widest">256-bit SSL encrypted · Safe & Secure</p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {status === 'processing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[110] flex items-center justify-center p-6"
          >
            <div className="text-center">
              <div className="relative mx-auto mb-8 w-24 h-24">
                <div className="absolute inset-0 rounded-full border-4 border-amber-400/20"></div>
                <div className="absolute inset-0 rounded-full border-4 border-t-amber-400 animate-spin"></div>
                <ShieldCheck className="absolute inset-0 m-auto text-amber-400" size={36} />
              </div>
              <h2 className="text-2xl font-black text-white mb-2 font-display">Securing Your Payment</h2>
              <p className="text-slate-400">Please do not refresh or close this window...</p>
            </div>
          </motion.div>
        )}

        {status === 'success' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 bg-primary z-[120] flex items-center justify-center p-6"
          >
            <div className="text-center max-w-sm">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
                className="w-28 h-28 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_60px_rgba(52,211,153,0.3)]"
              >
                <CheckCircle size={56} />
              </motion.div>
              <h2 className="text-3xl font-black text-white mb-4 font-display">Booking Confirmed!</h2>
              <p className="text-slate-400 mb-4">Payment received. Generating your premium tickets...</p>
              <Loader2 className="animate-spin text-amber-400 mx-auto" size={28} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
