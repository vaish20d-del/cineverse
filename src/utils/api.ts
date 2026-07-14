import { Movie, Review, User, MovieStats } from "../types";

const API_BASE = "/api";

export function getAuthToken(): string | null {
  return localStorage.getItem("cineverse_token");
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem("cineverse_token", token);
  } else {
    localStorage.removeItem("cineverse_token");
  }
}

export function getStoredUser(): User | null {
  const data = localStorage.getItem("cineverse_user");
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredUser(user: User | null) {
  if (user) {
    localStorage.setItem("cineverse_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("cineverse_user");
  }
}

// Global state listeners for session synchronization
const authListeners = new Set<(user: User | null) => void>();
export function subscribeToAuth(callback: (user: User | null) => void) {
  authListeners.add(callback);
  return () => {
    authListeners.delete(callback);
  };
}

export function notifyAuthChange(user: User | null) {
  authListeners.forEach((cb) => cb(user));
}

// Fetch helper with authorization header
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `HTTP error! status: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Authentication
  async register(username: string, email: string, password: string): Promise<{ token: string; user: User }> {
    const data = await request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    });
    setAuthToken(data.token);
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data;
  },

  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const data = await request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(data.token);
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data;
  },

  async logout() {
    setAuthToken(null);
    setStoredUser(null);
    notifyAuthChange(null);
  },

  async getMe(): Promise<User> {
    try {
      const data = await request<{ user: User }>("/auth/me");
      setStoredUser(data.user);
      notifyAuthChange(data.user);
      return data.user;
    } catch (e) {
      // Token is invalid/expired
      this.logout();
      throw e;
    }
  },

  async updateProfile(profileData: { bio?: string; favoriteGenres?: string[]; avatarUrl?: string }): Promise<User> {
    const data = await request<{ user: User }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    });
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data.user;
  },

  // Movies
  async getMovies(filters: { search?: string; genre?: string; year?: string; rating?: string; sortBy?: string } = {}): Promise<Movie[]> {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) query.set(key, val);
    });
    const queryString = query.toString();
    return request<Movie[]>(`/movies${queryString ? `?${queryString}` : ""}`);
  },

  async getMovieById(id: string): Promise<{ movie: Movie; stats: MovieStats }> {
    return request<{ movie: Movie; stats: MovieStats }>(`/movies/${id}`);
  },

  async toggleWatchlist(movieId: string): Promise<User> {
    const data = await request<{ user: User }>(`/movies/${movieId}/watchlist`, { method: "POST" });
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data.user;
  },

  async toggleWatched(movieId: string): Promise<User> {
    const data = await request<{ user: User }>(`/movies/${movieId}/watched`, { method: "POST" });
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data.user;
  },

  async toggleFavorite(movieId: string): Promise<User> {
    const data = await request<{ user: User }>(`/movies/${movieId}/favorite`, { method: "POST" });
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data.user;
  },

  // Reviews
  async getReviews(params: { movieId?: string; userId?: string; limit?: number } = {}): Promise<Review[]> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val) query.set(key, String(val));
    });
    const queryString = query.toString();
    return request<Review[]>(`/reviews${queryString ? `?${queryString}` : ""}`);
  },

  async writeReview(movieId: string, rating: number, content: string): Promise<Review> {
    return request<Review>(`/movies/${movieId}/reviews`, {
      method: "POST",
      body: JSON.stringify({ rating, content }),
    });
  },

  async editReview(reviewId: string, rating: number, content: string): Promise<Review> {
    return request<Review>(`/reviews/${reviewId}`, {
      method: "PUT",
      body: JSON.stringify({ rating, content }),
    });
  },

  async deleteReview(reviewId: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/reviews/${reviewId}`, {
      method: "DELETE",
    });
  },

  async likeReview(reviewId: string): Promise<{ likes: string[] }> {
    return request<{ likes: string[] }>(`/reviews/${reviewId}/like`, { method: "POST" });
  },

  async markReviewHelpful(reviewId: string): Promise<{ helpfulCount: number; helpfulUsers: string[] }> {
    return request<{ helpfulCount: number; helpfulUsers: string[] }>(`/reviews/${reviewId}/helpful`, { method: "POST" });
  },

  async replyToReview(reviewId: string, content: string): Promise<any> {
    return request<any>(`/reviews/${reviewId}/replies`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  },

  // AI recommendations
  async getAiRecommendations(): Promise<{
    introduction: string;
    recommendedCineverseIds: string[];
    reasoning: string[];
    externalSuggestions: Array<{ title: string; year: number; genres: string[]; reason: string }>;
  }> {
    return request<{
      introduction: string;
      recommendedCineverseIds: string[];
      reasoning: string[];
      externalSuggestions: Array<{ title: string; year: number; genres: string[]; reason: string }>;
    }>("/recommendations", { method: "POST" });
  }
};
