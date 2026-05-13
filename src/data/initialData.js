export const movies = [
  {
    id: "m1",
    title: "Salaar: Part 1 – Ceasefire",
    genre: ["Action", "Crime"],
    language: "Telugu",
    format: ["IMAX", "2D"],
    duration: 175,
    rating: 8.5,
    poster: "/salaar-poster.jpg",
    backdrop: "/salaar-poster.jpg",
    synopsis: "A gang leader attempts to keep a promise made to his dying friend and takes on the other criminal gangs.",
    director: "Prashanth Neel",
    cast: ["Prabhas", "Prithviraj Sukumaran", "Shruti Haasan"],
    releaseDate: "2023-12-22",
    featured: true,
  },
  {
    id: "m2",
    title: "Kalki 2898 AD",
    genre: ["Sci-Fi", "Action"],
    language: "Telugu",
    format: ["IMAX", "3D", "2D"],
    duration: 180,
    rating: 8.0,
    poster: "/kalki-poster.jpg",
    backdrop: "/kalki-poster.jpg",
    synopsis: "A modern-day avatar of Vishnu, a Hindu god, who is believed to have descended to earth to protect the world from evil forces.",
    director: "Nag Ashwin",
    cast: ["Prabhas", "Amitabh Bachchan", "Kamal Haasan", "Deepika Padukone"],
    releaseDate: "2024-06-27",
    featured: true,
  },
  {
    id: "m3",
    title: "RRR",
    genre: ["Action", "Drama"],
    language: "Telugu",
    format: ["IMAX", "3D", "2D"],
    duration: 187,
    rating: 8.8,
    poster: "/rrr-poster.jpg",
    backdrop: "/rrr-poster.jpg",
    synopsis: "A fictitious story about two legendary revolutionaries and their journey away from home before they started fighting for their country in 1920s.",
    director: "S. S. Rajamouli",
    cast: ["N. T. Rama Rao Jr.", "Ram Charan", "Alia Bhatt"],
    releaseDate: "2022-03-25",
    featured: true,
  },
  {
    id: "m4",
    title: "Dangal",
    genre: ["Drama", "Action"],
    language: "Hindi",
    format: ["2D"],
    duration: 161,
    rating: 8.3,
    poster: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&h=500&fit=crop",
    synopsis: "Former wrestler Mahavir Singh Phogat and his two wrestler daughters struggle towards glory at the Commonwealth Games in the face of societal oppression.",
    director: "Nitesh Tiwari",
    cast: ["Aamir Khan", "Fatima Sana Shaikh", "Sanya Malhotra"],
    releaseDate: "2016-12-23",
    featured: false,
  },
  {
    id: "m5",
    title: "KGF: Chapter 2",
    genre: ["Action", "Crime"],
    language: "Kannada",
    format: ["IMAX", "2D"],
    duration: 168,
    rating: 8.3,
    poster: "/kgf2-poster.jpg",
    backdrop: "/kgf2-poster.jpg",
    synopsis: "In the blood-soaked Kolar Gold Fields, Rocky's name strikes fear into his foes. While his allies look up to him, the government sees him as a threat to law and order.",
    director: "Prashanth Neel",
    cast: ["Yash", "Sanjay Dutt", "Raveena Tandon"],
    releaseDate: "2022-04-14",
    featured: false,
  },
  {
    id: "m6",
    title: "Pathaan",
    genre: ["Action", "Thriller"],
    language: "Hindi",
    format: ["IMAX", "2D"],
    duration: 146,
    rating: 5.9,
    poster: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&h=500&fit=crop",
    synopsis: "An Indian spy takes on the leader of a group of mercenaries who have nefarious plans to target his homeland.",
    director: "Siddharth Anand",
    cast: ["Shah Rukh Khan", "Deepika Padukone", "John Abraham"],
    releaseDate: "2023-01-25",
    featured: false,
  },
  {
    id: "m7",
    title: "Baahubali 2: The Conclusion",
    genre: ["Action", "Fantasy"],
    language: "Telugu",
    format: ["IMAX", "2D"],
    duration: 167,
    rating: 8.2,
    poster: "/baahubali-poster.jpg",
    backdrop: "/baahubali-poster.jpg",
    synopsis: "Amarendra Baahubali, the heir apparent to the throne of Mahishmati, finds his life and relationships endangered as his adoptive brother Bhallaladeva conspires to claim the throne.",
    director: "S. S. Rajamouli",
    cast: ["Prabhas", "Rana Daggubati", "Anushka Shetty"],
    releaseDate: "2017-04-28",
    featured: false,
  },
  {
    id: "m8",
    title: "3 Idiots",
    genre: ["Comedy", "Drama"],
    language: "Hindi",
    format: ["2D"],
    duration: 170,
    rating: 8.4,
    poster: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=1200&h=500&fit=crop",
    synopsis: "Two friends are searching for their long lost companion. They revisit their college days and recall the memories of their friend who inspired them to think differently.",
    director: "Rajkumar Hirani",
    cast: ["Aamir Khan", "Madhavan", "Sharman Joshi", "Kareena Kapoor"],
    releaseDate: "2009-12-25",
    featured: false,
  },
];

