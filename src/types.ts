export interface CastMember {
  name: string;
  character: string;
  profileUrl: string;
}

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  overview: string;
  releaseDate: string;
  runtime: number; // in minutes
  rating: number; // 0 - 10
  votes: number;
  backdropUrl: string;
  posterUrl: string;
  trailerId: string; // YouTube video ID
  director: string;
  cast: CastMember[];
  genres: string[];
  popularity: number;
  year: number;
}

export interface Reply {
  id: string;
  userId: string;
  username: string;
  content: string;
  createdAt: string;
}

export interface Review {
  id: string;
  movieId: string;
  movieTitle: string;
  moviePoster: string;
  userId: string;
  username: string;
  rating: number; // 1 - 10
  content: string;
  likes: string[]; // array of userIds
  helpfulUsers: string[]; // array of userIds who marked as helpful
  replies: Reply[];
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  bio: string;
  avatarUrl: string;
  favoriteGenres: string[];
  watchlist: string[]; // array of movieIds
  watched: string[]; // array of movieIds
  favorites: string[]; // array of movieIds
  achievements: string[]; // array of achievementIds
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
}

export interface MovieStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [rating: number]: number }; // 1-10 distribution
}
