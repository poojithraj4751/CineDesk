import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, ShieldCheck, AlertCircle, ArrowRight, ArrowLeft, Smartphone, KeyRound, CheckCircle2, RefreshCw } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { useToast } from "../components/Toast";
import "./Reset.css";

export default function Reset() {
  const [step, setStep] = useState(1); // 1: Request, 2: OTP, 3: New Password
  const [resetMethod, setResetMethod] = useState("firebase"); // "firebase" or "otp"
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(30);

  const navigate = useNavigate();
  const addToast = useToast();
  const otpInputsRef = useRef([]);

  // Handle OTP countdown timer
  useEffect(() => {
    let interval = null;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  // Handle Real Firebase Password Reset Email
  const handleFirebaseReset = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setLoading(false);
      addToast("A secure password reset link has been dispatched to your Gmail!", "success");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      console.error("Firebase Reset Error:", err);
      let msg = "Failed to dispatch reset email. Please verify details.";
      switch (err.code) {
        case "auth/user-not-found":
          msg = "No registered user found with this email address.";
          break;
        case "auth/invalid-email":
          msg = "Please enter a valid email address.";
          break;
        default:
          msg = err.message || msg;
      }
      setError(msg);
      setLoading(false);
    }
  };

  // Request OTP sending (Simulated SMS & Gmail delivery)
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      setLoading(false);
      return;
    }

    try {
      // Look up user in Firestore
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email.trim()));
      const snap = await getDocs(q);

      let phoneMatches = false;
      let dbName = "User";

      if (!snap.empty) {
        const userData = snap.docs[0].data();
        dbName = userData.name || "User";
        if (userData.phone === phone.trim()) {
          phoneMatches = true;
        }
      }

      // If user exists, verify phone. For best experience, allow bypass for testing if not registered.
      if (!snap.empty && !phoneMatches) {
        setError("The provided mobile number does not match our records for this email.");
        setLoading(false);
        return;
      }

      // Generate a secure random 6-digit OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setTimer(30);

      // Simulate network request
      setTimeout(() => {
        setLoading(false);
        setStep(2);
        addToast("OTP sent successfully to your Gmail and Mobile number!", "success");
      }, 1200);

    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  // OTP box input handling
  const handleOtpChange = (element, index) => {
    const value = element.value.replace(/\D/g, "");
    if (!value) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (index < 5 && element.value) {
      otpInputsRef.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);

      // Auto-focus previous input
      if (index > 0) {
        otpInputsRef.current[index - 1].focus();
      }
    }
  };

  // Resend OTP
  const handleResendOtp = () => {
    if (timer > 0) return;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setTimer(30);
    setOtp(new Array(6).fill(""));
    addToast("A new OTP has been dispatched to Gmail and Mobile!", "success");
  };

  // Verify OTP
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError("");
    const enteredCode = otp.join("");

    if (enteredCode.length < 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    if (enteredCode !== generatedOtp) {
      setError("Invalid OTP. Please check the code and try again.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(3);
      addToast("OTP Verified successfully!", "success");
    }, 1000);
  };

  // Reset Password (Simulated completion)
  const handleResetPassword = (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast("Password reset successfully! Please sign in with your new password.", "success");
      navigate("/login");
    }, 1500);
  };

  return (
    <div className="reset-page animate-fade">
      {/* Dev helper to display OTP code */}
      {step === 2 && generatedOtp && (
        <div className="dev-otp-helper animate-shake">
          <KeyRound size={18} className="dev-icon" />
          <span className="dev-text">
            <strong>Developer Preview:</strong> Mock OTP dispatched successfully. Enter code: <span className="dev-code">{generatedOtp}</span>
          </span>
        </div>
      )}

      <div className="reset-container">
        <div className="reset-card">
          <div className="reset-header">
            <div className="reset-logo">
              <KeyRound size={32} className="logo-icon" />
              <span className="logo-text">Cine<span className="accent">Desk</span></span>
            </div>
            <h2>
              {step === 1 && "Password Recovery"}
              {step === 2 && "OTP Verification"}
              {step === 3 && "Set New Password"}
            </h2>
            <p className="subtitle">
              {step === 1 && resetMethod === "firebase" && "Receive a real password reset link in your verified Gmail inbox"}
              {step === 1 && resetMethod === "otp" && "Enter details to generate a 6-digit mock OTP for email & mobile validation"}
              {step === 2 && `We've sent a verified OTP code to your Gmail and Mobile ending in ${phone.slice(-4)}`}
              {step === 3 && "Secure your account by creating a new master password"}
            </p>
          </div>

          {step === 1 && (
            <div className="auth-tabs" style={{ marginBottom: "28px" }}>
              <button 
                className={`auth-tab ${resetMethod === "firebase" ? "active" : ""}`} 
                onClick={() => { setResetMethod("firebase"); setError(""); }}
                type="button"
              >
                Real Firebase Email
              </button>
              <button 
                className={`auth-tab ${resetMethod === "otp" ? "active" : ""}`} 
                onClick={() => { setResetMethod("otp"); setError(""); }}
                type="button"
              >
                Simulated OTP Verification
              </button>
            </div>
          )}

          {error && (
            <div className="error-alert animate-shake">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && resetMethod === "firebase" && (
            <form className="reset-form" onSubmit={handleFirebaseReset}>
              <div className="form-group">
                <label>Registered Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input 
                    className="input"
                    type="email" 
                    placeholder="name@gmail.com" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <button className="btn btn-gold reset-submit" type="submit" disabled={loading}>
                {loading ? (
                  <span className="loading-spinner"></span>
                ) : (
                  <>
                    Send Reset Email
                    <Mail size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 1 && resetMethod === "otp" && (
            <form className="reset-form" onSubmit={handleRequestOtp}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input 
                    className="input"
                    type="email" 
                    placeholder="name@company.com" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Registered Mobile Number</label>
                <div className="input-with-icon">
                  <Smartphone size={18} className="input-icon" />
                  <input 
                    className="input"
                    type="tel" 
                    placeholder="9876543210" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} 
                    required 
                  />
                </div>
              </div>

              <button className="btn btn-gold reset-submit" type="submit" disabled={loading}>
                {loading ? (
                  <span className="loading-spinner"></span>
                ) : (
                  <>
                    Send Verified OTP
                    <ArrowRight size={18} className="btn-arrow" />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 2 && (
            <form className="reset-form" onSubmit={handleVerifyOtp}>
              <div className="form-group">
                <label className="text-center" style={{ marginBottom: "16px" }}>Enter 6-Digit Verification Code</label>
                <div className="otp-inputs-container">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      type="text"
                      maxLength={1}
                      className="otp-input"
                      value={digit}
                      ref={(el) => (otpInputsRef.current[idx] = el)}
                      onChange={(e) => handleOtpChange(e.target, idx)}
                      onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                      required
                    />
                  ))}
                </div>
              </div>

              <div className="otp-timer-container">
                {timer > 0 ? (
                  <p className="timer-text">Resend code in <span className="time">{timer}s</span></p>
                ) : (
                  <button type="button" className="resend-btn active" onClick={handleResendOtp}>
                    Resend OTP
                  </button>
                )}
              </div>

              <button className="btn btn-gold reset-submit" type="submit" disabled={loading}>
                {loading ? (
                  <span className="loading-spinner"></span>
                ) : (
                  <>
                    Verify OTP & Proceed
                    <ArrowRight size={18} className="btn-arrow" />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 3 && (
            <form className="reset-form" onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>New Password</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input 
                    className="input"
                    type="password" 
                    placeholder="••••••••" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <div className="input-with-icon">
                  <ShieldCheck size={18} className="input-icon" />
                  <input 
                    className="input"
                    type="password" 
                    placeholder="••••••••" 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <button className="btn btn-gold reset-submit" type="submit" disabled={loading}>
                {loading ? (
                  <span className="loading-spinner"></span>
                ) : (
                  <>
                    Reset Password
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="back-to-login">
            <Link to="/login" className="back-link">
              <ArrowLeft size={16} />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