export const theaters = [
  { id: "t1", name: "CinePlex Gold", location: "Downtown", screens: 8 },
  { id: "t2", name: "IMAX Dome", location: "Westfield Mall", screens: 4 },
  { id: "t3", name: "StarLight Cinemas", location: "Midtown", screens: 6 },
];

// Generate showtimes across today + next 4 days
const today = new Date();
const dates = Array.from({ length: 5 }, (_, i) => {
  const d = new Date(today);
  d.setDate(today.getDate() + i);
  return d.toISOString().split("T")[0];
});

export const showtimes = [
  // Stellar Abyss
  { id: "st1", movieId: "m1", theaterId: "t1", date: dates[0], time: "10:00 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st2", movieId: "m1", theaterId: "t1", date: dates[0], time: "02:30 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st3", movieId: "m1", theaterId: "t2", date: dates[0], time: "06:00 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },
  { id: "st4", movieId: "m1", theaterId: "t1", date: dates[1], time: "11:00 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st5", movieId: "m1", theaterId: "t2", date: dates[1], time: "07:30 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },
  { id: "st6", movieId: "m1", theaterId: "t3", date: dates[2], time: "03:00 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },

  // Neon Requiem
  { id: "st7", movieId: "m2", theaterId: "t1", date: dates[0], time: "11:30 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st8", movieId: "m2", theaterId: "t3", date: dates[0], time: "04:00 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st9", movieId: "m2", theaterId: "t2", date: dates[1], time: "08:00 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st10", movieId: "m2", theaterId: "t3", date: dates[2], time: "01:00 PM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },

  // Verdant Kingdom
  { id: "st11", movieId: "m3", theaterId: "t2", date: dates[0], time: "12:00 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },
  { id: "st12", movieId: "m3", theaterId: "t1", date: dates[0], time: "05:00 PM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st13", movieId: "m3", theaterId: "t2", date: dates[1], time: "03:30 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },
  { id: "st14", movieId: "m3", theaterId: "t3", date: dates[2], time: "10:00 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },

  // The Last Frequency
  { id: "st15", movieId: "m4", theaterId: "t3", date: dates[0], time: "02:00 PM", format: "2D", price: { Regular: 220, Premium: 340, Recliner: 480 } },
  { id: "st16", movieId: "m4", theaterId: "t1", date: dates[1], time: "06:30 PM", format: "2D", price: { Regular: 220, Premium: 340, Recliner: 480 } },

  // Ironclad Protocol
  { id: "st17", movieId: "m5", theaterId: "t1", date: dates[0], time: "09:00 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st18", movieId: "m5", theaterId: "t2", date: dates[0], time: "01:00 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st19", movieId: "m5", theaterId: "t2", date: dates[1], time: "05:30 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },

  // Monsoon Wedding 2
  { id: "st20", movieId: "m6", theaterId: "t3", date: dates[0], time: "03:00 PM", format: "2D", price: { Regular: 220, Premium: 340, Recliner: 480 } },
  { id: "st21", movieId: "m6", theaterId: "t1", date: dates[1], time: "12:30 PM", format: "2D", price: { Regular: 220, Premium: 340, Recliner: 480 } },

  // Circuit Breaker
  { id: "st22", movieId: "m7", theaterId: "t3", date: dates[0], time: "11:00 AM", format: "2D", price: { Regular: 200, Premium: 300, Recliner: 440 } },
  { id: "st23", movieId: "m7", theaterId: "t1", date: dates[2], time: "04:30 PM", format: "3D", price: { Regular: 280, Premium: 400, Recliner: 550 } },

  // Hollow Earth
  { id: "st24", movieId: "m8", theaterId: "t2", date: dates[0], time: "08:30 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st25", movieId: "m8", theaterId: "t3", date: dates[1], time: "09:00 PM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
];

// Generate seat layout for a showtime
export function generateSeats(showtimeId, bookedSeats = []) {
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const cols = Array.from({ length: 10 }, (_, i) => i + 1);
  const seats = [];
  rows.forEach((row, rowIdx) => {
    cols.forEach((col) => {
      let category = "Regular";
      if (rowIdx >= 7) category = "Recliner";
      else if (rowIdx >= 4) category = "Premium";
      const seatId = `${showtimeId}-${row}${col}`;
      seats.push({
        id: seatId,
        showtimeId,
        row,
        number: col,
        category,
        status: bookedSeats.includes(seatId) ? "booked" : "available",
      });
    });
  });
  return seats;
}

export const PROMO_CODES = {
  CINE10: 10,
  GOLD20: 20,
  FIRST50: 50,
};
