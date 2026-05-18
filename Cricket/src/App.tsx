/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { 
  Camera, 
  Upload, 
  ChevronRight, 
  ShieldAlert, 
  Zap, 
  Target, 
  Users, 
  BarChart3,
  Loader2,
  RefreshCcw,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import HologramPitch from "./components/HologramPitch";

interface AnalysisResult {
  visual_context: string;
  tactical_breakdown: string;
  gamification_poll: {
    question: string;
    option_a: string;
    option_b: string;
  };
  hologram_simulation?: {
    pitch_length: "short" | "good_length" | "full" | "yorker";
    shot_direction: "cover" | "mid_wicket" | "fine_leg" | "straight";
    aggression_level: "defensive" | "aggressive";
  };
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [query, setQuery] = useState("Analyze the gaps for a right-handed batsman.");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollVote, setPollVote] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
        setPollVote(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeMatch = async () => {
    if (!image) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      // Convert base64 data URL to a Blob
      const base64Response = await fetch(image);
      const blob = await base64Response.blob();
      
      const formData = new FormData();
      formData.append("image", blob, "screenshot.png");
      formData.append("query", query);
      
      const response = await fetch("https://cricoracle-backend-136344673885.us-central1.run.app/analyze", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) throw new Error("Failed to analyze image");
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError("The signal from the stadium was lost. Please try again.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-screen w-full bg-stadium-black text-slate-100 font-sans flex flex-col overflow-hidden">
      {/* Header Navigation */}
      <nav className="h-16 shrink-0 flex items-center justify-between px-8 bg-oracle-bg-dark border-b border-oracle-border relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-oracle-cyan rounded-sm rotate-45 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <div className="w-4 h-4 border-2 border-black rotate-[-45deg]"></div>
          </div>
          <span className="text-xl font-black tracking-tighter text-white uppercase">
            CRIC<span className="text-oracle-cyan">ORACLE</span>
          </span>
          <span className="ml-4 px-2 py-0.5 bg-red-600 text-[10px] font-bold rounded uppercase tracking-widest animate-pulse">
            Live Analysis
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <div className="text-right">
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest leading-none mb-1">System Status</p>
            <p className="text-xs font-mono text-oracle-cyan flex items-center justify-end gap-1.5 uppercase font-bold">
              <span className="w-1.5 h-1.5 bg-oracle-cyan rounded-full animate-pulse" />
              Operational
            </p>
          </div>
          <div className="w-[1px] h-8 bg-slate-800"></div>
          <div className="text-right">
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest leading-none mb-1">Session Protocol</p>
            <p className="text-xs font-medium text-slate-300 uppercase">Elite Tactical // Broadcast Feed</p>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex gap-6 p-6 overflow-hidden min-h-0">
        {/* Left Side: Visual Analysis Field */}
        <div className="flex-[1.5] bg-oracle-bg-dark rounded-2xl border border-oracle-border relative overflow-hidden flex flex-col min-w-0">
          <div className="absolute inset-0 opacity-10 pointer-events-none dot-pattern"></div>
          
          <div className="p-4 flex items-center justify-between glass-header relative z-10">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-oracle-cyan">Visual Feed: Pitch Map & Field Overlay</span>
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Awaiting Command...</span>
          </div>

          <div className="flex-1 relative flex flex-col p-6 overflow-hidden min-h-0">
            {/* Split Screen container for Image + Hologram */}
            <div className={`grid ${result ? 'grid-rows-2' : 'grid-rows-1'} gap-4 flex-1 overflow-hidden min-h-0`}>
              <div 
                className={`relative rounded-xl border border-dashed transition-all duration-300 flex flex-col items-center justify-center overflow-hidden hover:border-oracle-cyan/50 ${
                  image ? 'border-oracle-border' : 'border-slate-800 bg-black/20'
                }`}
                onClick={() => !isAnalyzing && fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload}
                  disabled={isAnalyzing}
                />
                
                {image ? (
                  <>
                    <img src={image} alt="Match Preview" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end justify-center p-6">
                      <button className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-white/20 transition-all">
                        <RefreshCcw size={14} /> Update Source
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-4 text-center p-8 group cursor-pointer">
                    <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-oracle-cyan/50 transition-all group-hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                      <Camera className="text-slate-500 group-hover:text-oracle-cyan transition-colors" size={32} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-slate-300 mb-1">No Broadcast Feed Detected</h3>
                      <p className="text-[10px] text-slate-500 tracking-wide uppercase">Click to upload screenshot or live match photo</p>
                    </div>
                  </div>
                )}
                
                {/* Decorative HUD Elements */}
                {image && (
                  <div className="absolute top-4 left-4 pointer-events-none space-y-1">
                    <div className="w-12 h-0.5 bg-oracle-cyan/50" />
                    <div className="w-8 h-0.5 bg-oracle-cyan/30" />
                  </div>
                )}
              </div>

              {result && (
                <div className="relative rounded-xl overflow-hidden border border-oracle-border/40 min-h-0">
                  <HologramPitch simulation={result.hologram_simulation} />
                </div>
              )}
            </div>

            {/* Input Inquiry Area */}
            <div className="mt-4 pt-4 border-t border-slate-800/50 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-[9px] uppercase font-black tracking-[0.2em] text-slate-500">Tactical Inquiry Protocol</label>
                {isAnalyzing && (
                  <span className="text-[9px] text-oracle-cyan font-bold animate-pulse flex items-center gap-1">
                    <Loader2 size={10} className="animate-spin" /> RUNNING HEURISTICS...
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="E.g., Analyze field gaps for a spinner..."
                    className="w-full bg-black/40 border border-slate-800 text-slate-200 rounded-lg pl-4 pr-3 py-3 text-sm focus:outline-none focus:border-oracle-cyan/50 transition-all font-medium placeholder:text-slate-600"
                    disabled={isAnalyzing}
                  />
                  <div className="absolute top-1/2 right-3 -translate-y-1/2 opacity-20">
                    <Info size={14} />
                  </div>
                </div>
                <button 
                  onClick={analyzeMatch}
                  disabled={!image || isAnalyzing}
                  className="bg-oracle-cyan text-black px-6 py-3 rounded-lg font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-all disabled:opacity-20 disabled:grayscale cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.1)] active:scale-95"
                >
                  {isAnalyzing ? (
                    <div className="w-5 h-5 flex items-center justify-center">
                      <div className="w-3 h-3 bg-black rounded-sm animate-spin-slow rotate-45" />
                    </div>
                  ) : (
                    <Zap size={16} />
                  )}
                  Analyze
                </button>
              </div>
            </div>
          </div>

          {/* Analysis Progress / Summary Bar */}
          <div className="p-4 bg-black/40 border-t border-oracle-border flex items-center gap-4 shrink-0">
            <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: isAnalyzing ? "100%" : result ? "100%" : "0%" }}
                transition={{ duration: isAnalyzing ? 10 : 0.5 }}
                className={`h-full ${isAnalyzing ? 'bg-oracle-cyan animate-pulse' : 'bg-oracle-cyan'}`}
              />
            </div>
            <span className="text-[9px] font-black text-oracle-cyan uppercase tracking-widest whitespace-nowrap">
              {isAnalyzing ? "Processing..." : result ? "Analysis Complete (High Confidence)" : "Engine Ready"}
            </span>
          </div>
        </div>

        {/* Right Side: Tactical Insights Side */}
        <div className="flex-1 flex flex-col gap-6 scrollbar-hide overflow-y-auto">
          <AnimatePresence mode="wait">
            {!result && !isAnalyzing ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1 bg-oracle-bg-dark rounded-2xl p-8 border border-slate-800 flex flex-col items-center justify-center text-center opacity-40 grayscale"
              >
                <div className="w-16 h-16 rounded-2xl border border-dashed border-slate-700 flex items-center justify-center mb-6">
                  <BarChart3 className="text-slate-500" size={32} />
                </div>
                <h3 className="text-xs uppercase font-black tracking-[0.3em] mb-2">Intel Required</h3>
                <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-wider"> Provide a match feed broadcast source <br /> to activate tactical heuristics</p>
              </motion.div>
            ) : isAnalyzing ? (
              <motion.div 
                key="analyzing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 bg-oracle-bg-card rounded-2xl p-6 border border-oracle-cyan/20 flex flex-col gap-6"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-oracle-cyan rounded-full animate-ping shadow-[0_0_8px_#06b6d4]" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-oracle-cyan/80">Running Tactical Verdict...</span>
                </div>
                
                <div className="space-y-6">
                  {[0, 1].map((i) => (
                    <div key={i} className="space-y-3">
                      <div className="h-2 w-24 bg-slate-800 rounded animate-pulse" />
                      <div className="space-y-2">
                        <div className="h-4 w-full bg-slate-800/50 rounded animate-pulse" />
                        <div className="h-4 w-5/6 bg-slate-800/50 rounded animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-auto pt-6 border-t border-slate-800/50 flex items-center justify-center">
                  <span className="text-[8px] font-mono text-slate-600 uppercase tracking-[0.4em] animate-pulse">Scanning Field Parameters...</span>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-6"
              >
                {/* Main Verdict Card */}
                <div className="bg-oracle-bg-card rounded-2xl p-6 border border-oracle-cyan/30 border-cyan-glow flex flex-col gap-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Target size={120} />
                  </div>

                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-oracle-cyan rounded-full shadow-[0_0_8px_#22d3ee]"></div>
                      <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-100">The Oracle's Verdict</h2>
                    </div>
                    <span className="px-2 py-0.5 border border-oracle-cyan/30 rounded text-[8px] font-black text-oracle-cyan uppercase tracking-widest">Tactical Match</span>
                  </div>

                  <div className="space-y-6 relative z-10">
                    <div>
                      <p className="text-[9px] text-oracle-cyan/60 uppercase font-black tracking-[0.2em] mb-2">Visual Context Summary</p>
                      <p className="text-sm text-slate-300 leading-relaxed font-medium">
                        {result?.visual_context}
                      </p>
                    </div>

                    <div className="h-[1px] bg-cyan-900/30"></div>

                    <div>
                      <p className="text-[9px] text-oracle-cyan/60 uppercase font-black tracking-[0.2em] mb-2 font-accent">Strategic Breakdown</p>
                      <p className="text-base text-slate-100 leading-relaxed font-semibold italic">
                        "{result?.tactical_breakdown}"
                      </p>
                    </div>
                  </div>

                  {/* Prediction Poll Card */}
                  <div className="mt-2 bg-black/40 rounded-xl p-5 border border-cyan-950/50">
                    <p className="text-[10px] font-black text-center text-oracle-cyan mb-4 tracking-widest uppercase italic">Real-Time Prediction Protocol</p>
                    <p className="text-sm text-white font-bold text-center mb-6 leading-snug">
                      {result?.gamification_poll.question}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'a', label: result?.gamification_poll.option_a },
                        { id: 'b', label: result?.gamification_poll.option_b }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setPollVote(opt.id)}
                          className={`py-3 px-4 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-all ${
                            pollVote === opt.id 
                              ? 'border-oracle-cyan bg-oracle-cyan text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                              : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    {pollVote && (
                      <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[8px] text-center mt-4 font-black uppercase tracking-[0.3em] text-oracle-cyan animate-pulse"
                      >
                        Prediction Latched // Awaiting Next Play
                      </motion.p>
                    )}
                  </div>
                </div>

                {/* Secondary Widgets Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-oracle-bg-dark rounded-xl p-4 border border-slate-800 flex flex-col justify-between group hover:border-oracle-cyan/30 transition-colors">
                    <span className="text-[8px] uppercase font-bold text-slate-500 tracking-widest group-hover:text-oracle-cyan transition-colors">Field Tightness</span>
                    <div className="mt-3 flex items-end justify-between">
                      <span className="text-2xl font-black text-white leading-none">92%</span>
                      <span className="text-[8px] text-oracle-cyan font-black pb-1 leading-none uppercase">Extreme</span>
                    </div>
                  </div>
                  <div className="bg-oracle-bg-dark rounded-xl p-4 border border-slate-800 flex flex-col justify-between group hover:border-red-500/30 transition-colors">
                    <span className="text-[8px] uppercase font-bold text-slate-500 tracking-widest group-hover:text-red-400 transition-colors">Wicket Risk</span>
                    <div className="mt-3 flex items-end justify-between">
                      <span className="text-2xl font-black text-white leading-none">High</span>
                      <span className="text-[8px] text-red-500 font-black pb-1 leading-none uppercase">Rising</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Ticker */}
      <footer className="h-10 shrink-0 bg-cyan-950/10 border-t border-oracle-border flex items-center px-8 overflow-hidden">
        <div className="flex items-center gap-12 whitespace-nowrap">
          <span className="text-[9px] font-black text-oracle-cyan uppercase tracking-widest">Oracle Insight Status: Active</span>
          <div className="flex items-center gap-8 text-[8px] text-slate-500 uppercase tracking-[0.2em]">
            <span>Predictive RPO: 5.42</span>
            <div className="w-1 h-1 bg-slate-800 rounded-full"></div>
            <span>Impact Factor: 0.84</span>
            <div className="w-1 h-1 bg-slate-800 rounded-full"></div>
            <span className="animate-pulse">Analyzing Trajectory Patterns...</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
