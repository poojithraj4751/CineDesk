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

export const showtimes = [
  { id: "st1", movieId: "m1", theaterId: "t1", date: dates[0], time: "10:00 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st2", movieId: "m2", theaterId: "t1", date: dates[0], time: "02:30 PM", format: "IMAX", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st3", movieId: "m3", theaterId: "t2", date: dates[0], time: "06:00 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },
  { id: "st4", movieId: "m4", theaterId: "t1", date: dates[0], time: "11:00 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st5", movieId: "m4", theaterId: "t2", date: dates[1], time: "07:30 PM", format: "IMAX", price: { Regular: 450, Premium: 600, Recliner: 750 } },
  { id: "st6", movieId: "m5", theaterId: "t3", date: dates[0], time: "03:00 PM", format: "2D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st7", movieId: "m9", theaterId: "t1", date: dates[0], time: "11:30 AM", format: "2D", price: { Regular: 250, Premium: 380, Recliner: 520 } },
  { id: "st8", movieId: "m10", theaterId: "t3", date: dates[0], time: "04:00 PM", format: "3D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
  { id: "st9", movieId: "m7", theaterId: "t2", date: dates[1], time: "08:00 PM", format: "2D", price: { Regular: 320, Premium: 450, Recliner: 600 } },
];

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
