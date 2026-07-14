import React from "react";
import { Film, Github, Twitter, Linkedin, Heart, ExternalLink } from "lucide-react";

interface FooterProps {
  onNavigate: (route: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 text-xs py-12 px-6 relative z-10" id="cineverse-footer">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Branding */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("home")}>
            <div className="p-2 bg-red-600 rounded-lg text-white">
              <Film size={16} className="fill-current" />
            </div>
            <span className="font-display font-extrabold text-base tracking-tight text-white">
              Cine<span className="text-red-600">Verse</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            The ultimate home for movie critics, scholars, and casual film fans. Discover curated masterpieces, review with precision, and share with a vibrant community.
          </p>
          <div className="flex items-center gap-3 text-slate-500">
            <a href="#" className="hover:text-red-500 transition-colors">
              <Twitter size={16} />
            </a>
            <a href="#" className="hover:text-red-500 transition-colors">
              <Github size={16} />
            </a>
            <a href="#" className="hover:text-red-500 transition-colors">
              <Linkedin size={16} />
            </a>
          </div>
        </div>

        {/* Navigation links */}
        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Navigate</h4>
          <ul className="space-y-2 text-slate-500">
            <li>
              <button onClick={() => onNavigate("home")} className="hover:text-white transition-colors cursor-pointer">
                Home Dashboard
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("movies")} className="hover:text-white transition-colors cursor-pointer">
                All Movies Grid
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("reviews")} className="hover:text-white transition-colors cursor-pointer">
                Global Reviews
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("watchlist")} className="hover:text-white transition-colors cursor-pointer">
                My Watchlist
              </button>
            </li>
          </ul>
        </div>

        {/* Resources / API attribution */}
        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Credits & APIs</h4>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            This platform uses real cinematic references, rich custom meta-descriptors, and high-performance vectors. Movie intelligence is dynamically reinforced by 
            <span className="text-white"> Google Gemini AI 3.5 Flash</span>.
          </p>
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold cursor-pointer hover:text-white transition-colors">
            <span>Gemini LLM Engine</span>
            <ExternalLink size={10} />
          </div>
        </div>

        {/* Quick About support */}
        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Help & Support</h4>
          <ul className="space-y-2 text-slate-500">
            <li>
              <button onClick={() => onNavigate("about")} className="hover:text-white transition-colors cursor-pointer">
                About CineVerse
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("contact")} className="hover:text-white transition-colors cursor-pointer">
                Contact Support
              </button>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Terms of Service
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-600 text-[11px]">
        <p>© 2026 CineVerse. All rights reserved. Built with passion for cinema.</p>
        <p className="flex items-center gap-1">
          Made for cinephiles everywhere with <Heart size={10} className="text-red-600 fill-current" />
        </p>
      </div>
    </footer>
  );
}
