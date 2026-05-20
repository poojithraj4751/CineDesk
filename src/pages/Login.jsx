import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Mail, Lock, LogIn, AlertCircle, ArrowRight, User, Globe, ShieldCheck, Smartphone } from "lucide-react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signInWithPopup } from "firebase/auth";
import { auth, db, googleProvider, facebookProvider } from "../lib/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useToast } from "../components/Toast";
import "./Login.css";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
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

    if (!isLogin && !/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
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

        // Save user profile details to Firestore
        await setDoc(doc(db, "users", userCredential.user.uid), {
          uid: userCredential.user.uid,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          createdAt: new Date().toISOString()
        });
        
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

  const handleSocialLogin = async (provider, providerName) => {
    setError("");
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;

      // Save to Firestore only on first sign-in
      const userRef = doc(db, "users", firebaseUser.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || "",
          email: firebaseUser.email || "",
          phone: "",
          provider: providerName,
          createdAt: new Date().toISOString(),
        });
      }

      addToast(`Welcome to CineDesk via ${providerName}!`, "success");
      navigate(from, { replace: true });
    } catch (err) {
      console.error(`${providerName} Auth Error:`, err);
      let msg = `${providerName} sign-in failed. Please try again.`;
      switch (err.code) {
        case "auth/popup-closed-by-user":
          msg = "Sign-in popup was closed. Please try again.";
          break;
        case "auth/cancelled-popup-request":
          msg = "Only one popup can be open at a time.";
          break;
        case "auth/account-exists-with-different-credential":
          msg = "An account already exists with the same email but a different sign-in method.";
          break;
        case "auth/popup-blocked":
          msg = "Popup was blocked by the browser. Please allow popups for this site.";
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
              <>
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
                <div className="form-group animate-fade">
                  <label>Mobile Number</label>
                  <div className="input-with-icon">
                    <Smartphone size={18} className="input-icon" />
                    <input 
                      className="input"
                      type="tel" 
                      placeholder="Enter 10-digit mobile number" 
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} 
                      required 
                    />
                  </div>
                </div>
              </>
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
            <button className="social-btn" onClick={() => handleSocialLogin(googleProvider, "Google")} disabled={loading} type="button">
              <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              <span>Google</span>
            </button>
            <button className="social-btn" onClick={() => handleSocialLogin(facebookProvider, "Facebook")} disabled={loading} type="button">
              <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path fill="#1877F2" d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
              </svg>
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
