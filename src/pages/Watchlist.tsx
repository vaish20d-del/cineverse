import React, { useState } from "react";
import { Bookmark, Eye, Heart, Film, ArrowRight } from "lucide-react";
import { Movie, User } from "../types";
import MovieCard from "../components/MovieCard";

interface WatchlistProps {
  user: User | null;
  allMovies: Movie[];
  onSelectMovie: (id: string) => void;
  onUserUpdate: (updatedUser: User) => void;
  onNavigate: (route: string) => void;
}

export default function Watchlist({
  user,
  allMovies,
  onSelectMovie,
  onUserUpdate,
  onNavigate,
}: WatchlistProps) {
  const [activeTab, setActiveTab] = useState<"watchlist" | "watched" | "favorites">("watchlist");

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-6 px-4" id="watchlist-login-wall">
        <div className="p-4 bg-[#E50914]/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-red-500 border border-[#E50914]/20 shadow-[0_0_15px_rgba(229,9,20,0.2)]">
          <Bookmark size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">Track Your Film History</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Create an account or sign in to save watchlist drafts, mark favorites, track watched films, and receive dynamic AI-powered Gemini movie suggestions.
          </p>
        </div>
        <div className="flex gap-4 justify-center pt-2">
          <button
            id="btn-watchlist-login"
            onClick={() => onNavigate("login")}
            className="px-5 py-2.5 bg-[#E50914] hover:bg-[#B91C1C] text-white font-bold text-xs rounded-xl shadow-lg transition-all duration-300 cursor-pointer"
          >
            Sign In
          </button>
          <button
            id="btn-watchlist-register"
            onClick={() => onNavigate("register")}
            className="px-5 py-2.5 glass-btn text-slate-300 hover:text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Register
          </button>
        </div>
      </div>
    );
  }

  // Filter movies based on user profiles list
  const watchlistMovies = allMovies.filter((m) => user.watchlist.includes(m.id));
  const watchedMovies = allMovies.filter((m) => user.watched.includes(m.id));
  const favoriteMovies = allMovies.filter((m) => user.favorites.includes(m.id));

  // Determine current display list
  const currentMovies =
    activeTab === "watchlist"
      ? watchlistMovies
      : activeTab === "watched"
      ? watchedMovies
      : favoriteMovies;

  const tabConfigs = [
    { id: "watchlist", label: "Watchlist", count: watchlistMovies.length, icon: <Bookmark size={14} /> },
    { id: "watched", label: "Watched", count: watchedMovies.length, icon: <Eye size={14} /> },
    { id: "favorites", label: "Favorites", count: favoriteMovies.length, icon: <Heart size={14} /> },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8" id="watchlist-dashboard-page">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-white">My Film Library</h1>
        <p className="text-xs text-slate-400">
          Track and organize your film collections, watches, and absolute favorite masterpieces.
        </p>
      </div>

      {/* Tabs navigation bar */}
      <div className="flex border-b border-white/10 gap-1.5 pb-0.5">
        {tabConfigs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`watchlist-tab-btn-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3.5 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                isActive
                  ? "border-[#E50914] text-red-500 bg-white/5 rounded-t-xl backdrop-blur-sm"
                  : "border-transparent text-slate-400 hover:text-white hover:bg-white/5 rounded-t-xl"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-[10px] text-slate-300 font-mono font-semibold border border-white/5">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content Grid */}
      {currentMovies.length === 0 ? (
        <div className="text-center py-24 glass-panel rounded-2xl p-6 shadow-xl">
          <Film className="mx-auto text-slate-500 mb-3" size={32} />
          <h3 className="text-white font-bold mb-1">
            {activeTab === "watchlist"
              ? "Your watchlist is empty"
              : activeTab === "watched"
              ? "You haven't tracked any watched movies"
              : "No favorite movies marked yet"}
          </h3>
          <p className="text-slate-300 text-xs max-w-sm mx-auto leading-relaxed mb-6">
            {activeTab === "watchlist"
              ? "Browse through our collection of classics and add upcoming films or toprated blockbusters to your queue."
              : activeTab === "watched"
              ? "Track movies you have watched in theaters or streaming, write detailed critiques, and unlock Cine Critic achievements."
              : "Mark your absolute favorites inside the movie catalog to personalize your profile and AI recommendation weights."}
          </p>
          <button
            id="btn-watchlist-browse"
            onClick={() => onNavigate("movies")}
            className="px-5 py-2.5 bg-[#E50914] hover:bg-[#B91C1C] text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950/20 transition-all flex items-center gap-2 mx-auto cursor-pointer"
          >
            Browse Movies Catalog
            <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {currentMovies.map((movie) => (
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
      )}
    </div>
  );
}
