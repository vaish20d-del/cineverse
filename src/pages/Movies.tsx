import React, { useState, useEffect } from "react";
import { Search, SlidersHorizontal, Grid, RotateCcw, X, Star } from "lucide-react";
import { Movie, User } from "../types";
import { api } from "../utils/api";
import MovieCard from "../components/MovieCard";
import { MovieCardSkeleton } from "../components/SkeletonLoader";

interface MoviesProps {
  user: User | null;
  allMovies: Movie[];
  onSelectMovie: (id: string) => void;
  onUserUpdate: (updatedUser: User) => void;
  initialGenre?: string;
  initialSearch?: string;
}

export default function Movies({
  user,
  allMovies,
  onSelectMovie,
  onUserUpdate,
  initialGenre = "",
  initialSearch = "",
}: MoviesProps) {
  // State for current movies list
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(initialSearch);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedRating, setSelectedRating] = useState("");
  const [sortBy, setSortBy] = useState("popularity");

  // Load and populate unique years & genres dynamically for filters
  const uniqueYears = Array.from(new Set(allMovies.map((m) => m.year))).sort((a, b) => b - a);
  const uniqueGenres = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Drama", "Family", "Fantasy", "History", "Music", "Mystery", "Romance", "Sci-Fi", "Thriller"];

  // Fetch movies from server dynamically based on filters
  const fetchFilteredMovies = async () => {
    try {
      setLoading(true);
      const data = await api.getMovies({
        search,
        genre: selectedGenre,
        year: selectedYear,
        rating: selectedRating,
        sortBy,
      });
      setMovies(data);
    } catch (err) {
      console.error("Failed to fetch filtered movies from server:", err);
      // Fallback to client-side filtering if server fails
      let localFiltered = [...allMovies];
      if (search) {
        const term = search.toLowerCase();
        localFiltered = localFiltered.filter((m) => m.title.toLowerCase().includes(term) || m.director.toLowerCase().includes(term));
      }
      if (selectedGenre) {
        localFiltered = localFiltered.filter((m) => m.genres.includes(selectedGenre));
      }
      if (selectedYear) {
        localFiltered = localFiltered.filter((m) => m.year === parseInt(selectedYear, 10));
      }
      if (selectedRating) {
        localFiltered = localFiltered.filter((m) => m.rating >= parseFloat(selectedRating));
      }
      setMovies(localFiltered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredMovies();
  }, [search, selectedGenre, selectedYear, selectedRating, sortBy]);

  // Synchronize initial prop parameters on changes
  useEffect(() => {
    if (initialGenre) setSelectedGenre(initialGenre);
    if (initialSearch) setSearch(initialSearch);
  }, [initialGenre, initialSearch]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedGenre("");
    setSelectedYear("");
    setSelectedRating("");
    setSortBy("popularity");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8" id="movies-catalog-page">
      {/* Header and Info */}
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-white">Movie Catalog</h1>
        <p className="text-xs text-slate-400">
          Browse through {movies.length} cinematic achievements. Filter, sort, and discover hidden gems.
        </p>
      </div>

      {/* Filter and Control Toolbar */}
      <div className="glass-panel rounded-2xl p-5 md:p-6 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          {/* Live Search Input */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              id="catalog-search-input"
              type="text"
              placeholder="Search by film title, director, keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input rounded-xl pl-11 pr-10 py-3 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            {search && (
              <button
                id="btn-clear-search"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Quick Toolbar Stats / Sort */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <SlidersHorizontal size={14} className="text-red-500" />
              <span>Sort By:</span>
            </div>
            <select
              id="catalog-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#1E293B]/40 backdrop-blur-sm border border-white/10 text-xs text-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-red-600"
            >
              <option value="popularity">Popularity Index</option>
              <option value="newest">Release Year (Newest)</option>
              <option value="highest">Critics Rating (Highest)</option>
            </select>

            <button
              id="btn-reset-filters"
              onClick={handleResetFilters}
              className="p-2.5 glass-btn text-slate-300 hover:text-red-500 rounded-xl text-xs flex items-center gap-1.5 transition-all"
              title="Reset Filters"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline font-semibold">Reset</span>
            </button>
          </div>
        </div>

        {/* Dropdown filters grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-4">
          {/* Genre selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Genre</label>
            <select
              id="filter-genre-select"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full bg-[#1E293B]/40 backdrop-blur-sm border border-white/10 text-xs text-slate-200 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="">All Genres</option>
              {uniqueGenres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          {/* Year selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Release Year</label>
            <select
              id="filter-year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-[#1E293B]/40 backdrop-blur-sm border border-white/10 text-xs text-slate-200 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="">All Years</option>
              {uniqueYears.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>

          {/* Min Rating selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Min Rating</label>
            <select
              id="filter-rating-select"
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className="w-full bg-[#1E293B]/40 backdrop-blur-sm border border-white/10 text-xs text-slate-200 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="">Any Rating</option>
              <option value="9">9.0+ Critics Choice</option>
              <option value="8.5">8.5+ Highly Recommended</option>
              <option value="8">8.0+ Good Quality</option>
            </select>
          </div>
        </div>
      </div>

      {/* Movie Results Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {Array.from({ length: 12 }).map((_, idx) => (
            <MovieCardSkeleton key={idx} />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-24 glass-panel rounded-2xl p-6">
          <Grid className="mx-auto text-slate-500 mb-3" size={36} />
          <h3 className="text-white font-bold mb-1">No movies matched your filter</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed mb-4">
            Try adjusting your search queries or resetting filters to browse our wider collection of award-winning cinema.
          </p>
          <button
            id="btn-catalog-reset"
            onClick={handleResetFilters}
            className="px-6 py-2.5 bg-[#E50914] hover:bg-[#B91C1C] text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950/30 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {movies.map((movie) => (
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
