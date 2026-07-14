import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Info, Bookmark, Star, X } from "lucide-react";
import { Movie, User } from "../types";
import { api } from "../utils/api";

interface HeroSectionProps {
  movie: Movie;
  user: User | null;
  onViewDetails: (id: string) => void;
  onWatchlistToggle?: (updatedUser: User) => void;
}

export default function HeroSection({
  movie,
  user,
  onViewDetails,
  onWatchlistToggle,
}: HeroSectionProps) {
  const [showTrailer, setShowTrailer] = useState(false);
  const isWatchlisted = user?.watchlist.includes(movie.id);

  const handleWatchlist = async () => {
    if (!user) {
      alert("Please log in to add movies to your watchlist.");
      return;
    }
    try {
      const updatedUser = await api.toggleWatchlist(movie.id);
      if (onWatchlistToggle) onWatchlistToggle(updatedUser);
    } catch (err: any) {
      console.error(err);
    }
  };

  return (
    <div className="relative h-[65vh] md:h-[80vh] w-full bg-[#0F172A] overflow-hidden flex items-end px-4 md:px-8 pb-12 md:pb-20" id="hero-banner">
      {/* Background Backdrop Image */}
      <div className="absolute inset-0">
        <img
          src={movie.backdropUrl}
          alt={movie.title}
          className="w-full h-full object-cover opacity-50 scale-105 animate-pulse"
          style={{ animationDuration: "12s" }}
        />
        {/* Cinema vignette overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-transparent to-transparent" />
      </div>

      {/* Decorative SVGs to simulate a backdrop scene with frosted blur reflections */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <svg className="absolute bottom-0 right-0 w-2/3 opacity-30" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="250" cy="250" r="150" fill="#E50914" filter="blur(110px)"/>
          <rect x="100" y="50" width="250" height="250" rx="20" fill="#FACC15" opacity="0.2" filter="blur(80px)"/>
        </svg>
      </div>

      {/* Content wrapper */}
      <div className="max-w-4xl relative z-10 space-y-4 md:space-y-6">
        {/* Title Badges */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-red-600 text-white font-mono font-bold uppercase text-[10px] tracking-widest px-2.5 py-1 rounded-md shadow-[0_0_15px_rgba(229,9,20,0.4)]">
            FEATURED MASTERPIECE
          </span>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 backdrop-blur-md border border-white/10 font-mono text-xs font-bold text-amber-400">
            <Star size={12} className="fill-current text-amber-400" />
            <span>{movie.rating.toFixed(1)} / 10</span>
          </div>
          <span className="text-slate-200 text-xs font-semibold">{movie.year}</span>
          <span className="text-slate-400 text-xs font-semibold">•</span>
          <span className="text-slate-200 text-xs font-semibold">{movie.runtime} mins</span>
        </div>

        {/* Title & Tagline */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-none">
            {movie.title}
          </h1>
          <p className="text-sm md:text-lg text-red-500 font-medium italic">
            "{movie.tagline}"
          </p>
        </div>

        {/* Synopsis overview */}
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-2xl line-clamp-3">
          {movie.overview}
        </p>

        {/* Genres tag list */}
        <div className="flex flex-wrap gap-2">
          {movie.genres.map((g) => (
            <span
              key={g}
              className="text-xs font-medium bg-white/10 backdrop-blur-md border border-white/10 text-white px-3 py-1 rounded-full"
            >
              {g}
            </span>
          ))}
        </div>

        {/* Primary Controls */}
        <div className="flex flex-wrap items-center gap-3.5 pt-2">
          <motion.button
            id="btn-hero-watch-trailer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowTrailer(true)}
            className="px-8 py-3 bg-[#E50914] hover:bg-[#B91C1C] text-white font-bold text-xs md:text-sm rounded-full shadow-[0_0_15px_rgba(229,9,20,0.4)] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Play size={16} className="fill-current" />
            Watch Trailer
          </motion.button>

          <motion.button
            id="btn-hero-view-details"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onViewDetails(movie.id)}
            className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/10 font-bold text-xs md:text-sm rounded-full backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Info size={16} />
            View Details
          </motion.button>

          <motion.button
            id="btn-hero-toggle-watchlist"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleWatchlist}
            className={`p-3 rounded-full border backdrop-blur-md transition-all cursor-pointer ${
              isWatchlisted
                ? "bg-[#FACC15] border-[#FACC15] text-[#0F172A] shadow-[0_0_15px_rgba(250,204,21,0.4)]"
                : "bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/15"
            }`}
          >
            <Bookmark size={16} className={isWatchlisted ? "fill-current" : ""} />
          </motion.button>
        </div>
      </div>

      {/* Trailer Video Player Dialog Modal Overlay */}
      <AnimatePresence>
        {showTrailer && (
          <motion.div
            id="trailer-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50"
          >
            <motion.div
              id="trailer-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-4xl aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800"
            >
              {/* Close button */}
              <button
                id="btn-close-trailer"
                onClick={() => setShowTrailer(false)}
                className="absolute top-4 right-4 z-20 p-2 bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white rounded-full transition-colors focus:outline-none cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* YouTube Embed */}
              <iframe
                id="youtube-trailer-iframe"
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
