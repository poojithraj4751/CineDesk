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
    title: "Pushpa 2: The Rule",
    genre: ["Action", "Crime"],
    language: "Telugu",
    format: ["IMAX", "2D"],
    duration: 180,
    rating: 9.2,
    poster: "/pushpa2-poster.jpg",
    backdrop: "/pushpa2-poster.jpg",
    synopsis: "The clash between Pushpa and Bhanwar Singh continues in this epic sequel to the 2021 blockbuster.",
    director: "Sukumar",
    cast: ["Allu Arjun", "Rashmika Mandanna", "Fahadh Faasil"],
    releaseDate: "2024-12-05",
    featured: true,
  },
  {
    id: "m5",
    title: "Devara: Part 1",
    genre: ["Action", "Drama"],
    language: "Telugu",
    format: ["IMAX", "2D"],
    duration: 170,
    rating: 8.4,
    poster: "/devara-poster.jpg",
    backdrop: "/devara-poster.jpg",
    synopsis: "An epic action saga set in coastal lands, following the journey of a man who stands against the tide of injustice.",
    director: "Koratala Siva",
    cast: ["N. T. Rama Rao Jr.", "Saif Ali Khan", "Janhvi Kapoor"],
    releaseDate: "2024-09-27",
    featured: false,
  },
  {
    id: "m9",
    title: "Game Changer",
    genre: ["Action", "Thriller"],
    language: "Telugu",
    format: ["IMAX", "2D"],
    duration: 165,
    rating: 8.1,
    poster: "/gamechanger-poster.jpg",
    backdrop: "/gamechanger-poster.jpg",
    synopsis: "A high-octane political thriller where an IAS officer takes on corrupt politicians to change the system.",
    director: "S. Shankar",
    cast: ["Ram Charan", "Kiara Advani", "S. J. Suryah"],
    releaseDate: "2025-01-10",
    featured: false,
  },
  {
    id: "m10",
    title: "Hanu-Man",
    genre: ["Action", "Fantasy"],
    language: "Telugu",
    format: ["2D", "3D"],
    duration: 158,
    rating: 8.7,
    poster: "/hanuman-poster.jpg",
    backdrop: "/hanuman-poster.jpg",
    synopsis: "An imaginary place called Anjanadri where the protagonist gets the powers of Hanuman and fights for Anjanadri.",
    director: "Prasanth Varma",
    cast: ["Teja Sajja", "Amritha Aiyer", "Vinay Rai"],
    releaseDate: "2024-01-12",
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
  }
];

export const theaters = [
  { id: "t1", name: "CinePlex Gold", location: "Downtown", screens: 8 },
  { id: "t2", name: "IMAX Dome", location: "Westfield Mall", screens: 4 },
  { id: "t3", name: "StarLight Cinemas", location: "Midtown", screens: 6 },
];

const today = new Date();
const dates = Array.from({ length: 5 }, (_, i) => {
  const d = new Date(today);
  d.setDate(today.getDate() + i);
  return d.toISOString().split("T")[0];
});

export const showtimes = [];

// Generate 6-8 showtimes for each movie
movies.forEach((movie) => {
  theaters.forEach((theater) => {
    // Each movie plays in each theater on 2-3 different dates
    dates.slice(0, 3).forEach((date, dateIdx) => {
      const times = ["10:30 AM", "02:15 PM", "06:00 PM", "09:45 PM"];
      times.forEach((time, timeIdx) => {
        // Add some randomness/variety
        if ((movie.id === "m1" && timeIdx % 2 === 0) || 
            (movie.id === "m2" && timeIdx % 2 !== 0) ||
            (movie.id === "m3" && dateIdx === 0) ||
            (movie.id === "m4") || // Big release, many shows
            (movie.id === "m5" && theater.id === "t3") ||
            (movie.id === "m7") || // Baahubali 2
            (movie.id === "m9") || // Game Changer
            (movie.id === "m10" && timeIdx % 2 === 0)) { // Hanu-Man
          
          const format = movie.format[timeIdx % movie.format.length];
          const basePrice = format === "IMAX" ? 350 : 250;
          
          showtimes.push({
            id: `st-${movie.id}-${theater.id}-${dateIdx}-${timeIdx}`,
            movieId: movie.id,
            theaterId: theater.id,
            date,
            time,
            format,
            price: { 
              Regular: basePrice, 
              Premium: basePrice + 130, 
              Recliner: basePrice + 270 
            }
          });
        }
      });
    });
  });
});

export function generateSeats(showtimeId, bookedSeats = []) {
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const cols = Array.from({ length: 12 }, (_, i) => i + 1); // 12 columns
  const seats = [];
  rows.forEach((row, rowIdx) => {
    cols.forEach((col) => {
      let category = "Regular";
      // Regular: A, B, C, D (0, 1, 2, 3)
      // Premium: E, F, G, H (4, 5, 6, 7)
      // Recliner: I, J (8, 9)
      if (rowIdx >= 8) category = "Recliner";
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
  SUPER75: 75,
  MEGA90: 90,
  MAGIC99: 99,
};
