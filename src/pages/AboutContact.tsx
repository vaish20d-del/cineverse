import React, { useState } from "react";
import { motion } from "motion/react";
import { Film, Mail, Send, CheckCircle, MessageSquare, Heart, Sparkles, MapPin, Phone } from "lucide-react";

interface AboutContactProps {
  initialTab?: "about" | "contact";
}

export default function AboutContact({ initialTab = "about" }: AboutContactProps) {
  const [activeTab, setActiveTab] = useState<"about" | "contact">(initialTab);
  
  // Contact state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8" id="about-contact-page">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex p-2.5 bg-red-600 rounded-xl text-white">
          <Film size={20} className="fill-current" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">CineVerse</h1>
        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          Discover curated cinema, read award-winning reviews, organize your watchlists, and request tailored movie recommendations.
        </p>
      </div>

      {/* Mini tabs selector */}
      <div className="flex justify-center border-b border-slate-800 pb-0.5 max-w-xs mx-auto gap-2">
        <button
          id="btn-tab-about"
          onClick={() => setActiveTab("about")}
          className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "about"
              ? "border-red-600 text-red-500"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          About CineVerse
        </button>
        <button
          id="btn-tab-contact"
          onClick={() => {
            setActiveTab("contact");
            setSubmitted(false);
          }}
          className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "contact"
              ? "border-red-600 text-red-500"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          Contact Support
        </button>
      </div>

      {/* Render sub views */}
      {activeTab === "about" ? (
        <div className="space-y-8" id="about-view-section">
          {/* Main pitch card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4 shadow-xl">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="text-amber-400 fill-amber-400" size={18} />
              Our Mission
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              CineVerse was founded in 2026 with a simple mission: to rescue film discussion from toxic social feeds and aggregate it into a clean, cinematic, highly detailed critique center. Inspired by the meticulous lists of Letterboxd, the metadata of IMDb, and the percentages of Rotten Tomatoes, CineVerse provides a unified visual experience focused entirely on the love for theatrical masterpieces.
            </p>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Our unique differentiator is the full-stack integration of **Google Gemini AI 3.5 Flash** models, which analyze user-specific interactions, favorite genres, and written critiques to generate customized suggestion sheets.
            </p>
          </div>

          {/* Features deck */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl space-y-2">
              <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block font-mono">01. Discovery</span>
              <h3 className="font-bold text-white text-sm">Curated Catalogs</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Explore comprehensive film details, ratings distributions, casting decks, and trailers with extreme fidelity.
              </p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl space-y-2">
              <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block font-mono">02. Discussion</span>
              <h3 className="font-bold text-white text-sm">Critique Logs</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Write robust text reviews, rank films on detailed star hierarchies, like essays, and post detailed comments.
              </p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl space-y-2">
              <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block font-mono">03. Intelligence</span>
              <h3 className="font-bold text-white text-sm">Gemini AI Models</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Get high-accuracy recommendations and comparisons delivered natively through server-side Gemini requests.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="contact-view-section">
          {/* Side contact information panel */}
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white">Get in Touch</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Have questions about your CineVerse account, need help troubleshooting integrations, or want to partner with us? Drop us a message.
              </p>
            </div>

            <div className="space-y-4 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl">
                  <MapPin size={14} />
                </div>
                <div>
                  <p className="font-bold text-white">Headquarters</p>
                  <p className="text-slate-400">100 Cinema Way, San Francisco, CA</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl">
                  <Mail size={14} />
                </div>
                <div>
                  <p className="font-bold text-white">Email Address</p>
                  <p className="text-slate-400">support@cineverse.com</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl">
                  <Phone size={14} />
                </div>
                <div>
                  <p className="font-bold text-white">Phone Support</p>
                  <p className="text-slate-400">+1 (800) 555-FILM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form container card */}
          <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center space-y-4"
              >
                <div className="p-4 bg-emerald-600/10 text-emerald-500 rounded-full w-16 h-16 flex items-center justify-center mx-auto border border-emerald-500/20">
                  <CheckCircle size={32} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-white font-bold text-base">Message Transmitted!</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    Thank you for reaching out! A CineVerse community support moderator will analyze your inquiry and follow up within 24 hours.
                  </p>
                </div>
                <button
                  id="btn-submit-another"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Your Name</label>
                    <input
                      id="contact-name-input"
                      type="text"
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-red-600 text-xs text-white p-3 rounded-xl focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                    <input
                      id="contact-email-input"
                      type="email"
                      placeholder="jane@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-red-600 text-xs text-white p-3 rounded-xl focus:outline-none transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Subject</label>
                  <input
                    id="contact-subject-input"
                    type="text"
                    placeholder="Feedback, bug report, partnership..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-600 text-xs text-white p-3 rounded-xl focus:outline-none transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Message Details</label>
                  <textarea
                    id="contact-message-input"
                    rows={4}
                    placeholder="Type your feedback details here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-600 text-xs text-white p-3 rounded-xl focus:outline-none transition-colors"
                    required
                  />
                </div>

                <button
                  id="btn-submit-contact"
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-lg flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                >
                  <Send size={12} />
                  <span>{submitting ? "Sending..." : "Transmit Inquiry"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
