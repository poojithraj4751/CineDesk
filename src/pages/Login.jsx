import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Mail, Lock, LogIn, AlertCircle, ArrowRight, User, Globe, ShieldCheck } from "lucide-react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useToast } from "../components/Toast";
import "./Login.css";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        addToast("Welcome back to CineDesk!", "success");
      } else {
        // Sign Up Flow
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // After successful creation, update the profile with the name
        if (name.trim()) {
          try {
            await updateProfile(userCredential.user, { displayName: name.trim() });
          } catch (profileErr) {
            console.error("Failed to update profile name:", profileErr);
            // We don't block the login for profile update failure
          }
        }
        
        addToast("Account created successfully! Welcome to CineDesk.", "success");
      }
      navigate(from, { replace: true });
    } catch (err) {
      console.error("Auth Error:", err);
      let msg = "Authentication failed. Please check your details.";
      
      switch (err.code) {
        case "auth/configuration-not-found":
          msg = "Email/Password sign-in is not enabled in your Firebase Console. Please enable it in the Authentication > Sign-in method tab.";
          break;
        case "auth/email-already-in-use":
          msg = "This email is already in use. Try signing in instead.";
          break;
        case "auth/invalid-email":
          msg = "Please enter a valid email address.";
          break;
        case "auth/weak-password":
          msg = "Password should be at least 6 characters long.";
          break;
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          msg = "Invalid email or password.";
          break;
        default:
          msg = err.message || msg;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page animate-fade">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">
              <LogIn size={32} className="logo-icon" />
              <span className="logo-text">Cine<span className="accent">Desk</span></span>
            </div>
            <h2>{isLogin ? "Welcome Back" : "Join CineDesk"}</h2>
            <p className="subtitle">
              {isLogin 
                ? "Sign in to access your bookings and favorites" 
                : "Create an account to start your cinematic journey"}
            </p>
          </div>

          <div className="auth-tabs">
            <button 
              className={`auth-tab ${isLogin ? "active" : ""}`} 
              onClick={() => { setIsLogin(true); setError(""); }}
            >
              Login
            </button>
            <button 
              className={`auth-tab ${!isLogin ? "active" : ""}`} 
              onClick={() => { setIsLogin(false); setError(""); }}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="error-alert animate-shake">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input 
                    className="input"
                    type="text" 
                    placeholder="Enter your name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                  />
                </div>
              </div>
            )}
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
              <div className="label-row">
                <label>Password</label>
                {isLogin && <Link to="/reset" className="forgot-link">Forgot?</Link>}
              </div>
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

            {!isLogin && (
              <div className="form-group">
                <label>Confirm Password</label>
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
            )}

            <button className="btn btn-gold login-submit" type="submit" disabled={loading}>
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                <>
                  {isLogin ? "Sign In" : "Create Account"}
                  <ArrowRight size={18} className="btn-arrow" />
                </>
              )}
            </button>
          </form>

          <div className="social-divider">
            <span>Or continue with</span>
          </div>

          <div className="social-grid">
            <button className="social-btn">
              <Globe size={20} />
              <span>Google</span>
            </button>
            <button className="social-btn">
              <User size={20} />
              <span>Facebook</span>
            </button>
          </div>

          <p className="terms-text">
            By continuing, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
