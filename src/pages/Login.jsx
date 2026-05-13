import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Mail, Lock, LogIn, UserPlus, AlertCircle, ArrowRight } from "lucide-react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useToast } from "../components/Toast";
import "./Login.css";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const addToast = useToast();

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        addToast("Welcome back!", "success");
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        addToast("Account created successfully!", "success");
      }
      navigate(from, { replace: true });
    } catch (err) {
      console.error(err);
      let msg = "Authentication failed. Please check your credentials.";
      if (err.code === "auth/user-not-found") msg = "No user found with this email.";
      if (err.code === "auth/wrong-password") msg = "Incorrect password.";
      if (err.code === "auth/email-already-in-use") msg = "This email is already registered.";
      if (err.code === "auth/weak-password") msg = "Password should be at least 6 characters.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page animate-fade">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <div className="logo-icon"><LogIn size={24} /></div>
            <h1>Cine<span className="text-accent">Desk</span></h1>
          </div>
          <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
          <p>{isLogin ? "Sign in to manage your bookings and preferences." : "Join us to get the best cinematic experience."}</p>
        </div>

        {error && (
          <div className="login-error animate-slide-up">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-wrap">
                <LogIn size={18} className="input-icon" />
                <input type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>
          )}
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrap">
              <Mail size={18} className="input-icon" />
              <input type="email" placeholder="john@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <Lock size={18} className="input-icon" />
              <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </div>

          <button className="btn btn-gold btn-block" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="login-footer">
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button className="link-btn" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
          {isLogin && <Link to="/reset" className="forgot-link">Forgot password?</Link>}
        </div>
      </div>
    </div>
  );
}
