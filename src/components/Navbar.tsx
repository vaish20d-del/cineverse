import React, { useState } from "react";
import { Film, LogOut, User as UserIcon, Award, Search, Menu, X, Compass, Bookmark, Heart, MessageSquare } from "lucide-react";
import { User } from "../types";

interface NavbarProps {
  user: User | null;
  onNavigate: (route: string) => void;
  currentRoute: string;
  onSearch: (term: string) => void;
  onLogout: () => void;
}

export default function Navbar({
  user,
  onNavigate,
  currentRoute,
  onSearch,
  onLogout,
}: NavbarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm);
    onNavigate("movies");
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { label: "Home", route: "home" },
    { label: "Movies", route: "movies" },
    { label: "Reviews", route: "reviews" },
    { label: "Watchlist", route: "watchlist" },
    { label: "About", route: "about" },
    { label: "Contact", route: "contact" },
  ];

  const handleLinkClick = (route: string) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    setShowDropdown(false);
  };

  return (
    <nav className="glass-navbar sticky top-0 z-50 px-4 md:px-8 py-3.5 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <div
          id="navbar-brand"
          onClick={() => handleLinkClick("home")}
          className="flex items-center gap-2 cursor-pointer group shrink-0"
        >
          <div className="p-2.5 bg-red-600 rounded-xl text-white shadow-lg shadow-red-950/40 group-hover:scale-110 transition-transform duration-200">
            <Film size={20} className="fill-current animate-pulse" />
          </div>
          <div>
            <span className="font-display font-extrabold text-xl tracking-tight text-white group-hover:text-red-500 transition-colors">
              Cine<span className="text-red-600">Verse</span>
            </span>
            <p className="text-[9px] text-slate-400 font-medium tracking-widest uppercase leading-none hidden sm:block">
              Discover. Review. Share.
            </p>
          </div>
        </div>

        {/* Search Bar - Desktop */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex items-center glass-input rounded-xl px-3 py-1.5 w-full max-w-xs transition-colors"
        >
          <input
            id="nav-search-input"
            type="text"
            placeholder="Search films, directors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none text-xs text-white placeholder-slate-500 focus:outline-none w-full"
          />
          <button id="nav-search-btn" type="submit" className="text-slate-500 hover:text-red-500 transition-colors cursor-pointer">
            <Search size={14} />
          </button>
        </form>

        {/* Links - Desktop */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = currentRoute === link.route;
            return (
              <button
                key={link.route}
                id={`nav-link-${link.route}`}
                onClick={() => handleLinkClick(link.route)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all border ${
                  isActive
                    ? "bg-white/10 text-white border-white/10 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.15)]"
                    : "text-slate-300 border-transparent hover:text-white hover:bg-white/5"
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>

        {/* User profile section / Auth triggers */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                id="navbar-profile-trigger"
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2.5 p-1.5 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 hover:border-white/20 transition-all cursor-pointer focus:outline-none"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 p-0.5"
                />
                <span className="hidden sm:block text-xs font-bold text-slate-200 pr-2">
                  {user.username}
                </span>
              </button>

              {/* Profile Dropdown */}
              {showDropdown && (
                <div
                  id="navbar-profile-dropdown"
                  className="absolute right-0 mt-3 w-56 glass-panel rounded-2xl shadow-xl overflow-hidden z-50 text-xs animate-in fade-in slide-in-from-top-3 duration-200"
                >
                  <div className="p-4 border-b border-white/5 bg-white/5">
                    <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Logged in as</p>
                    <p className="font-bold text-white mt-0.5 text-sm">{user.username}</p>
                    <p className="text-[10px] text-white/60 mt-0.5 truncate">{user.email}</p>
                  </div>

                  <div className="p-2 space-y-0.5">
                    <button
                      id="dropdown-view-profile"
                      onClick={() => handleLinkClick("profile")}
                      className="w-full text-left px-3 py-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center gap-2.5 transition-colors"
                    >
                      <UserIcon size={14} className="text-slate-400" />
                      <span>My Profile</span>
                    </button>
                    <button
                      id="dropdown-watchlist"
                      onClick={() => handleLinkClick("watchlist")}
                      className="w-full text-left px-3 py-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center gap-2.5 transition-colors"
                    >
                      <Bookmark size={14} className="text-slate-400" />
                      <span>My Watchlist</span>
                    </button>
                    <button
                      id="dropdown-logout"
                      onClick={() => {
                        onLogout();
                        setShowDropdown(false);
                        onNavigate("home");
                      }}
                      className="w-full text-left px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut size={14} />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="btn-login"
                onClick={() => handleLinkClick("login")}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                Sign In
              </button>
              <button
                id="btn-register"
                onClick={() => handleLinkClick("register")}
                className="px-4 py-1.5 text-xs font-semibold bg-[#E50914] hover:bg-[#B91C1C] text-white rounded-lg transition-all shadow-[0_0_15px_rgba(229,9,20,0.5)] cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile menu trigger */}
          <button
            id="mobile-menu-trigger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors focus:outline-none"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-3 border-t border-white/10 pt-4 space-y-4 animate-in slide-in-from-top duration-200">
          {/* Mobile search bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center glass-input rounded-xl px-3 py-2 mx-1">
            <input
              id="mobile-nav-search-input"
              type="text"
              placeholder="Search films, directors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none text-xs text-white focus:outline-none w-full placeholder-slate-500"
            />
            <button type="submit" className="text-slate-500">
              <Search size={14} />
            </button>
          </form>

          {/* Links stack */}
          <div className="flex flex-col gap-1.5 p-1 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
            {navLinks.map((link) => {
              const isActive = currentRoute === link.route;
              return (
                <button
                  key={link.route}
                  id={`mobile-nav-link-${link.route}`}
                  onClick={() => handleLinkClick(link.route)}
                  className={`w-full text-left px-4 py-2.5 text-xs font-semibold rounded-xl transition-all border ${
                    isActive
                      ? "bg-white/10 text-white border-white/10"
                      : "text-slate-400 border-transparent hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
