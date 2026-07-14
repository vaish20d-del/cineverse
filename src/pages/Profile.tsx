import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { User, Movie, Review } from "../types";
import { api } from "../utils/api";
import { ACHIEVEMENTS } from "../data/moviesData";
import AIRecommendations from "../components/AIRecommendations";
import RatingStars from "../components/RatingStars";

// Icons
import { Award, Edit3, Heart, Eye, Bookmark, Save, Sparkles, MessageSquare, Compass, ShieldAlert, Star } from "lucide-react";

interface ProfileProps {
  user: User | null;
  allMovies: Movie[];
  onNavigate: (route: string) => void;
  onSelectMovie: (id: string) => void;
  onUserUpdate: (updatedUser: User) => void;
}

export default function Profile({
  user,
  allMovies,
  onNavigate,
  onSelectMovie,
  onUserUpdate,
}: ProfileProps) {
  // Editing bio & genres
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // User reviews
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  const availableGenres = ["Sci-Fi", "Action", "Drama", "Adventure", "Thriller", "Romance", "Comedy", "Animation", "Crime", "Mystery"];

  useEffect(() => {
    if (user) {
      setBio(user.bio);
      setSelectedGenres(user.favoriteGenres);
      loadUserReviews();
    }
  }, [user?.id]);

  const loadUserReviews = async () => {
    if (!user) return;
    try {
      setLoadingReviews(true);
      const data = await api.getReviews({ userId: user.id });
      setUserReviews(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingReviews(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-6 px-4" id="profile-login-wall">
        <div className="p-4 bg-red-600/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-red-500 border border-red-500/20">
          <Award size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">Create Your Profile</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Unlock film achievements, curate custom genres, read your reviews history, and get dynamic Gemini recommendations by logging in or registering.
          </p>
        </div>
        <button
          id="btn-profile-login-redirect"
          onClick={() => onNavigate("login")}
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedUser = await api.updateProfile({
        bio,
        favoriteGenres: selectedGenres,
      });
      onUserUpdate(updatedUser);
      setEditing(false);
    } catch (err: any) {
      alert(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleGenreToggle = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-12" id="user-profile-page">
      
      {/* Profile Header Block */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl flex flex-col md:flex-row items-center md:items-start gap-8">
        
        {/* User avatar picture */}
        <div className="relative shrink-0">
          <img
            src={user.avatarUrl}
            alt={user.username}
            className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-slate-950/40 backdrop-blur-md border-2 border-[#E50914] p-1 object-cover"
          />
          <span className="absolute bottom-1 right-1 bg-red-600 border border-slate-950 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold text-white uppercase shadow-[0_0_10px_rgba(229,9,20,0.5)]">
            Critic
          </span>
        </div>

        {/* User Details */}
        <div className="flex-1 space-y-4 text-center md:text-left w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                {user.username}
              </h1>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Member since {new Date(user.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long" })}
              </p>
            </div>

            <button
              id="btn-edit-profile-toggle"
              onClick={() => {
                if (editing) {
                  handleSave();
                } else {
                  setEditing(true);
                }
              }}
              disabled={saving}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 self-center md:self-start cursor-pointer ${
                editing
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg"
                  : "glass-btn text-slate-300"
              }`}
            >
              {editing ? <Save size={14} /> : <Edit3 size={14} />}
              <span>{editing ? (saving ? "Saving..." : "Save Profile") : "Edit Profile"}</span>
            </button>
          </div>

          {/* Biography text */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Bio</span>
            {editing ? (
              <textarea
                id="edit-bio-input"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full glass-input text-xs text-white p-3 rounded-xl focus:outline-none transition-colors"
              />
            ) : (
              <p className="text-slate-200 text-xs md:text-sm leading-relaxed max-w-2xl bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/5">
                {user.bio}
              </p>
            )}
          </div>

          {/* Favorite genres display/edit */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Favorite Genres</span>
            {editing ? (
              <div className="flex flex-wrap gap-1.5">
                {availableGenres.map((g) => {
                  const isSelected = selectedGenres.includes(g);
                  return (
                    <button
                      key={g}
                      id={`btn-genre-toggle-${g}`}
                      type="button"
                      onClick={() => handleGenreToggle(g)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#E50914] border-[#E50914] text-white shadow-[0_0_10px_rgba(229,9,20,0.4)]"
                          : "glass-btn text-slate-400 hover:text-white"
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                {user.favoriteGenres.length === 0 ? (
                  <span className="text-slate-500 text-xs italic">No favorite genres selected yet. Edit profile to choose yours!</span>
                ) : (
                  user.favoriteGenres.map((g) => (
                    <span
                      key={g}
                      className="px-2.5 py-1 bg-red-600/10 border border-red-500/20 text-red-500 text-[10px] font-bold rounded-lg"
                    >
                      {g}
                    </span>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats counter summary deck */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-all duration-300 shadow-lg">
          <div className="p-3 bg-red-600/10 rounded-xl text-red-500">
            <MessageSquare size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Reviews Posted</span>
            <span className="text-xl font-bold text-white font-mono">{userReviews.length}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-all duration-300 shadow-lg">
          <div className="p-3 bg-emerald-600/10 rounded-xl text-emerald-500">
            <Eye size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Films Watched</span>
            <span className="text-xl font-bold text-white font-mono">{user.watched.length}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-all duration-300 shadow-lg">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <Heart size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">My Favorites</span>
            <span className="text-xl font-bold text-white font-mono">{user.favorites.length}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-all duration-300 shadow-lg">
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500">
            <Award size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Achievements</span>
            <span className="text-xl font-bold text-white font-mono">{user.achievements.length}</span>
          </div>
        </div>
      </div>

      {/* Achievements Badges Gallery Block */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Award className="text-red-500" />
          Critic Achievements
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = user.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                id={`achievement-card-${ach.id}`}
                className={`border rounded-2xl p-4 space-y-3 transition-all flex flex-col justify-between ${
                  isUnlocked
                    ? "bg-gradient-to-br from-amber-500/15 to-red-600/5 border-amber-500/30 text-white shadow-xl"
                    : "glass-card border-white/5 text-slate-500 opacity-50"
                }`}
              >
                <div className="space-y-1.5">
                  <div className={`p-2.5 rounded-xl w-fit ${isUnlocked ? "bg-amber-500 text-slate-950" : "bg-slate-950 text-slate-600"}`}>
                    <Award size={16} />
                  </div>
                  <h4 className={`font-bold text-xs ${isUnlocked ? "text-amber-400" : "text-slate-400"}`}>
                    {ach.title}
                  </h4>
                  <p className="text-[10px] leading-normal leading-relaxed text-slate-400">
                    {ach.description}
                  </p>
                </div>

                <span className={`text-[9px] font-bold font-mono uppercase tracking-wider block mt-2 px-2 py-0.5 rounded text-center border ${
                  isUnlocked
                    ? "bg-amber-500/20 border-amber-500/20 text-amber-500"
                    : "bg-slate-950/60 border-slate-800 text-slate-600"
                }`}>
                  {isUnlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gemini Recommendation Dashboard Panel */}
      <AIRecommendations
        user={user}
        allMovies={allMovies}
        onMovieClick={onSelectMovie}
      />

      {/* My Critique Log history list */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="text-red-500" />
          My Written Reviews
        </h2>

        {loadingReviews ? (
          <div className="h-24 bg-white/5 rounded-2xl animate-pulse" />
        ) : userReviews.length === 0 ? (
          <div className="p-8 glass-panel rounded-2xl text-center text-slate-400 text-xs shadow-xl">
            You haven't written any movie critiques on CineVerse yet. Select a movie from our catalog and share your review!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {userReviews.map((review) => (
              <div
                key={review.id}
                onClick={() => onSelectMovie(review.movieId)}
                className="glass-card hover:bg-white/10 hover:border-white/20 p-5 rounded-2xl flex gap-4 transition-all duration-300 cursor-pointer shadow-xl"
              >
                <img
                  src={review.moviePoster}
                  alt={review.movieTitle}
                  className="w-14 aspect-[2/3] object-cover rounded-xl bg-slate-800 shadow shrink-0 border border-white/5"
                />
                <div className="space-y-2 overflow-hidden flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-white text-xs truncate max-w-[200px]">
                        {review.movieTitle}
                      </h4>
                      <p className="text-[10px] text-white/40 mt-0.5">
                        Posted {new Date(review.createdAt).toLocaleDateString()}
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

    </div>
  );
}
