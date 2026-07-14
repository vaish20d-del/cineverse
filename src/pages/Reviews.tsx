import React, { useState, useEffect } from "react";
import { MessageSquare, Star, ThumbsUp, Check, AlertCircle } from "lucide-react";
import { Review, User } from "../types";
import { api } from "../utils/api";
import RatingStars from "../components/RatingStars";
import { ReviewSkeleton } from "../components/SkeletonLoader";

interface ReviewsProps {
  user: User | null;
  onSelectMovie: (id: string) => void;
}

export default function Reviews({ user, onSelectMovie }: ReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAllReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getReviews();
      setReviews(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load global review deck.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllReviews();
  }, []);

  const handleLike = async (reviewId: string) => {
    if (!user) {
      alert("Please log in to like reviews.");
      return;
    }
    try {
      const { likes } = await api.likeReview(reviewId);
      setReviews(reviews.map((r) => (r.id === reviewId ? { ...r, likes } : r)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    if (!user) {
      alert("Please log in to mark reviews as helpful.");
      return;
    }
    try {
      const { helpfulUsers } = await api.markReviewHelpful(reviewId);
      setReviews(
        reviews.map((r) => (r.id === reviewId ? { ...r, helpfulUsers } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8" id="global-reviews-feed-page">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <MessageSquare className="text-red-500" />
          Global Reviews
        </h1>
        <p className="text-xs text-slate-400">
          Explore written critique, ratings, and discussions from the CineVerse cinephile community.
        </p>
      </div>

      {/* Review Feeds */}
      {loading ? (
        <div className="space-y-4">
          <ReviewSkeleton />
          <ReviewSkeleton />
          <ReviewSkeleton />
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 bg-red-950/30 border border-red-500/20 p-4 rounded-xl text-red-400">
          <AlertCircle size={18} />
          <span className="text-sm">{error}</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <MessageSquare className="mx-auto text-slate-600 mb-3" size={32} />
          <h3 className="text-slate-300 font-bold mb-1">No reviews written yet</h3>
          <p className="text-slate-500 text-xs max-w-sm mx-auto leading-relaxed">
            Be the pioneer! Navigate to your favorite movie page and publish your ratings and reviews to initialize our global critiques board.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => {
            const isLiked = user && review.likes.includes(user.id);
            const isHelpful = user && review.helpfulUsers.includes(user.id);

            return (
              <div
                key={review.id}
                id={`global-review-item-${review.id}`}
                className="bg-slate-900 border border-slate-800/80 hover:border-slate-800 rounded-2xl p-6 shadow-md transition-all space-y-4"
              >
                {/* Linked Movie Header info */}
                <div
                  onClick={() => onSelectMovie(review.movieId)}
                  className="flex gap-4 items-center bg-slate-950 hover:bg-slate-950/80 border border-slate-800/40 p-3 rounded-xl cursor-pointer transition-colors"
                >
                  <img
                    src={review.moviePoster}
                    alt={review.movieTitle}
                    className="w-10 aspect-[2/3] object-cover rounded bg-slate-900"
                  />
                  <div>
                    <h3 className="font-bold text-white text-xs hover:text-red-500 transition-colors">
                      {review.movieTitle}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                      Review by <span className="text-slate-300">{review.username}</span>
                    </p>
                  </div>
                </div>

                {/* Review Content */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                      <RatingStars rating={review.rating} size={12} />
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(review.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed whitespace-pre-line pl-0.5">
                    {review.content}
                  </p>
                </div>

                {/* Toolbar */}
                <div className="flex items-center gap-4 border-t border-slate-800/60 pt-4 text-[11px] text-slate-400">
                  <button
                    id={`global-btn-like-${review.id}`}
                    onClick={() => handleLike(review.id)}
                    className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg border transition-all duration-150 ${
                      isLiked
                        ? "bg-red-500/10 border-red-500/30 text-red-500 font-semibold"
                        : "border-slate-800 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    <ThumbsUp size={12} className={isLiked ? "fill-current" : ""} />
                    <span>{review.likes.length} Likes</span>
                  </button>

                  <button
                    id={`global-btn-helpful-${review.id}`}
                    onClick={() => handleHelpful(review.id)}
                    className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg border transition-all duration-150 ${
                      isHelpful
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold"
                        : "border-slate-800 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    <Check size={12} />
                    <span>
                      {review.helpfulUsers.length > 0
                        ? `${review.helpfulUsers.length} Helpful`
                        : "Mark Helpful"}
                    </span>
                  </button>

                  {review.replies.length > 0 && (
                    <span className="text-slate-500 text-[10px]">
                      {review.replies.length} replie{review.replies.length > 1 ? "s" : ""} posted
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
