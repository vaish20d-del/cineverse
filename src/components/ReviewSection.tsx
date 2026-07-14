import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ThumbsUp, Check, Reply as ReplyIcon, Trash2, Edit3, MessageSquare, AlertCircle } from "lucide-react";
import { Review, User } from "../types";
import { api } from "../utils/api";
import RatingStars from "./RatingStars";

interface ReviewSectionProps {
  movieId: string;
  movieTitle: string;
  moviePoster: string;
  user: User | null;
  onReviewAdded?: () => void;
}

export default function ReviewSection({
  movieId,
  movieTitle,
  moviePoster,
  user,
  onReviewAdded,
}: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review Input State
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(10);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Editing State
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(10);
  const [editContent, setEditContent] = useState("");

  // Reply Input State
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await api.getReviews({ movieId });
      setReviews(data);
    } catch (err: any) {
      setError(err.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [movieId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!content.trim()) return;

    try {
      setSubmitting(true);
      await api.writeReview(movieId, rating, content);
      setContent("");
      setRating(10);
      setShowForm(false);
      await loadReviews();
      if (onReviewAdded) onReviewAdded();
    } catch (err: any) {
      alert(err.message || "Failed to post review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (reviewId: string) => {
    if (!editContent.trim()) return;
    try {
      await api.editReview(reviewId, editRating, editContent);
      setEditingReviewId(null);
      await loadReviews();
    } catch (err: any) {
      alert(err.message || "Failed to save edit");
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await api.deleteReview(reviewId);
      await loadReviews();
      if (onReviewAdded) onReviewAdded();
    } catch (err: any) {
      alert(err.message || "Failed to delete review");
    }
  };

  const handleLike = async (reviewId: string) => {
    if (!user) {
      alert("Please sign in to like reviews.");
      return;
    }
    try {
      const { likes } = await api.likeReview(reviewId);
      setReviews(
        reviews.map((r) => (r.id === reviewId ? { ...r, likes } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    if (!user) {
      alert("Please sign in to mark reviews as helpful.");
      return;
    }
    try {
      const { helpfulUsers } = await api.markReviewHelpful(reviewId);
      setReviews(
        reviews.map((r) =>
          r.id === reviewId ? { ...r, helpfulUsers } : r
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplySubmit = async (reviewId: string) => {
    if (!replyContent.trim()) return;
    try {
      const newReply = await api.replyToReview(reviewId, replyContent);
      setReviews(
        reviews.map((r) => {
          if (r.id === reviewId) {
            return {
              ...r,
              replies: [...r.replies, newReply],
            };
          }
          return r;
        })
      );
      setReplyContent("");
      setReplyingReviewId(null);
    } catch (err: any) {
      alert(err.message || "Failed to post reply");
    }
  };

  const hasReviewed = reviews.some((r) => r.userId === user?.id);

  return (
    <div className="space-y-8" id="movie-reviews-section">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="text-red-500" />
            User Reviews
          </h2>
          <p className="text-sm text-slate-400">
            {reviews.length === 0
              ? "No reviews yet. Be the first to share your thoughts!"
              : `${reviews.length} review${reviews.length > 1 ? "s" : ""} posted`}
          </p>
        </div>

        {user && !hasReviewed && !showForm && (
          <motion.button
            id="btn-write-review-toggle"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-red-950/40 transition-colors flex items-center gap-2"
          >
            <Edit3 size={16} />
            Write Review
          </motion.button>
        )}
      </div>

      {/* Review Submission Form */}
      <AnimatePresence>
        {showForm && user && (
          <motion.form
            id="review-submission-form"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            onSubmit={handleSubmit}
            className="glass-panel p-6 space-y-4 shadow-xl rounded-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Reviewing <span className="text-red-500">{movieTitle}</span>
              </h3>
              <button
                id="btn-cancel-review"
                type="button"
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 block">
                YOUR RATING ({rating} / 10 Stars)
              </label>
              <div className="bg-[#1E293B]/40 backdrop-blur p-3 rounded-xl inline-block border border-white/10">
                <RatingStars
                  rating={rating}
                  interactive={true}
                  onChange={(val) => setRating(val)}
                  size={24}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 block">
                YOUR REVIEW
              </label>
              <textarea
                id="review-text-input"
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your review here. What did you think of the direction, the script, the acting, and the cinematography? Keep it spoiler-free if possible!"
                className="w-full glass-input rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                id="btn-submit-review"
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md flex items-center gap-2"
              >
                {submitting ? "Submitting..." : "Post Review"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-4">
          <div className="h-24 bg-slate-800/40 rounded-2xl animate-pulse" />
          <div className="h-24 bg-slate-800/40 rounded-2xl animate-pulse" />
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 bg-red-950/30 border border-red-500/20 p-4 rounded-xl text-red-400">
          <AlertCircle size={18} />
          <span className="text-sm">{error}</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 glass-panel rounded-2xl p-6 shadow-xl">
          <MessageSquare className="mx-auto text-slate-500 mb-3" size={32} />
          <h4 className="text-white font-semibold mb-1">No reviews yet</h4>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
            Have you seen this movie? Share your cinematic expertise and write the first review for {movieTitle}!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => {
            const isMyReview = review.userId === user?.id;
            const isLiked = user && review.likes.includes(user.id);
            const isHelpful = user && review.helpfulUsers.includes(user.id);
            const isEditing = editingReviewId === review.id;
            const isReplying = replyingReviewId === review.id;

            return (
              <motion.div
                key={review.id}
                id={`review-item-${review.id}`}
                layout
                className="glass-card hover:bg-white/10 hover:border-white/20 rounded-2xl p-6 shadow-xl transition-all duration-300 space-y-4"
              >
                {/* Reviewer Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(review.username)}`}
                      alt={review.username}
                      className="w-10 h-10 rounded-full bg-slate-800/60 border border-white/10 p-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">
                          {review.username}
                        </span>
                        {isMyReview && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 px-2 py-0.5 rounded border border-red-500/20">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-white/40 font-mono">
                        {new Date(review.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    {/* Star Badge */}
                    <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-1 shadow-inner">
                      <RatingStars rating={review.rating} size={14} />
                    </div>
                  </div>
                </div>

                {/* Edit Mode / Content Display */}
                {isEditing ? (
                  <div className="space-y-4 bg-[#1E293B]/40 backdrop-blur p-4 rounded-xl border border-white/10 mt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Rating (1-10)</label>
                      <RatingStars
                        rating={editRating}
                        interactive={true}
                        onChange={(val) => setEditRating(val)}
                        size={20}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Review content</label>
                      <textarea
                        rows={3}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full glass-input rounded-xl p-3 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        id={`btn-cancel-edit-${review.id}`}
                        onClick={() => setEditingReviewId(null)}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs rounded-lg text-slate-300 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        id={`btn-save-edit-${review.id}`}
                        onClick={() => handleEditSubmit(review.id)}
                        className="px-3 py-1.5 bg-[#E50914] hover:bg-[#B91C1C] text-xs font-semibold rounded-lg text-white transition-all shadow-md shadow-red-950/20"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line pl-0.5">
                    {review.content}
                  </p>
                )}

                {/* Interactive Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-slate-400">
                  <div className="flex items-center gap-4">
                    {/* Like button */}
                    <button
                      id={`btn-like-${review.id}`}
                      onClick={() => handleLike(review.id)}
                      className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg border transition-all duration-150 ${
                        isLiked
                          ? "bg-red-500/10 border-red-500/30 text-red-500 font-semibold"
                          : "border-slate-800 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <ThumbsUp size={13} className={isLiked ? "fill-current" : ""} />
                      <span>{review.likes.length}</span>
                    </button>

                    {/* Helpful Button */}
                    <button
                      id={`btn-helpful-${review.id}`}
                      onClick={() => handleHelpful(review.id)}
                      className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg border transition-all duration-150 ${
                        isHelpful
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold"
                          : "border-slate-800 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <Check size={13} />
                      <span>
                        {review.helpfulUsers.length > 0
                          ? `${review.helpfulUsers.length} Helpful`
                          : "Mark Helpful"}
                      </span>
                    </button>

                    {/* Reply Button */}
                    {user && (
                      <button
                        id={`btn-reply-${review.id}`}
                        onClick={() => {
                          setReplyingReviewId(isReplying ? null : review.id);
                          setReplyContent("");
                        }}
                        className="flex items-center gap-1 hover:text-white"
                      >
                        <ReplyIcon size={13} />
                        <span>Reply</span>
                      </button>
                    )}
                  </div>

                  {/* Actions for review author */}
                  {isMyReview && !isEditing && (
                    <div className="flex items-center gap-3">
                      <button
                        id={`btn-edit-${review.id}`}
                        onClick={() => {
                          setEditingReviewId(review.id);
                          setEditRating(review.rating);
                          setEditContent(review.content);
                        }}
                        className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
                      >
                        <Edit3 size={13} />
                        Edit
                      </button>
                      <button
                        id={`btn-delete-${review.id}`}
                        onClick={() => handleDelete(review.id)}
                        className="text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Sub-Replies Box */}
                {review.replies && review.replies.length > 0 && (
                  <div className="pl-6 md:pl-10 space-y-3 pt-2">
                    {review.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="bg-white/5 border border-white/5 p-4 rounded-xl space-y-1.5 text-xs shadow-inner"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-300">
                            {reply.username}
                          </span>
                          <span className="text-[10px] text-white/40 font-mono">
                            {new Date(reply.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {reply.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Reply Form */}
                <AnimatePresence>
                  {isReplying && user && (
                    <motion.div
                      id={`reply-form-${review.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pl-6 md:pl-10 space-y-2 overflow-hidden"
                    >
                      <textarea
                        rows={2}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder={`Reply to ${review.username}...`}
                        className="w-full glass-input rounded-xl p-3 text-xs text-white focus:outline-none transition-colors"
                        required
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          id={`btn-cancel-reply-${review.id}`}
                          onClick={() => setReplyingReviewId(null)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] rounded text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          id={`btn-submit-reply-${review.id}`}
                          onClick={() => handleReplySubmit(review.id)}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-[10px] font-semibold rounded text-white"
                        >
                          Post Reply
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
