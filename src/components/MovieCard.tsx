import React from "react";
import { motion } from "motion/react";
import { Star, Bookmark, Eye, Heart } from "lucide-react";
import { Movie, User } from "../types";
import { api } from "../utils/api";

interface MovieCardProps {
  key?: React.Key;
  movie: Movie;
  user: User | null;
  onMovieClick: (id: string) => void;
  onWatchlistToggle?: (updatedUser: User) => void;
  onFavoriteToggle?: (updatedUser: User) => void;
}

export default function MovieCard({
  movie,
  user,
  onMovieClick,
  onWatchlistToggle,
  onFavoriteToggle,
}: MovieCardProps) {
  const isWatchlisted = user?.watchlist.includes(movie.id);
  const isFavorite = user?.favorites.includes(movie.id);
  const isWatched = user?.watched.includes(movie.id);

  const handleWatchlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert("Please log in to mark favorites.");
      return;
    }
    try {
      const updatedUser = await api.toggleFavorite(movie.id);
      if (onFavoriteToggle) onFavoriteToggle(updatedUser);
    } catch (err: any) {
      console.error(err);
    }
  };

  return (
    <motion.div
      id={`movie-card-${movie.id}`}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group cursor-pointer relative glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col h-full"
      onClick={() => onMovieClick(movie.id)}
    >
      {/* Poster Image */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-950/40">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Dark subtle overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/30 opacity-70 group-hover:opacity-60 transition-opacity" />

        {/* Quick actions panel top-right */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-20">
          <button
            id={`btn-watchlist-${movie.id}`}
            title="Watchlist"
            onClick={handleWatchlist}
            className={`p-2 rounded-full backdrop-blur-md border transition-all duration-200 ${
              isWatchlisted
                ? "bg-red-600 border-red-500 text-white shadow-[0_0_10px_rgba(229,9,20,0.4)]"
                : "bg-slate-950/60 border-white/10 hover:border-white/30 text-slate-300 hover:text-white hover:scale-110"
            }`}
          >
            <Bookmark size={14} className={isWatchlisted ? "fill-current" : ""} />
          </button>
          
          <button
            id={`btn-favorite-${movie.id}`}
            title="Favorite"
            onClick={handleFavorite}
            className={`p-2 rounded-full backdrop-blur-md border transition-all duration-200 ${
              isFavorite
                ? "bg-amber-500 border-amber-400 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.4)]"
                : "bg-slate-950/60 border-white/10 hover:border-white/30 text-slate-300 hover:text-white hover:scale-110"
            }`}
          >
            <Heart size={14} className={isFavorite ? "fill-current" : ""} />
          </button>
        </div>

        {/* Info tags bottom-left inside image */}
        <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap gap-1.5 pointer-events-none">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 backdrop-blur-sm border border-white/10 text-white font-mono">
            {movie.year}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/90 text-slate-950 font-mono flex items-center gap-0.5">
            <Star size={10} className="fill-current" />
            {movie.rating.toFixed(1)}
          </span>
          {isWatched && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/90 text-white font-mono flex items-center gap-0.5">
              <Eye size={10} />
              Watched
            </span>
          )}
        </div>
      </div>

      {/* Card Details */}
      <div className="p-4 flex flex-col flex-grow bg-white/[0.02] border-t border-white/5">
        <h3 className="text-base font-bold text-white leading-tight line-clamp-1 group-hover:text-red-500 transition-colors">
          {movie.title}
        </h3>
        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed flex-grow">
          {movie.overview}
        </p>
        <div className="flex flex-wrap gap-1 mt-3">
          {movie.genres.slice(0, 2).map((g) => (
            <span
              key={g}
              className="text-[10px] bg-white/10 text-white/80 px-2.5 py-0.5 rounded-full border border-white/5"
            >
              {g}
            </span>
          ))}
          {movie.genres.length > 2 && (
            <span className="text-[10px] text-slate-500 self-center ml-1">
              +{movie.genres.length - 2} more
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
