import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Play, TrendingUp, Calendar, Trophy, Users, MessageSquare, Compass, ArrowRight, Mail, Sparkles, Star } from "lucide-react";
import { Movie, Review, User } from "../types";
import HeroSection from "../components/HeroSection";
import MovieCard from "../components/MovieCard";
import RatingStars from "../components/RatingStars";
import { api } from "../utils/api";

interface HomeProps {
  user: User | null;
  allMovies: Movie[];
  onNavigate: (route: string) => void;
  onSelectMovie: (id: string) => void;
  onUserUpdate: (updatedUser: User) => void;
}

export default function Home({
  user,
  allMovies,
  onNavigate,
  onSelectMovie,
  onUserUpdate,
}: HomeProps) {
  const [latestReviews, setLatestReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Pick a featured movie (e.g. Interstellar)
  const featuredMovie = allMovies.find((m) => m.id === "interstellar") || allMovies[0];

  // Group movies for sections
  const trendingMovies = allMovies.slice(0, 6);
  const topRatedMovies = [...allMovies].sort((a, b) => b.rating - a.rating).slice(0, 6);
  const upcomingMovies = allMovies.filter((m) => m.year >= 2023).slice(0, 6);
  const nowPlayingMovies = [...allMovies].reverse().slice(0, 6);

  // Popular Actors Meta
  const actors = [
    { name: "Matthew McConaughey", role: "Cooper", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200" },
    { name: "Timothée Chalamet", role: "Paul Atreides", image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200" },
    { name: "Michelle Yeoh", role: "Evelyn Wang", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200" },
    { name: "Leonardo DiCaprio", role: "Cobb", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200" },
    { name: "Emma Stone", role: "Mia", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200" },
    { name: "Daniel Kaluuya", role: "Chris Washington", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200" },
  ];

  // Genres for category list
  const categories = ["Sci-Fi", "Action", "Drama", "Adventure", "Thriller", "Romance", "Comedy", "Animation", "Crime", "Mystery"];

  useEffect(() => {
    async function loadRecentReviews() {
      try {
        setReviewsLoading(true);
        const data = await api.getReviews({ limit: 4 });
        setLatestReviews(data);
      } catch (e) {
        console.error("Failed to load global reviews", e);
      } finally {
        setReviewsLoading(false);
      }
    }
    loadRecentReviews();
  }, []);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
    }
  };

  const handleGenreClick = (genre: string) => {
    // Navigate to movies with a pre-selected genre filter
    onNavigate(`movies?genre=${encodeURIComponent(genre)}`);
  };

  return (
    <div className="space-y-16 pb-16" id="home-page-container">
      {/* Featured Hero Banner */}
      {featuredMovie && (
        <HeroSection
          movie={featuredMovie}
          user={user}
          onViewDetails={onSelectMovie}
          onWatchlistToggle={onUserUpdate}
        />
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-16">
        
        {/* Dynamic Genre Categories */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Compass className="text-red-600" />
            Explore Categories
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {categories.map((genre) => (
              <motion.button
                key={genre}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleGenreClick(genre)}
                className="px-4 py-2 glass-btn hover:bg-red-600 hover:text-white border border-white/5 text-slate-200 font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                {genre}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Trending Movies Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="text-red-600 animate-bounce" />
              Trending Movies
            </h2>
            <button
              onClick={() => onNavigate("movies")}
              className="text-xs font-semibold text-red-500 hover:text-red-400 flex items-center gap-1 transition-all"
            >
              See All <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {trendingMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                user={user}
                onMovieClick={onSelectMovie}
                onWatchlistToggle={onUserUpdate}
                onFavoriteToggle={onUserUpdate}
              />
            ))}
          </div>
        </div>

        {/* Gemini AI Recommendations Banner block */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/15 to-amber-600/15 rounded-3xl blur-2xl" />
          <div className="relative glass-panel p-6 md:p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden shadow-2xl">
            <div className="space-y-2 text-center md:text-left">
              <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono uppercase">
                <Sparkles size={10} className="fill-current" />
                Gemini LLM Powered
              </span>
              <h3 className="text-xl md:text-2xl font-bold text-white">
                Discover tailored movies with CineVerse AI
              </h3>
              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                Connect your account and let our Gemini intelligence scanner construct custom cinematic recommendations matching your favorite genres, rating weights, and watchlist curators!
              </p>
            </div>
            <button
              id="btn-goto-ai"
              onClick={() => {
                if (user) {
                  onNavigate("profile"); // Recommendations reside inside profile / watchlist widgets
                  setTimeout(() => {
                    document.getElementById("ai-recs-widget")?.scrollIntoView({ behavior: "smooth" });
                  }, 500);
                } else {
                  alert("Please sign in or register to experience personalized AI recommendations!");
                  onNavigate("login");
                }
              }}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-[#E50914] hover:from-amber-600 hover:to-[#B91C1C] text-slate-950 hover:text-white font-extrabold text-xs md:text-sm rounded-xl shadow-lg shadow-red-950/20 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              Get AI Recommendations
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Now Playing Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <Play className="text-red-600 fill-current" size={18} />
              Now Playing
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {nowPlayingMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                user={user}
                onMovieClick={onSelectMovie}
                onWatchlistToggle={onUserUpdate}
                onFavoriteToggle={onUserUpdate}
              />
            ))}
          </div>
        </div>

        {/* Top Rated Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="text-amber-500 fill-current" size={18} />
              Top Rated Gems
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {topRatedMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                user={user}
                onMovieClick={onSelectMovie}
                onWatchlistToggle={onUserUpdate}
                onFavoriteToggle={onUserUpdate}
              />
            ))}
          </div>
        </div>

        {/* Upcoming Movies Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <Calendar className="text-red-600" size={18} />
              Upcoming Masterpieces
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {upcomingMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                user={user}
                onMovieClick={onSelectMovie}
                onWatchlistToggle={onUserUpdate}
                onFavoriteToggle={onUserUpdate}
              />
            ))}
          </div>
        </div>

        {/* Popular Actors Grid */}
        <div className="space-y-6">
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Users className="text-red-600" size={18} />
            Popular Actors
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
            {actors.map((actor, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -6 }}
                className="glass-card rounded-2xl p-4 text-center space-y-3 hover:border-white/20 hover:bg-white/10 transition-all duration-300"
              >
                <img
                  src={actor.image}
                  alt={actor.name}
                  className="w-16 h-16 rounded-full object-cover mx-auto bg-slate-800/60 border border-white/10 p-0.5"
                />
                <div>
                  <h4 className="font-bold text-white text-xs truncate leading-tight">{actor.name}</h4>
                  <p className="text-[10px] text-red-500 font-medium truncate mt-0.5">{actor.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Latest Reviews Feed widget */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <MessageSquare className="text-red-600" size={18} />
              Latest CineVerse Reviews
            </h2>
            <button
              onClick={() => onNavigate("reviews")}
              className="text-xs font-semibold text-red-500 hover:text-red-400 flex items-center gap-1 transition-all"
            >
              All Feeds <ArrowRight size={14} />
            </button>
          </div>

          {reviewsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-24 bg-white/5 rounded-2xl animate-pulse" />
              <div className="h-24 bg-white/5 rounded-2xl animate-pulse" />
            </div>
          ) : latestReviews.length === 0 ? (
            <div className="p-8 glass-card rounded-2xl text-center text-slate-400 text-xs">
              No reviews written on the platform yet. Be the first to publish movie ratings!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {latestReviews.map((review) => (
                <div
                  key={review.id}
                  onClick={() => onSelectMovie(review.movieId)}
                  className="glass-card hover:bg-white/10 hover:border-white/20 p-5 rounded-2xl flex gap-4 transition-all duration-300 cursor-pointer shadow-md"
                >
                  <img
                    src={review.moviePoster}
                    alt={review.movieTitle}
                    className="w-14 aspect-[2/3] object-cover rounded-xl bg-slate-800 shadow shrink-0 border border-white/5"
                  />
                  <div className="space-y-2 overflow-hidden flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-xs truncate max-w-[150px] sm:max-w-[200px]">
                          {review.movieTitle}
                        </h4>
                        <p className="text-[10px] text-white/40 mt-0.5">
                          Review by <span className="font-semibold text-white/80">{review.username}</span>
                        </p>
                      </div>
                      <div className="bg-white/10 px-2 py-0.5 rounded border border-white/10 text-[10px] text-amber-400 font-bold font-mono flex items-center gap-0.5 shrink-0">
                        <Star size={10} className="fill-current" />
                        {review.rating}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {review.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Newsletter Signup Banner */}
        <div className="glass-panel rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-xl mx-auto space-y-4 relative z-10">
            <Mail className="mx-auto text-red-500 animate-pulse" size={32} />
            <h3 className="text-xl md:text-2xl font-bold text-white">Subscribe to the CineVerse Deck</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Join thousands of cinephiles and critics. Get weekly curated listings, trending movie summaries, and exclusive director updates delivered directly to your inbox.
            </p>

            {newsletterSubscribed ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-red-600/15 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold"
              >
                Welcome to the Deck! Thank you for subscribing.
              </motion.div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2 max-w-md mx-auto pt-2">
                <input
                  id="newsletter-email-input"
                  type="email"
                  placeholder="Enter your email address..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                  required
                />
                <button
                  id="btn-newsletter-subscribe"
                  type="submit"
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/20 transition-colors cursor-pointer shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
