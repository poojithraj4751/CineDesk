import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { 
  collection, onSnapshot, doc, setDoc, addDoc, updateDoc, deleteDoc, getDocs, writeBatch, getDoc 
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import { movies as initialMovies, theaters as initialTheaters, showtimes as initialShowtimes, generateSeats } from "../data/initialData";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState({});
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let phone = "";
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            phone = userDoc.data().phone || "";
          }
        } catch (e) {
          console.error("Failed to fetch user phone details:", e);
        }

        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          phone,
          isAdmin: firebaseUser.email === "admin@cinedesk.com"
        });
      } else {
        setUser(null);
      }
    });
    return unsub;
  }, []);

  // 2. Data Listeners & Seeding
  useEffect(() => {
    const seedIfEmpty = async () => {
      const DATA_VERSION = "v5"; // Increment this to force re-sync
      const currentVersion = localStorage.getItem("cinedesk_data_version");
      
      const movieSnap = await getDocs(collection(db, "movies"));
      
      if (movieSnap.empty || currentVersion !== DATA_VERSION) {
        console.log("Syncing Firestore with updated movie library (Version: " + DATA_VERSION + ")...");
        localStorage.setItem("cinedesk_data_version", DATA_VERSION);
        const batch = writeBatch(db);
        
        // Clear existing if needed (optional but better for clean sync)
        if (!movieSnap.empty) {
          movieSnap.docs.forEach(d => batch.delete(d.ref));
        }

        initialMovies.forEach(m => batch.set(doc(db, "movies", m.id), m));
        initialTheaters.forEach(t => batch.set(doc(db, "theaters", t.id), t));
        
        // Clear and reset showtimes too for consistency
        const showSnap = await getDocs(collection(db, "showtimes"));
        showSnap.docs.forEach(d => batch.delete(d.ref));
        initialShowtimes.forEach(s => batch.set(doc(db, "showtimes", s.id), s));
        
        await batch.commit();
      }
    };

    seedIfEmpty().then(() => {
      // Real-time listeners
      const unsubMovies = onSnapshot(collection(db, "movies"), (snap) => {
        setMovies(snap.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      });
      const unsubTheaters = onSnapshot(collection(db, "theaters"), (snap) => {
        setTheaters(snap.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      });
      const unsubShowtimes = onSnapshot(collection(db, "showtimes"), (snap) => {
        setShowtimes(snap.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      });
      const unsubBookings = onSnapshot(collection(db, "bookings"), (snap) => {
        setBookings(snap.docs.map(doc => ({ ...doc.data(), id: doc.id })));
      });
      const unsubReviews = onSnapshot(collection(db, "reviews"), (snap) => {
        const revs = {};
        snap.docs.forEach(doc => {
          const data = doc.data();
          if (!revs[data.movieId]) revs[data.movieId] = [];
          revs[data.movieId].push({ ...data, id: doc.id });
        });
        setReviews(revs);
      });

      setLoading(false);

      return () => {
        unsubMovies();
        unsubTheaters();
        unsubShowtimes();
        unsubBookings();
        unsubReviews();
      };
    });
  }, []);

  // 3. Computed State
  const bookedSeats = useMemo(() => {
    const map = {};
    bookings.forEach(b => {
      if (b.status === "Cancelled") return;
      if (!map[b.showtimeId]) map[b.showtimeId] = [];
      map[b.showtimeId].push(...(b.seats || []).map(s => s.id));
    });
    return map;
  }, [bookings]);

  // 4. Actions
  const actions = {
    addBooking: async (payload) => {
      const { booking } = payload;
      await addDoc(collection(db, "bookings"), { 
        ...booking, 
        status: "Upcoming",
        bookedAt: new Date().toISOString() 
      });
    },
    cancelBooking: async (bookingId) => {
      const bookingRef = doc(db, "bookings", bookingId);
      await updateDoc(bookingRef, { status: "Cancelled" });
    },
    addMovie: async (movie) => {
      await setDoc(doc(db, "movies", movie.id), movie);
    },
    updateMovie: async (movie) => {
      await updateDoc(doc(db, "movies", movie.id), movie);
    },
    deleteMovie: async (id) => {
      await deleteDoc(doc(db, "movies", id));
    },
    addShowtime: async (showtime) => {
      await setDoc(doc(db, "showtimes", showtime.id), showtime);
    },
    deleteShowtime: async (id) => {
      await deleteDoc(doc(db, "showtimes", id));
    },
    addReview: async (movieId, review) => {
      await addDoc(collection(db, "reviews"), { ...review, movieId });
    },
    logout: async () => {
      await signOut(auth);
    }
  };

  // Helper selectors
  const getSeats = (showtimeId) => generateSeats(showtimeId, bookedSeats[showtimeId] || []);
  const getShowtimesForMovie = (movieId) => showtimes.filter(s => s.movieId === movieId);
  const getTheater = (theaterId) => theaters.find(t => t.id === theaterId);
  const getMovie = (movieId) => movies.find(m => m.id === movieId);
  const getShowtime = (showtimeId) => showtimes.find(s => s.id === showtimeId);

  const value = {
    state: { movies, theaters, showtimes, bookings, bookedSeats, reviews, user, loading },
    dispatch: (action) => {
      // Compatibility layer for existing dispatch calls
      switch (action.type) {
        case "ADD_BOOKING": return actions.addBooking(action.payload);
        case "CANCEL_BOOKING": return actions.cancelBooking(action.payload.bookingId);
        case "ADD_MOVIE": return actions.addMovie(action.payload);
        case "UPDATE_MOVIE": return actions.updateMovie(action.payload);
        case "DELETE_MOVIE": return actions.deleteMovie(action.payload);
        case "ADD_SHOWTIME": return actions.addShowtime(action.payload);
        case "DELETE_SHOWTIME": return actions.deleteShowtime(action.payload);
        case "ADD_REVIEW": return actions.addReview(action.payload.movieId, action.payload.review);
        case "LOGOUT": return actions.logout();
        default: console.warn("Unknown action type:", action.type);
      }
    },
    ...actions,
    getSeats, getShowtimesForMovie, getTheater, getMovie, getShowtime
  };

  return (
    <AppContext.Provider value={value}>
      {!loading ? children : <div className="page-loading">Initializing CineDesk Cloud...</div>}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  return useContext(AppContext);
}
