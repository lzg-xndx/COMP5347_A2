// Idempotent seed: default admin user and sample questions per category.
import "dotenv/config";
import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { Question } from "../models/Question.js";
import bcrypt from "bcryptjs";

const mongoUrl = process.env.MONGO_URL;
if (!mongoUrl) throw new Error("Missing MONGO_URL");

await connectDb(mongoUrl);

// ─── Admin user ───────────────────────────────────────────────────────────────
const adminUsername = "admin";
const adminPassword = "password123";
const existingAdmin = await User.findOne({ username: adminUsername });

if (!existingAdmin) {
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await User.create({ username: adminUsername, passwordHash, role: "admin" });
  console.log(`Created admin user: ${adminUsername}/${adminPassword}`);
}

// ─── Seed questions ───────────────────────────────────────────────────────────
// Each category has exactly 10 unique questions.
// correctOptionIndex is 0-based index into the options array.

const seed = [
  // ── Science (10) ────────────────────────────────────────────────────────────
  {
    text: "Largest planet in the Solar System?",
    options: ["Earth", "Jupiter", "Mars", "Saturn"],
    correctOptionIndex: 1,
    category: "Science",
    isActive: true
  },
  {
    text: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correctOptionIndex: 2,
    category: "Science",
    isActive: true
  },
  {
    text: "How many bones are in the adult human body?",
    options: ["206", "186", "256", "196"],
    correctOptionIndex: 0,
    category: "Science",
    isActive: true
  },
  {
    text: "What gas do plants absorb during photosynthesis?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    correctOptionIndex: 2,
    category: "Science",
    isActive: true
  },
  {
    text: "What is the speed of light in a vacuum (approx.)?",
    options: ["300,000 km/s", "150,000 km/s", "450,000 km/s", "3,000 km/s"],
    correctOptionIndex: 0,
    category: "Science",
    isActive: true
  },
  {
    text: "Which element has atomic number 1?",
    options: ["Helium", "Lithium", "Oxygen", "Hydrogen"],
    correctOptionIndex: 3,
    category: "Science",
    isActive: true
  },
  {
    text: "What is the powerhouse of the cell?",
    options: ["Nucleus", "Ribosome", "Mitochondria", "Vacuole"],
    correctOptionIndex: 2,
    category: "Science",
    isActive: true
  },
  {
    text: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Mercury", "Neptune"],
    correctOptionIndex: 1,
    category: "Science",
    isActive: true
  },
  {
    text: "What force keeps planets in orbit around the Sun?",
    options: ["Magnetism", "Nuclear force", "Gravity", "Friction"],
    correctOptionIndex: 2,
    category: "Science",
    isActive: true
  },
  {
    text: "What is the boiling point of water at sea level?",
    options: ["90 °C", "95 °C", "100 °C", "110 °C"],
    correctOptionIndex: 2,
    category: "Science",
    isActive: true
  },

  // ── History (10) ─────────────────────────────────────────────────────────────
  {
    text: "In which year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    correctOptionIndex: 2,
    category: "History",
    isActive: true
  },
  {
    text: "Who was the first President of the United States?",
    options: ["John Adams", "Thomas Jefferson", "Benjamin Franklin", "George Washington"],
    correctOptionIndex: 3,
    category: "History",
    isActive: true
  },
  {
    text: "The Great Wall of China was primarily built during which dynasty?",
    options: ["Han", "Tang", "Ming", "Qing"],
    correctOptionIndex: 2,
    category: "History",
    isActive: true
  },
  {
    text: "Which ancient wonder was located in Alexandria, Egypt?",
    options: ["Colossus of Rhodes", "Lighthouse of Alexandria", "Hanging Gardens", "Statue of Zeus"],
    correctOptionIndex: 1,
    category: "History",
    isActive: true
  },
  {
    text: "In which year did the Berlin Wall fall?",
    options: ["1987", "1988", "1989", "1991"],
    correctOptionIndex: 2,
    category: "History",
    isActive: true
  },
  {
    text: "Who was the Egyptian queen famously allied with Julius Caesar?",
    options: ["Nefertiti", "Cleopatra", "Hatshepsut", "Isis"],
    correctOptionIndex: 1,
    category: "History",
    isActive: true
  },
  {
    text: "The French Revolution began in which year?",
    options: ["1776", "1783", "1789", "1799"],
    correctOptionIndex: 2,
    category: "History",
    isActive: true
  },
  {
    text: "Which empire was ruled by Genghis Khan?",
    options: ["Ottoman Empire", "Roman Empire", "Mongol Empire", "Persian Empire"],
    correctOptionIndex: 2,
    category: "History",
    isActive: true
  },
  {
    text: "What ship sank on its maiden voyage in 1912?",
    options: ["Lusitania", "Britannic", "Olympic", "Titanic"],
    correctOptionIndex: 3,
    category: "History",
    isActive: true
  },
  {
    text: "Who wrote the 95 Theses that sparked the Protestant Reformation?",
    options: ["John Calvin", "Martin Luther", "Henry VIII", "Erasmus"],
    correctOptionIndex: 1,
    category: "History",
    isActive: true
  },

  // ── Geography (10) ───────────────────────────────────────────────────────────
  {
    text: "Capital of Australia?",
    options: ["Sydney", "Melbourne", "Canberra", "Perth"],
    correctOptionIndex: 2,
    category: "Geography",
    isActive: true
  },
  {
    text: "Which is the longest river in the world?",
    options: ["Amazon", "Yangtze", "Mississippi", "Nile"],
    correctOptionIndex: 3,
    category: "Geography",
    isActive: true
  },
  {
    text: "Which country has the largest land area?",
    options: ["Canada", "USA", "China", "Russia"],
    correctOptionIndex: 3,
    category: "Geography",
    isActive: true
  },
  {
    text: "Mount Everest is located on the border of which two countries?",
    options: ["India and Tibet", "Nepal and Tibet", "Nepal and India", "Bhutan and Tibet"],
    correctOptionIndex: 1,
    category: "Geography",
    isActive: true
  },
  {
    text: "What is the smallest country in the world by area?",
    options: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"],
    correctOptionIndex: 2,
    category: "Geography",
    isActive: true
  },
  {
    text: "Which ocean is the largest?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correctOptionIndex: 3,
    category: "Geography",
    isActive: true
  },
  {
    text: "What is the capital city of Japan?",
    options: ["Osaka", "Kyoto", "Tokyo", "Hiroshima"],
    correctOptionIndex: 2,
    category: "Geography",
    isActive: true
  },
  {
    text: "The Amazon Rainforest is primarily located in which country?",
    options: ["Colombia", "Peru", "Venezuela", "Brazil"],
    correctOptionIndex: 3,
    category: "Geography",
    isActive: true
  },
  {
    text: "Which African country has the largest population?",
    options: ["Ethiopia", "DR Congo", "South Africa", "Nigeria"],
    correctOptionIndex: 3,
    category: "Geography",
    isActive: true
  },
  {
    text: "The Sahara Desert is located on which continent?",
    options: ["Asia", "Australia", "Africa", "South America"],
    correctOptionIndex: 2,
    category: "Geography",
    isActive: true
  },

  // ── Math (10) ────────────────────────────────────────────────────────────────
  {
    text: "2 + 2 = ?",
    options: ["1", "2", "3", "4"],
    correctOptionIndex: 3,
    category: "Math",
    isActive: true
  },
  {
    text: "5 × 3 = ?",
    options: ["8", "15", "10", "20"],
    correctOptionIndex: 1,
    category: "Math",
    isActive: true
  },
  {
    text: "What is the value of π (pi) to two decimal places?",
    options: ["3.12", "3.14", "3.16", "3.41"],
    correctOptionIndex: 1,
    category: "Math",
    isActive: true
  },
  {
    text: "What is the square root of 144?",
    options: ["11", "12", "13", "14"],
    correctOptionIndex: 1,
    category: "Math",
    isActive: true
  },
  {
    text: "What is 15% of 200?",
    options: ["20", "25", "30", "35"],
    correctOptionIndex: 2,
    category: "Math",
    isActive: true
  },
  {
    text: "Which of these numbers is prime?",
    options: ["9", "15", "21", "29"],
    correctOptionIndex: 3,
    category: "Math",
    isActive: true
  },
  {
    text: "What is 2⁸?",
    options: ["64", "128", "256", "512"],
    correctOptionIndex: 2,
    category: "Math",
    isActive: true
  },
  {
    text: "If a triangle has angles of 90° and 45°, what is the third angle?",
    options: ["30°", "45°", "55°", "60°"],
    correctOptionIndex: 1,
    category: "Math",
    isActive: true
  },
  {
    text: "What is the area of a circle with radius 7? (use π ≈ 3.14)",
    options: ["43.96", "153.86", "21.98", "78.5"],
    correctOptionIndex: 1,
    category: "Math",
    isActive: true
  },
  {
    text: "Solve: 3x = 27. What is x?",
    options: ["7", "8", "9", "10"],
    correctOptionIndex: 2,
    category: "Math",
    isActive: true
  },

  // ── Web (10) ─────────────────────────────────────────────────────────────────
  {
    text: "HTTP status for 'Not Found'?",
    options: ["200", "301", "404", "500"],
    correctOptionIndex: 2,
    category: "Web",
    isActive: true
  },
  {
    text: "Which language runs natively in the browser?",
    options: ["Java", "C", "Python", "JavaScript"],
    correctOptionIndex: 3,
    category: "Web",
    isActive: true
  },
  {
    text: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Core Processing Unit"
    ],
    correctOptionIndex: 0,
    category: "Web",
    isActive: true
  },
  {
    text: "Which data structure operates on a LIFO (Last In, First Out) basis?",
    options: ["Queue", "Stack", "Heap", "Tree"],
    correctOptionIndex: 1,
    category: "Web",
    isActive: true
  },
  {
    text: "What does HTML stand for?",
    options: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "HyperText Machine Links",
      "HyperText Modeling Language"
    ],
    correctOptionIndex: 0,
    category: "Web",
    isActive: true
  },
  {
    text: "Which company developed the React JavaScript library?",
    options: ["Google", "Microsoft", "Facebook (Meta)", "Apple"],
    correctOptionIndex: 2,
    category: "Web",
    isActive: true
  },
  {
    text: "In binary, what is the decimal value of 1010?",
    options: ["8", "9", "10", "12"],
    correctOptionIndex: 2,
    category: "Web",
    isActive: true
  },
  {
    text: "What does SQL stand for?",
    options: [
      "Structured Query Language",
      "Simple Query Logic",
      "System Query Language",
      "Sequential Query Lookup"
    ],
    correctOptionIndex: 0,
    category: "Web",
    isActive: true
  },
  {
    text: "Which HTTP method is commonly used to update an existing resource?",
    options: ["GET", "POST", "PUT", "DELETE"],
    correctOptionIndex: 2,
    category: "Web",
    isActive: true
  },
  {
    text: "What is the default port for HTTPS?",
    options: ["80", "443", "8080", "3000"],
    correctOptionIndex: 1,
    category: "Web",
    isActive: true
  },

  // ── Sports (10) ──────────────────────────────────────────────────────────────
  {
    text: "How many players are on a standard soccer (football) team on the field?",
    options: ["9", "10", "11", "12"],
    correctOptionIndex: 2,
    category: "Sports",
    isActive: true
  },
  {
    text: "In which sport would you perform a 'slam dunk'?",
    options: ["Volleyball", "Basketball", "Tennis", "Rugby"],
    correctOptionIndex: 1,
    category: "Sports",
    isActive: true
  },
  {
    text: "How many Grand Slam tournaments are there in tennis?",
    options: ["2", "3", "4", "5"],
    correctOptionIndex: 2,
    category: "Sports",
    isActive: true
  },
  {
    text: "Which country won the FIFA World Cup in 2022?",
    options: ["Brazil", "France", "Argentina", "Germany"],
    correctOptionIndex: 2,
    category: "Sports",
    isActive: true
  },
  {
    text: "In which city were the first modern Olympic Games held in 1896?",
    options: ["Rome", "Paris", "London", "Athens"],
    correctOptionIndex: 3,
    category: "Sports",
    isActive: true
  },
  {
    text: "How many points is a touchdown worth in American football?",
    options: ["3", "4", "6", "7"],
    correctOptionIndex: 2,
    category: "Sports",
    isActive: true
  },
  {
    text: "Which sport uses a shuttlecock?",
    options: ["Squash", "Badminton", "Racquetball", "Pickleball"],
    correctOptionIndex: 1,
    category: "Sports",
    isActive: true
  },
  {
    text: "How many holes are played in a standard round of golf?",
    options: ["9", "12", "18", "36"],
    correctOptionIndex: 2,
    category: "Sports",
    isActive: true
  },
  {
    text: "How many players are on a basketball team on the court at one time?",
    options: ["4", "5", "6", "7"],
    correctOptionIndex: 1,
    category: "Sports",
    isActive: true
  },
  {
    text: "What is the maximum score achievable in a single game of ten-pin bowling?",
    options: ["200", "250", "300", "350"],
    correctOptionIndex: 2,
    category: "Sports",
    isActive: true
  },

  // ── Art & Literature (10) ────────────────────────────────────────────────────
  {
    text: "Who painted the Mona Lisa?",
    options: ["Michelangelo", "Raphael", "Leonardo da Vinci", "Caravaggio"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "John Keats"],
    correctOptionIndex: 1,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "In which museum is the Mona Lisa currently housed?",
    options: ["The Uffizi", "The Prado", "The Louvre", "The Met"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "Who wrote '1984'?",
    options: ["Aldous Huxley", "Ray Bradbury", "George Orwell", "H.G. Wells"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "The Starry Night was painted by which artist?",
    options: ["Pablo Picasso", "Claude Monet", "Vincent van Gogh", "Paul Gauguin"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "Which novel begins with 'Call me Ishmael'?",
    options: ["The Old Man and the Sea", "Moby-Dick", "Billy Budd", "Lord Jim"],
    correctOptionIndex: 1,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "What art movement is Salvador Dalí associated with?",
    options: ["Cubism", "Impressionism", "Surrealism", "Expressionism"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "Who wrote 'Pride and Prejudice'?",
    options: ["Charlotte Brontë", "Emily Brontë", "Mary Shelley", "Jane Austen"],
    correctOptionIndex: 3,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "How many symphonies did Ludwig van Beethoven compose?",
    options: ["7", "8", "9", "10"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },
  {
    text: "Which Shakespeare play features the character Iago?",
    options: ["Hamlet", "Macbeth", "Othello", "King Lear"],
    correctOptionIndex: 2,
    category: "Art & Literature",
    isActive: true
  },

  // ── General Knowledge (10) ───────────────────────────────────────────────────
  {
    text: "How many continents are there on Earth?",
    options: ["5", "6", "7", "8"],
    correctOptionIndex: 2,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "What is the most spoken language in the world by number of native speakers?",
    options: ["English", "Hindi", "Spanish", "Mandarin Chinese"],
    correctOptionIndex: 3,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "How many sides does a hexagon have?",
    options: ["5", "6", "7", "8"],
    correctOptionIndex: 1,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "What is the currency of Japan?",
    options: ["Yuan", "Won", "Yen", "Baht"],
    correctOptionIndex: 2,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "How many hours are in one week?",
    options: ["144", "156", "168", "172"],
    correctOptionIndex: 2,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "Which planet is closest to the Sun?",
    options: ["Venus", "Earth", "Mars", "Mercury"],
    correctOptionIndex: 3,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "What is the largest organ in the human body?",
    options: ["Liver", "Brain", "Skin", "Lungs"],
    correctOptionIndex: 2,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "In which year did the first iPhone launch?",
    options: ["2005", "2006", "2007", "2008"],
    correctOptionIndex: 2,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "What is the chemical formula for water?",
    options: ["HO", "H₂O", "H₂O₂", "OH"],
    correctOptionIndex: 1,
    category: "General Knowledge",
    isActive: true
  },
  {
    text: "How many strings does a standard guitar have?",
    options: ["4", "5", "6", "7"],
    correctOptionIndex: 2,
    category: "General Knowledge",
    isActive: true
  }
];

// ─── Insert questions and skip duplicates ─────────────────────────────────────
let inserted = 0;
let skipped = 0;

for (const q of seed) {
  const exists = await Question.findOne({
    text: q.text,
    category: q.category
  });

  if (!exists) {
    await Question.create(q);
    inserted++;
  } else {
    skipped++;
  }
}

console.log(`Seed complete — inserted: ${inserted}, skipped: ${skipped}`);
process.exit(0);