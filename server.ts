import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Types for the database structure
import { Movie, Review, User, Reply, MovieStats } from "./src/types";
import { SEEDED_MOVIES, ACHIEVEMENTS } from "./src/data/moviesData";

const app = express();
const PORT = 3000;

// Body parsing middleware
app.use(express.json());

// Path to data file
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Define local DB interface
interface DatabaseSchema {
  users: User[];
  reviews: Review[];
  movies: Movie[];
  passwords: { [userId: string]: string }; // Map of userId -> passwordHash
}

// Global database in-memory cache
let db: DatabaseSchema = {
  users: [],
  reviews: [],
  movies: [],
  passwords: {},
};

// Ensure database file exists
function initDatabase() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      const rawData = fs.readFileSync(DB_FILE, "utf-8");
      db = JSON.parse(rawData);
      
      // Ensure we have some seeded movies
      if (!db.movies || db.movies.length === 0) {
        db.movies = SEEDED_MOVIES;
        saveDatabase();
      }
    } else {
      db = {
        users: [],
        reviews: [],
        movies: SEEDED_MOVIES,
        passwords: {},
      };
      saveDatabase();
    }
    console.log("Database initialized successfully with", db.movies.length, "movies.");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving database:", error);
  }
}

initDatabase();

// Lazy initialization of Gemini API Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Password hashing helper
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Token generation helper
function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

// Active sessions map (simple in-memory session store)
const sessions: { [token: string]: string } = {}; // token -> userId

// Middleware for authentication
function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing token" });
  }

  const token = authHeader.split(" ")[1];
  const userId = sessions[token];

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
  }

  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized: User not found" });
  }

  req.user = user;
  req.token = token;
  next();
}

// Optional Auth Middleware (doesn't fail, just populates req.user if present)
function optionalAuthMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const userId = sessions[token];
    if (userId) {
      const user = db.users.find((u) => u.id === userId);
      if (user) {
        req.user = user;
      }
    }
  }
  next();
}

// Helper to update achievements
function checkAndAwardAchievements(user: User, reviewsWrittenCount: number) {
  const unlocked = new Set(user.achievements);
  let updated = false;

  // Rule 1: first_review
  if (reviewsWrittenCount >= 1 && !unlocked.has("first_review")) {
    unlocked.add("first_review");
    updated = true;
  }

  // Rule 2: ten_reviews
  if (reviewsWrittenCount >= 10 && !unlocked.has("ten_reviews")) {
    unlocked.add("ten_reviews");
    updated = true;
  }

  // Rule 3: watchlist_five
  if (user.watchlist.length >= 5 && !unlocked.has("watchlist_five")) {
    unlocked.add("watchlist_five");
    updated = true;
  }

  // Rule 4: favorites_three
  if (user.favorites.length >= 3 && !unlocked.has("favorites_three")) {
    unlocked.add("favorites_three");
    updated = true;
  }

  // Rule 5: genre_explorer
  // Calculate distinct genres among reviews written or watched movies
  const genresRated = new Set<string>();
  const userReviews = db.reviews.filter((r) => r.userId === user.id);
  userReviews.forEach((review) => {
    const movie = db.movies.find((m) => m.id === review.movieId);
    if (movie) {
      movie.genres.forEach((g) => genresRated.add(g));
    }
  });

  if (genresRated.size >= 4 && !unlocked.has("genre_explorer")) {
    unlocked.add("genre_explorer");
    updated = true;
  }

  if (updated) {
    user.achievements = Array.from(unlocked);
    saveDatabase();
  }
  return updated;
}


// --- API ROUTES ---

