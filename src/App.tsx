import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Movie, User } from "./types";
import { api, setAuthToken } from "./utils/api";

// Core Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Page Views
import Home from "./pages/Home";
import Movies from "./pages/Movies";
import MovieDetails from "./pages/MovieDetails";
import Reviews from "./pages/Reviews";
import Watchlist from "./pages/Watchlist";
import Profile from "./pages/Profile";
import LoginRegister from "./pages/LoginRegister";
import AboutContact from "./pages/AboutContact";

export default function App() {
  // Global States
  const [user, setUser] = useState<User | null>(null);
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [appLoading, setAppLoading] = useState(true);

  // Routing State
  const [currentRoute, setCurrentRoute] = useState<string>("home");
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);

  // Search parameter routing state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenreQuery, setSelectedGenreQuery] = useState("");

  const loadInitialData = async () => {
    try {
      setAppLoading(true);

      // Restore user token session from localStorage
      const token = localStorage.getItem("cineverse_token");
      if (token) {
        setAuthToken(token);
        try {
          const profileData = await api.getMe();
          setUser(profileData);
        } catch (e) {
          console.error("Token restoration failed, clearing token", e);
          localStorage.removeItem("cineverse_token");
          setAuthToken(null);
        }
      }

      // Fetch all CineVerse movies Catalog
      const moviesData = await api.getMovies();
      setAllMovies(moviesData);

    } catch (err) {
      console.error("Failed to load initial CineVerse resources", err);
    } finally {
      setAppLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Support deep links from categories or search submits
  const handleNavigation = (routeString: string) => {
    // Clear specific sub queries on standard page transitions
    if (!routeString.startsWith("movies")) {
      setSearchQuery("");
      setSelectedGenreQuery("");
    }

    if (routeString.startsWith("movies?genre=")) {
      const genre = decodeURIComponent(routeString.split("=")[1]);
      setSelectedGenreQuery(genre);
      setCurrentRoute("movies");
      setSelectedMovieId(null);
    } else {
      setCurrentRoute(routeString);
      setSelectedMovieId(null);
    }
    
    // Scroll smoothly to top on navigation change
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectMovie = (id: string) => {
    setSelectedMovieId(id);
    setCurrentRoute("movie-details");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoginSuccess = (loggedInUser: User, token: string) => {
    setUser(loggedInUser);
    localStorage.setItem("cineverse_token", token);
    setAuthToken(token);
    setCurrentRoute("home");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("cineverse_token");
    setAuthToken(null);
    setCurrentRoute("home");
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const handleSearch = (term: string) => {
    setSearchQuery(term);
    setSelectedGenreQuery("");
    setCurrentRoute("movies");
  };

  // Render proper page view based on route state
  const renderPageContent = () => {
    if (appLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-red-600/20 border-t-red-600 animate-spin" />
          <p className="text-xs text-slate-400 font-mono tracking-wider animate-pulse">
            INITIALIZING CINEVERSE...
          </p>
        </div>
      );
    }

    switch (currentRoute) {
      case "home":
        return (
          <Home
            user={user}
            allMovies={allMovies}
            onNavigate={handleNavigation}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
          />
        );
      case "movies":
        return (
          <Movies
            user={user}
            allMovies={allMovies}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
            initialGenre={selectedGenreQuery}
            initialSearch={searchQuery}
          />
        );
      case "movie-details":
        return selectedMovieId ? (
          <MovieDetails
            movieId={selectedMovieId}
            user={user}
            onBack={() => handleNavigation("movies")}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
          />
        ) : (
          <Home
            user={user}
            allMovies={allMovies}
            onNavigate={handleNavigation}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
          />
        );
      case "reviews":
        return (
          <Reviews
            user={user}
            onSelectMovie={handleSelectMovie}
          />
        );
      case "watchlist":
        return (
          <Watchlist
            user={user}
            allMovies={allMovies}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
            onNavigate={handleNavigation}
          />
        );
      case "profile":
        return (
          <Profile
            user={user}
            allMovies={allMovies}
            onNavigate={handleNavigation}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
          />
        );
      case "login":
        return (
          <LoginRegister
            onLoginSuccess={handleLoginSuccess}
            initialMode="login"
          />
        );
      case "register":
        return (
          <LoginRegister
            onLoginSuccess={handleLoginSuccess}
            initialMode="register"
          />
        );
      case "about":
        return <AboutContact initialTab="about" />;
      case "contact":
        return <AboutContact initialTab="contact" />;
      default:
        return (
          <Home
            user={user}
            allMovies={allMovies}
            onNavigate={handleNavigation}
            onSelectMovie={handleSelectMovie}
            onUserUpdate={handleUserUpdate}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col selection:bg-red-600 selection:text-white" id="cineverse-application-root">
      
      {/* Top Navigation Bar */}
      <Navbar
        user={user}
        onNavigate={handleNavigation}
        currentRoute={currentRoute}
        onSearch={handleSearch}
        onLogout={handleLogout}
      />

      {/* Main viewport area with subtle slide and fade anims */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentRoute + (selectedMovieId || "")}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full"
          >
            {renderPageContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Cinematic Footer element */}
      <Footer onNavigate={handleNavigation} />

    </div>
  );
}
