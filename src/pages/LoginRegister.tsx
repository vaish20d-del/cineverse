import React, { useState } from "react";
import { Film, User as UserIcon, Mail, Lock, ShieldAlert, Sparkles, CheckCircle } from "lucide-react";
import { api } from "../utils/api";
import { User } from "../types";

interface LoginRegisterProps {
  onLoginSuccess: (user: User, token: string) => void;
  initialMode?: "login" | "register";
}

export default function LoginRegister({
  onLoginSuccess,
  initialMode = "login",
}: LoginRegisterProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const { user, token } = await api.login(username, password);
        onLoginSuccess(user, token);
      } else {
        const { user, token } = await api.register(username, email, password);
        setSuccess("Registration successful! Initializing your cinematic critic deck...");
        setTimeout(() => {
          onLoginSuccess(user, token);
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center py-12 px-4 md:px-8 overflow-hidden" id="login-register-page">
      {/* Dynamic graphic backgrounds */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#E50914]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#FACC15]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md glass-panel rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative z-10">
        
        {/* Branding header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-br from-[#E50914] to-[#B91C1C] rounded-2xl text-white shadow-lg shadow-red-950/50">
            <Film size={24} className="fill-current animate-pulse" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {mode === "login" ? "Sign In to CineVerse" : "Create Critic Account"}
          </h2>
          <p className="text-xs text-slate-300">
            {mode === "login"
              ? "Discover, review, and track your favorite masterpieces."
              : "Unlock profile badges and curate tailored Gemini reviews."}
          </p>
        </div>

        {/* Form alerts */}
        {error && (
          <div className="bg-red-950/30 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs flex items-center gap-2">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle size={16} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Inputs */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Username</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                id="auth-username-input"
                type="text"
                placeholder="critic_name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full glass-input text-xs text-white pl-11 pr-4 py-3 rounded-xl focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  id="auth-email-input"
                  type="email"
                  placeholder="critic@cineverse.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full glass-input text-xs text-white pl-11 pr-4 py-3 rounded-xl focus:outline-none transition-colors"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                id="auth-password-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass-input text-xs text-white pl-11 pr-4 py-3 rounded-xl focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          <button
            id="btn-auth-submit"
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#E50914] hover:bg-[#B91C1C] disabled:bg-white/10 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/30 hover:shadow-red-950/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
          >
            {loading ? "Processing..." : mode === "login" ? "Sign In" : "Register Account"}
          </button>
        </form>

        {/* Footer toggles */}
        <div className="text-center pt-2">
          {mode === "login" ? (
            <p className="text-xs text-slate-400">
              Don't have a critic deck?{" "}
              <button
                id="btn-switch-to-register"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className="text-red-500 hover:text-red-400 font-semibold cursor-pointer"
              >
                Register here
              </button>
            </p>
          ) : (
            <p className="text-xs text-slate-400">
              Already a member?{" "}
              <button
                id="btn-switch-to-login"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="text-red-500 hover:text-red-400 font-semibold cursor-pointer"
              >
                Sign In here
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