// 1. Auth endpoints
app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: "Missing required fields: username, email, and password are required" });
  }

  const existingUser = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
  );

  if (existingUser) {
    return res.status(400).json({ error: "A user with this email or username already exists" });
  }

  const userId = crypto.randomUUID();
  const passwordHash = hashPassword(password);

  const newUser: User = {
    id: userId,
    username,
    email,
    bio: "Hey there! I am using CineVerse to track my cinematic journey.",
    avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(username)}`,
    favoriteGenres: [],
    watchlist: [],
    watched: [],
    favorites: [],
    achievements: [],
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  db.passwords[userId] = passwordHash;
  saveDatabase();

  const token = generateToken();
  sessions[token] = userId;

  res.status(201).json({ token, user: newUser });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ error: "Invalid email or password" });
  }

  const passwordHash = hashPassword(password);
  const correctHash = db.passwords[user.id];

  if (passwordHash !== correctHash) {
    return res.status(400).json({ error: "Invalid email or password" });
  }

  const token = generateToken();
  sessions[token] = user.id;

  // Sync achievements
  const reviewsCount = db.reviews.filter((r) => r.userId === user.id).length;
  checkAndAwardAchievements(user, reviewsCount);

  res.json({ token, user });
});

app.get("/api/auth/me", authMiddleware, (req: any, res) => {
  const reviewsCount = db.reviews.filter((r) => r.userId === req.user.id).length;
  checkAndAwardAchievements(req.user, reviewsCount);
  res.json({ user: req.user });
});

app.put("/api/auth/profile", authMiddleware, (req: any, res) => {
  const { bio, favoriteGenres, avatarUrl } = req.body;
  const user = req.user as User;

  if (bio !== undefined) user.bio = bio;
  if (favoriteGenres !== undefined) user.favoriteGenres = favoriteGenres;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

  const reviewsCount = db.reviews.filter((r) => r.userId === user.id).length;
  checkAndAwardAchievements(user, reviewsCount);

  saveDatabase();
  res.json({ user });
});

// 2. Movie endpoints
app.get("/api/movies", (req, res) => {
  const { search, genre, year, rating, sortBy } = req.query;
  let results = [...db.movies];

  // Apply search
  if (search) {
    const term = String(search).toLowerCase();
    results = results.filter(
      (m) =>
        m.title.toLowerCase().includes(term) ||
        m.tagline.toLowerCase().includes(term) ||
        m.overview.toLowerCase().includes(term) ||
        m.director.toLowerCase().includes(term)
    );
  }

  // Apply genre filter
  if (genre) {
    const genreStr = String(genre);
    results = results.filter((m) => m.genres.includes(genreStr));
  }

  // Apply year filter
  if (year) {
    const yr = parseInt(String(year), 10);
    if (!isNaN(yr)) {
      results = results.filter((m) => m.year === yr);
    }
  }

  // Apply rating filter (minimum rating)
  if (rating) {
    const minRating = parseFloat(String(rating));
    if (!isNaN(minRating)) {
      results = results.filter((m) => m.rating >= minRating);
    }
  }

  // Apply sorting
  if (sortBy === "newest") {
    results.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  } else if (sortBy === "highest") {
    results.sort((a, b) => b.rating - a.rating);
  } else {
    // Default: popularity
    results.sort((a, b) => b.popularity - a.popularity);
  }

  res.json(results);
});

app.get("/api/movies/:id", (req, res) => {
  const { id } = req.params;
  const movie = db.movies.find((m) => m.id === id);

  if (!movie) {
    return res.status(404).json({ error: "Movie not found" });
  }

  // Calculate stats
  const movieReviews = db.reviews.filter((r) => r.movieId === id);
  const totalReviews = movieReviews.length;
  
  // Calculate average rating based on actual user reviews combined with movie default rating
  let averageRating = movie.rating;
  if (totalReviews > 0) {
    const sum = movieReviews.reduce((acc, r) => acc + r.rating, 0);
    averageRating = parseFloat(((sum / totalReviews + movie.rating) / 2).toFixed(1));
  }

  // Build rating distribution (1 to 10)
  const distribution: { [rating: number]: number } = {};
  for (let i = 1; i <= 10; i++) {
    distribution[i] = 0;
  }
  movieReviews.forEach((r) => {
    const rInt = Math.round(r.rating);
    if (distribution[rInt] !== undefined) {
      distribution[rInt]++;
    }
  });

  const stats: MovieStats = {
    averageRating,
    totalReviews,
    ratingDistribution: distribution,
  };

  res.json({ movie, stats });
});

// Watchlist, Watched, Favorites toggles
app.post("/api/movies/:id/watchlist", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const user = req.user as User;

  const movie = db.movies.find((m) => m.id === id);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  const index = user.watchlist.indexOf(id);
  let status = "added";
  if (index >= 0) {
    user.watchlist.splice(index, 1);
    status = "removed";
  } else {
    user.watchlist.push(id);
  }

  const reviewsCount = db.reviews.filter((r) => r.userId === user.id).length;
  checkAndAwardAchievements(user, reviewsCount);
  saveDatabase();

  res.json({ status, watchlist: user.watchlist, user });
});

app.post("/api/movies/:id/watched", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const user = req.user as User;

  const movie = db.movies.find((m) => m.id === id);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  const index = user.watched.indexOf(id);
  let status = "added";
  if (index >= 0) {
    user.watched.splice(index, 1);
    status = "removed";
  } else {
    user.watched.push(id);
  }

  const reviewsCount = db.reviews.filter((r) => r.userId === user.id).length;
  checkAndAwardAchievements(user, reviewsCount);
  saveDatabase();

  res.json({ status, watched: user.watched, user });
});

app.post("/api/movies/:id/favorite", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const user = req.user as User;

  const movie = db.movies.find((m) => m.id === id);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  const index = user.favorites.indexOf(id);
  let status = "added";
  if (index >= 0) {
    user.favorites.splice(index, 1);
    status = "removed";
  } else {
    user.favorites.push(id);
  }

  const reviewsCount = db.reviews.filter((r) => r.userId === user.id).length;
  checkAndAwardAchievements(user, reviewsCount);
  saveDatabase();

  res.json({ status, favorites: user.favorites, user });
});

// 3. Review endpoints
app.get("/api/reviews", (req, res) => {
  const { movieId, userId, limit } = req.query;
  let results = [...db.reviews];

  if (movieId) {
    results = results.filter((r) => r.movieId === movieId);
  }

  if (userId) {
    results = results.filter((r) => r.userId === userId);
  }

  // Sort by newest review
  results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (limit) {
    const lim = parseInt(String(limit), 10);
    if (!isNaN(lim)) {
      results = results.slice(0, lim);
    }
  }

  res.json(results);
});

app.post("/api/movies/:id/reviews", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const { rating, content } = req.body;
  const user = req.user as User;

  if (!rating || !content) {
    return res.status(400).json({ error: "Rating (1-10) and content are required" });
  }

  const movie = db.movies.find((m) => m.id === id);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  // Create a new review
  const newReview: Review = {
    id: crypto.randomUUID(),
    movieId: movie.id,
    movieTitle: movie.title,
    moviePoster: movie.posterUrl,
    userId: user.id,
    username: user.username,
    rating: parseInt(rating, 10),
    content,
    likes: [],
    helpfulUsers: [],
    replies: [],
    createdAt: new Date().toISOString(),
  };

  db.reviews.push(newReview);
  
  // Recalculate movie rating average and reviews count
  const movieReviews = db.reviews.filter((r) => r.movieId === id);
  const avg = movieReviews.reduce((sum, r) => sum + r.rating, 0) / movieReviews.length;
  // Blend with pre-seeded rating
  movie.rating = parseFloat(((avg + movie.rating) / 2).toFixed(1));
  movie.votes++;

  // Check achievements
  const reviewsCount = db.reviews.filter((r) => r.userId === user.id).length;
  checkAndAwardAchievements(user, reviewsCount);

  saveDatabase();
  res.status(201).json(newReview);
});

app.put("/api/reviews/:id", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const { rating, content } = req.body;
  const user = req.user as User;

  const review = db.reviews.find((r) => r.id === id);
  if (!review) return res.status(404).json({ error: "Review not found" });

  if (review.userId !== user.id) {
    return res.status(403).json({ error: "Forbidden: You cannot edit someone else's review" });
  }

  if (rating !== undefined) review.rating = parseInt(rating, 10);
  if (content !== undefined) review.content = content;

  saveDatabase();
  res.json(review);
});

app.delete("/api/reviews/:id", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const user = req.user as User;

  const reviewIdx = db.reviews.findIndex((r) => r.id === id);
  if (reviewIdx === -1) return res.status(404).json({ error: "Review not found" });

  const review = db.reviews[reviewIdx];
  if (review.userId !== user.id) {
    return res.status(403).json({ error: "Forbidden: You cannot delete someone else's review" });
  }

  db.reviews.splice(reviewIdx, 1);
  saveDatabase();
  res.json({ success: true, message: "Review deleted successfully" });
});

// Like a review
app.post("/api/reviews/:id/like", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const user = req.user as User;

  const review = db.reviews.find((r) => r.id === id);
  if (!review) return res.status(404).json({ error: "Review not found" });

  const index = review.likes.indexOf(user.id);
  let status = "liked";
  if (index >= 0) {
    review.likes.splice(index, 1);
    status = "unliked";
  } else {
    review.likes.push(user.id);
  }

  saveDatabase();
  res.json({ status, likes: review.likes });
});

// Mark review as helpful
app.post("/api/reviews/:id/helpful", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const user = req.user as User;

  const review = db.reviews.find((r) => r.id === id);
  if (!review) return res.status(404).json({ error: "Review not found" });

  const index = review.helpfulUsers.indexOf(user.id);
  let status = "helpful";
  if (index >= 0) {
    review.helpfulUsers.splice(index, 1);
    status = "removed";
  } else {
    review.helpfulUsers.push(user.id);
  }

  saveDatabase();
  res.json({ status, helpfulCount: review.helpfulUsers.length, helpfulUsers: review.helpfulUsers });
});

// Reply to a review
app.post("/api/reviews/:id/replies", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  const { content } = req.body;
  const user = req.user as User;

  if (!content) return res.status(400).json({ error: "Reply content is required" });

  const review = db.reviews.find((r) => r.id === id);
  if (!review) return res.status(404).json({ error: "Review not found" });

  const newReply: Reply = {
    id: crypto.randomUUID(),
    userId: user.id,
    username: user.username,
    content,
    createdAt: new Date().toISOString(),
  };

  review.replies.push(newReply);
  saveDatabase();

  res.status(201).json(newReply);
});

// 4. Gemini AI recommendation system API route
app.post("/api/recommendations", optionalAuthMiddleware, async (req: any, res) => {
  try {
    const user = req.user as User | undefined;
    
    // Fallback/Default values if user is not authenticated
    const favGenres = user?.favoriteGenres || ["Sci-Fi", "Action", "Drama"];
    const watchlistIds = user?.watchlist || [];
    const watchedIds = user?.watched || [];

    // Gather metadata about available movies in CineVerse database
    const availableCineverseMovies = db.movies.map((m) => ({
      id: m.id,
      title: m.title,
      genres: m.genres,
      tagline: m.tagline,
    }));

    // Prepare prompt to Gemini
    const userProfileText = user
      ? `Username: ${user.username}, Bio: "${user.bio}", Favorite Genres: ${JSON.stringify(favGenres)}, Watchlist: ${JSON.stringify(watchlistIds)}, Watched movies: ${JSON.stringify(watchedIds)}`
      : `Anonymous guest who enjoys genres like ${JSON.stringify(favGenres)}.`;

    const prompt = `You are CineVerse AI, an award-winning cinematic recommendation engine.
