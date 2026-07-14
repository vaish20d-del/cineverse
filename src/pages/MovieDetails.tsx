import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Clock, Calendar, Film, Bookmark, Heart, Play, ArrowLeft, Eye, MessageSquare, AlertCircle } from "lucide-react";
import { Movie, User, MovieStats } from "../types";
import { api } from "../utils/api";
import RatingStars from "../components/RatingStars";
import ReviewSection from "../components/ReviewSection";
import MovieCard from "../components/MovieCard";
import { MovieDetailsSkeleton } from "../components/SkeletonLoader";

// Import Recharts for beautiful distribution statistics
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

interface MovieDetailsProps {
  movieId: string;
  user: User | null;
  onBack: () => void;
  onSelectMovie: (id: string) => void;
  onUserUpdate: (updatedUser: User) => void;
}

export default function MovieDetails({
  movieId,
  user,
  onBack,
  onSelectMovie,
  onUserUpdate,
}: MovieDetailsProps) {
  const [movieData, setMovieData] = useState<{ movie: Movie; stats: MovieStats } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTrailerModal, setShowTrailerModal] = useState(false);

  // Similar movies
  const [similarMovies, setSimilarMovies] = useState<Movie[]>([]);

  const loadMovieDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getMovieById(movieId);
      setMovieData(data);

      // Load similar movies based on genres
      const allMovies = await api.getMovies();
      const currentMovie = data.movie;
      const filtered = allMovies
        .filter((m) => m.id !== currentMovie.id)
        .filter((m) => m.genres.some((g) => currentMovie.genres.includes(g)))
        .slice(0, 4);
      setSimilarMovies(filtered);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load movie details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovieDetails();
    // Scroll to top on load
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [movieId]);

  if (loading) {
    return <MovieDetailsSkeleton />;
  }

  if (error || !movieData) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertCircle className="mx-auto text-red-500" size={48} />
        <h2 className="text-xl font-bold text-white">Something went wrong</h2>
        <p className="text-sm text-slate-400">{error || "Could not retrieve movie details."}</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
        >
          Go Back
        </button>
      </div>
    );
  }

  const { movie, stats } = movieData;
  const isWatchlisted = user?.watchlist.includes(movie.id);
  const isFavorite = user?.favorites.includes(movie.id);
  const isWatched = user?.watched.includes(movie.id);

  const handleWatchlist = async () => {
    if (!user) {
      alert("Please log in to add movies to your watchlist.");
      return;
    }
    try {
      const updatedUser = await api.toggleWatchlist(movie.id);
      onUserUpdate(updatedUser);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      alert("Please log in to mark favorites.");
      return;
    }
    try {
      const updatedUser = await api.toggleFavorite(movie.id);
      onUserUpdate(updatedUser);
    } catch (err) {
      console.error(err);
    }
  };

  const handleWatched = async () => {
    if (!user) {
      alert("Please log in to mark as watched.");
      return;
    }
    try {
      const updatedUser = await api.toggleWatched(movie.id);
      onUserUpdate(updatedUser);
    } catch (err) {
      console.error(err);
    }
  };

  // Convert distribution map to array for Recharts
  const distributionData = Object.entries(stats.ratingDistribution).map(([rating, count]) => ({
    rating: `${rating}★`,
    reviews: count,
  }));

  return (
    <div className="pb-16" id={`movie-details-container-${movie.id}`}>
      {/* Backdrop Section */}
      <div className="relative h-[40vh] md:h-[55vh] w-full bg-slate-950 overflow-hidden">
        <img
          src={movie.backdropUrl}
          alt={movie.title}
          className="w-full h-full object-cover opacity-45 scale-102"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        
        {/* Back Button */}
        <button
          id="btn-back-to-catalog"
          onClick={onBack}
          className="absolute top-6 left-4 md:left-8 z-20 px-4 py-2 bg-slate-950/80 hover:bg-red-600 border border-slate-800 hover:border-red-500 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back</span>
        </button>
      </div>

      {/* Details layout */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 relative -mt-32 md:-mt-48 z-10 space-y-12">
        
        {/* Top Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Column 1: Poster Image */}
          <div className="lg:col-span-1 space-y-4 max-w-sm mx-auto w-full">
            <div className="aspect-[2/3] rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl bg-[#1E293B]/40 group relative">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Floating trailer action overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  id="btn-poster-watch-trailer"
                  onClick={() => setShowTrailerModal(true)}
                  className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg hover:scale-110 transition-all cursor-pointer"
                >
                  <Play size={20} className="fill-current" />
                </button>
              </div>
            </div>

            {/* Quick Actions checklist button deck */}
            <div className="grid grid-cols-3 gap-2">
              <button
                id="btn-details-watchlist"
                onClick={handleWatchlist}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isWatchlisted
                    ? "bg-red-600/10 border-red-500/30 text-red-500 font-extrabold"
                    : "glass-btn text-slate-300 hover:text-white"
                }`}
              >
                <Bookmark size={14} className={isWatchlisted ? "fill-current" : ""} />
                <span>Watchlist</span>
              </button>

              <button
                id="btn-details-favorite"
                onClick={handleFavorite}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isFavorite
                    ? "bg-amber-500/15 border-amber-400/40 text-amber-500 font-extrabold"
                    : "glass-btn text-slate-300 hover:text-white"
                }`}
              >
                <Heart size={14} className={isFavorite ? "fill-current" : ""} />
                <span>Favorite</span>
              </button>

              <button
                id="btn-details-watched"
                onClick={handleWatched}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isWatched
                    ? "bg-emerald-600/10 border-emerald-500/30 text-emerald-400 font-extrabold"
                    : "glass-btn text-slate-300 hover:text-white"
                }`}
              >
                <Eye size={14} />
                <span>{isWatched ? "Watched" : "Track Seen"}</span>
              </button>
            </div>
          </div>

          {/* Column 2 & 3: Detailed Synopsis & Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-3 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {movie.releaseDate}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {movie.runtime} minutes
                </span>
                <span>•</span>
                <span className="text-red-500 font-bold">{movie.genres.join(", ")}</span>
              </div>

              <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
                {movie.title}
              </h1>
              
              <p className="text-sm md:text-base text-slate-400 italic font-semibold">
                "{movie.tagline}"
              </p>
            </div>

            {/* Synopsis */}
            <div className="glass-panel p-6 rounded-2xl space-y-3 shadow-xl">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Film size={14} className="text-red-500" />
                Synopsis
              </h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                {movie.overview}
              </p>
            </div>

            {/* Credits Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-card p-4 rounded-xl border border-white/5">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Director</span>
                <h4 className="font-bold text-white text-sm mt-0.5">{movie.director}</h4>
              </div>
              <div className="glass-card p-4 rounded-xl border border-white/5">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Popularity Score</span>
                <h4 className="font-bold text-white text-sm mt-0.5 font-mono">{movie.popularity} index points</h4>
              </div>
            </div>

            {/* Average Rating Statistics panel */}
            <div className="glass-panel rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center shadow-xl">
              {/* Rating Big Badge */}
              <div className="text-center space-y-1 bg-slate-950/40 backdrop-blur p-5 rounded-2xl border border-white/10 shadow-inner">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">CineScore rating</span>
                <div className="text-4xl font-extrabold text-white flex items-center justify-center gap-1">
                  <Star className="fill-amber-400 text-amber-400" size={28} />
                  <span>{stats.averageRating.toFixed(1)}</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  {stats.totalReviews} user review{stats.totalReviews > 1 ? "s" : ""}
                </p>
              </div>

              {/* Rating Distribution Recharts Graph */}
              <div className="md:col-span-2 h-28 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Critics rating distribution</span>
                <div className="w-full h-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distributionData} margin={{ top: 0, right: 0, left: -40, bottom: 0 }}>
                      <XAxis dataKey="rating" stroke="#64748b" fontSize={9} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={9} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0b0f19", border: "1px solid #334155", borderRadius: "8px" }}
                        labelStyle={{ color: "#ffffff", fontWeight: "bold", fontSize: 10 }}
                        itemStyle={{ color: "#ef4444", fontSize: 10 }}
                      />
                      <Bar dataKey="reviews" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Cast Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="w-1.5 h-4 bg-red-600 rounded-full" />
            Cast & Crew
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {movie.cast.map((actor, idx) => (
              <div key={idx} className="glass-card p-4 rounded-2xl text-center space-y-2 hover:border-white/20 transition-all duration-300">
                <img
                  src={actor.profileUrl}
                  alt={actor.name}
                  className="w-16 h-16 rounded-full object-cover mx-auto bg-slate-800/60 border border-white/5"
                />
                <div>
                  <h4 className="font-bold text-white text-xs truncate">{actor.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">{actor.character}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Youtube Video Embed section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="w-1.5 h-4 bg-red-600 rounded-full" />
            Official Cinematic Trailer
          </h2>
          <div className="aspect-video w-full bg-slate-950/40 backdrop-blur rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <iframe
              src={`https://www.youtube.com/embed/${movie.trailerId}?rel=0`}
              title={`${movie.title} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-none"
            />
          </div>
        </div>

        {/* Interactive Reviews Section */}
        <ReviewSection
          movieId={movie.id}
          movieTitle={movie.title}
          moviePoster={movie.posterUrl}
          user={user}
          onReviewAdded={loadMovieDetails} // Reload stats when a review is added/updated
        />

        {/* Similar Movies Section */}
        {similarMovies.length > 0 && (
          <div className="space-y-6 pt-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-4 bg-red-600 rounded-full" />
              Similar Masterpieces You Might Love
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {similarMovies.map((m) => (
                <MovieCard
                  key={m.id}
                  movie={m}
                  user={user}
                  onMovieClick={onSelectMovie}
                  onWatchlistToggle={onUserUpdate}
                  onFavoriteToggle={onUserUpdate}
                />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Embedded Trailer Modal Overlay (Quick Action) */}
      <AnimatePresence>
        {showTrailerModal && (
          <motion.div
            id="details-trailer-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50"
            onClick={() => setShowTrailerModal(false)}
          >
            <motion.div
              id="details-trailer-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-4xl aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <iframe
                src={`https://www.youtube.com/embed/${movie.trailerId}?autoplay=1&rel=0`}
                title={`${movie.title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-none"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
