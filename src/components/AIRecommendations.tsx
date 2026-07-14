import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, BrainCircuit, ArrowRight, Star, AlertCircle, Compass } from "lucide-react";
import { Movie, User } from "../types";
import { api } from "../utils/api";

interface AIRecommendationsProps {
  user: User | null;
  allMovies: Movie[];
  onMovieClick: (id: string) => void;
}

interface AIRecResponse {
  introduction: string;
  recommendedCineverseIds: string[];
  reasoning: string[];
  externalSuggestions: Array<{ title: string; year: number; genres: string[]; reason: string }>;
}

export default function AIRecommendations({
  user,
  allMovies,
  onMovieClick,
}: AIRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<AIRecResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const steps = [
    "Analyzing your cinephile profile...",
    "Scanning the CineVerse catalog of masterpieces...",
    "Cross-referencing your favorite genres and history...",
    "Curating the ultimate personalized recommendation deck...",
  ];

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % steps.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingStep(0);
      const data = await api.getAiRecommendations();
      setRecommendations(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate AI recommendations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load once on mount or when user changes
    loadRecommendations();
  }, [user?.id]);

  // Map recommended ID strings to actual CineVerse movie objects
  const localRecommendedMovies = recommendations
    ? recommendations.recommendedCineverseIds
        .map((id) => allMovies.find((m) => m.id === id))
        .filter((m): m is Movie => !!m)
    : [];

  return (
    <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-8 relative overflow-hidden shadow-2xl" id="ai-recs-widget">
      {/* Decorative background visual elements */}
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#E50914]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-[#FACC15]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 relative z-10">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Sparkles className="text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.4)] animate-pulse" />
            CineVerse AI Recommendations
          </h2>
          <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
            Powered by Gemini AI, analyzing your favorite genres, movie ratings, watchlists, and review achievements to curate the perfect movie matches.
          </p>
        </div>

        <button
          id="btn-recalculate-ai"
          onClick={loadRecommendations}
          disabled={loading}
          className="px-5 py-2.5 bg-gradient-to-r from-[#E50914] to-[#FACC15] hover:opacity-90 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow-[0_0_20px_rgba(250,204,21,0.3)] transition-all flex items-center justify-center gap-2 shrink-0 self-start md:self-center border border-white/20"
        >
          <BrainCircuit size={15} />
          {loading ? "Thinking..." : "Recalculate Recommendations"}
        </button>
      </div>

      {/* Content Area */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading-rec"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-16 flex flex-col items-center justify-center space-y-6 text-center"
          >
            {/* Spinning Loader icon */}
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-red-600/20 border-t-red-600 animate-spin" />
              <BrainCircuit className="absolute inset-0 m-auto text-amber-400 animate-pulse" size={24} />
            </div>

            <div className="space-y-2 max-w-sm">
              <h3 className="text-sm font-semibold text-white">Generating your movie deck...</h3>
              <p className="text-xs text-slate-400 min-h-[3rem] transition-all duration-300">
                {steps[loadingStep]}
              </p>
            </div>
          </motion.div>
        ) : error ? (
          <motion.div
            key="error-rec"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 bg-red-950/20 border border-red-500/20 rounded-2xl flex flex-col items-center text-center space-y-3"
          >
            <AlertCircle className="text-red-500" size={32} />
            <h3 className="text-slate-200 font-bold">Failed to load AI Suggestions</h3>
            <p className="text-xs text-red-400 max-w-md leading-relaxed">
              {error}
            </p>
            <button
              id="btn-retry-ai"
              onClick={loadRecommendations}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-white"
            >
              Retry
            </button>
          </motion.div>
        ) : recommendations ? (
          <motion.div
            key="content-rec"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8 relative z-10"
          >
            {/* Introduction message */}
            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md shadow-inner">
              <p className="text-sm text-slate-200 leading-relaxed italic">
                "{recommendations.introduction}"
              </p>
            </div>

            {/* Curated from CineVerse Grid */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-4 bg-red-500 rounded-full" />
                Curated from our Catalog
              </h3>
              
              {localRecommendedMovies.length === 0 ? (
                <p className="text-xs text-slate-500">No matching movies found in catalog.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {localRecommendedMovies.map((movie, index) => {
                    const reason = recommendations.reasoning[index] || "Matching your movie favorites.";
                    return (
                      <div
                        key={movie.id}
                        id={`ai-rec-card-${movie.id}`}
                        onClick={() => onMovieClick(movie.id)}
                        className="group flex gap-4 glass-card hover:bg-white/10 hover:border-white/20 rounded-2xl p-4 cursor-pointer transition-all duration-300 shadow-lg"
                      >
                        <img
                          src={movie.posterUrl}
                          alt={movie.title}
                          className="w-20 md:w-24 aspect-[2/3] object-cover rounded-xl bg-slate-900 shrink-0 shadow border border-white/5"
                        />
                        <div className="space-y-2 flex flex-col justify-center">
                          <div>
                            <h4 className="font-bold text-white text-sm group-hover:text-amber-400 transition-colors">
                              {movie.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-300 font-mono">
                              <span>{movie.year}</span>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 text-amber-400 font-bold">
                                <Star size={10} className="fill-current" />
                                {movie.rating}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                            {reason}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Real World suggestions */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
                Real-World Masterpiece Suggestions
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendations.externalSuggestions.map((ext, idx) => (
                  <div
                    key={idx}
                    className="glass-card hover:bg-white/10 hover:border-white/20 p-5 rounded-2xl transition-all duration-300 space-y-3 shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-white text-sm">
                          {ext.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Released: {ext.year}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {ext.genres.slice(0, 2).map((g) => (
                          <span
                            key={g}
                            className="text-[9px] bg-white/10 border border-white/10 text-slate-300 px-2 py-0.5 rounded-full font-semibold"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {ext.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-8">
            <Compass className="mx-auto text-slate-700 mb-3" size={32} />
            <p className="text-slate-400 text-sm">Click "Recalculate Recommendations" to request your personalized Gemini list!</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