We have a local catalog of films currently available in CineVerse:
${JSON.stringify(availableCineverseMovies, null, 2)}

User Profile:
${userProfileText}

Based on this profile and the available CineVerse movies, please generate custom, highly-personalized cinematic advice in JSON format.
You must recommend exactly 2 or 3 movies from the above CineVerse catalog (using their exact 'id') that fit the user's taste.
Also, suggest 2 real-world external movies that they would love, complete with title, release year, genres, and a short justification of why they'll love it.

Your JSON response MUST strictly follow this schema:
{
  "introduction": "A highly elegant, cinematic, personalized greeting addressing their taste.",
  "recommendedCineverseIds": ["id1", "id2"],
  "reasoning": ["Detailed cinematic reasoning for id1", "Detailed cinematic reasoning for id2"],
  "externalSuggestions": [
    {
      "title": "Movie Title",
      "year": 2023,
      "genres": ["Genre1", "Genre2"],
      "reason": "Cinematic justification based on their favorite genres and bio."
    }
  ]
}

Only return valid JSON. Do not return any Markdown wrapping or any introductory text outside the JSON block.`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const textOutput = response.text?.trim() || "{}";
    const resultJson = JSON.parse(textOutput);
    res.json(resultJson);
  } catch (error: any) {
    console.error("Error generating recommendations via Gemini API:", error);
    // Graceful fallback if Gemini API is not available or errors out
    const fallbackRecommendation = {
      introduction: "Welcome to CineVerse! Explore our top cinematic selections custom tailored for your visual enjoyment.",
      recommendedCineverseIds: ["interstellar", "dune-part-two"],
      reasoning: [
        "Interstellar is the perfect visual feast matching your interest in epic sci-fi and human adventure.",
        "Dune: Part Two represents the zenith of modern cinematic world-building, perfectly aligned with your taste for masterpieces.",
      ],
      externalSuggestions: [
        {
          title: "Arrival",
          year: 2016,
          genres: ["Sci-Fi", "Drama", "Mystery"],
          reason: "An extraordinary atmospheric sci-fi masterpiece by Denis Villeneuve exploring communication and time.",
        },
        {
          title: "The Prestige",
          year: 2006,
          genres: ["Drama", "Mystery", "Thriller"],
          reason: "An intricate rivalry between stage magicians directed by Christopher Nolan, full of narrative magic.",
        }
      ]
    };
    res.json(fallbackRecommendation);
  }
});

// Seed data endpoint (development helper)
app.get("/api/db-status", (req, res) => {
  res.json({
    initialized: true,
    moviesCount: db.movies.length,
    usersCount: db.users.length,
    reviewsCount: db.reviews.length,
  });
});


// --- VITE MIDDLEWARE SETUP ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CineVerse server running on http://localhost:${PORT}`);
  });
}

startServer();
