import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Search,
  Video,
  FileText,
  FileCode,
  Layers,
  Copy,
  Check,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Tv,
  ArrowRight,
  TrendingUp,
  HelpCircle,
  Hash,
  MessageSquare,
  Flame,
  ChevronRight,
  RefreshCw,
  Sliders,
  Type,
  Maximize2,
  Minimize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PRESET_IDEAS, NICHES, TONES, Angle, ScriptLine, PackageData } from "./types";

export default function App() {
  // Input parameters - Default to empty or custom for Reels 0-35s
  const [idea, setIdea] = useState("");
  const [niche, setNiche] = useState("Personal Finance & Productivity");
  const [tone, setTone] = useState("High-Energy & Fast-Paced");

  // Loading and State
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [isDeveloping, setIsDeveloping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Core Data
  const [angles, setAngles] = useState<Angle[]>([]);
  const [selectedAngle, setSelectedAngle] = useState<Angle | null>(null);
  const [packageData, setPackageData] = useState<PackageData | null>(null);

  // Teleprompter State
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [teleprompterPlaying, setTeleprompterPlaying] = useState(false);
  const [teleprompterSpeed, setTeleprompterSpeed] = useState(3); // 1 to 10
  const [teleprompterFontSize, setTeleprompterFontSize] = useState(24); // px
  const [teleprompterScrollTop, setTeleprompterScrollTop] = useState(0);

  // Active Tab for Captions
  const [activeCaptionTab, setActiveCaptionTab] = useState<"short" | "story">("short");

  // Copy success alerts
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const triggerCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleSelectPreset = (preset: typeof PRESET_IDEAS[0]) => {
    setIdea(preset.idea);
    setNiche(preset.niche);
    setTone(preset.tone);
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) {
      setError("Silakan masukkan ide atau topik konten terlebih dahulu.");
      return;
    }
    await generateAngles(idea.trim(), niche, tone);
  };

  // Step 1: Generate 3 Distinct Angles
  const generateAngles = async (currentIdea: string, currentNiche: string, currentTone: string) => {
    setIsBrainstorming(true);
    setIsDeveloping(false);
    setAngles([]);
    setSelectedAngle(null);
    setPackageData(null);
    setError(null);

    try {
      const response = await fetch("/api/brainstorm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: currentIdea, niche: currentNiche, tone: currentTone }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Server API returned an unexpected response (non-JSON format). Please wait a moment and try again.");
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Gagal membuat konsep video. Silakan coba beberapa saat lagi.");
      }
      const data = await response.json();
      if (data.angles && data.angles.length > 0) {
        setAngles(data.angles);
        // Automatically develop the first angle to give a seamless experience
        handleSelectAngle(data.angles[0], currentIdea, currentNiche, currentTone);
      } else {
        throw new Error("Tidak ada konsep video yang berhasil dibuat. Coba sesuaikan ide atau topik Anda.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Terjadi kesalahan pada server. Silakan coba lagi.");
    } finally {
      setIsBrainstorming(false);
    }
  };

  // Steps 2 - 6: Develop complete package based on chosen angle
  const handleSelectAngle = async (angle: Angle, currentIdea = idea, currentNiche = niche, currentTone = tone) => {
    setSelectedAngle(angle);
    setIsDeveloping(true);
    setPackageData(null);
    setError(null);

    try {
      const response = await fetch("/api/develop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: currentIdea,
          niche: currentNiche,
          tone: currentTone,
          selectedAngle: angle
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Server API returned an unexpected response format while developing package. Please try again.");
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Gagal menyusun detail script produksi. Silakan coba lagi.");
      }
      const data = await response.json();
      setPackageData(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal menyusun detail script produksi. Silakan coba lagi.");
    } finally {
      setIsDeveloping(false);
    }
  };

  // Teleprompter Scrolling Logic
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let animationFrameId: number;
    const scroll = () => {
      if (scrollRef.current && teleprompterPlaying) {
        scrollRef.current.scrollTop += teleprompterSpeed * 0.4;
        if (scrollRef.current.scrollTop >= scrollRef.current.scrollHeight - scrollRef.current.clientHeight) {
          setTeleprompterPlaying(false);
        }
      }
      animationFrameId = requestAnimationFrame(scroll);
    };
    if (teleprompterPlaying) {
      animationFrameId = requestAnimationFrame(scroll);
    }
    return () => cancelAnimationFrame(animationFrameId);
  }, [teleprompterPlaying, teleprompterSpeed]);

  return (
    <div className="min-h-screen bg-[#070709] text-slate-100 font-sans p-3 md:p-6 flex flex-col justify-between overflow-x-hidden selection:bg-purple-500/30 selection:text-white">
      
      {/* HEADER BAR */}
      <header className="mb-4 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-900/40 border border-slate-800/80 rounded-2xl px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-extrabold shadow-lg shadow-purple-500/20 text-lg tracking-wider">
            CF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400 font-display">
                CreatorFlow AI
              </h1>
              <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded px-1.5 py-0.5 font-semibold uppercase tracking-wider">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">6-in-1 Instagram Reels 0-35s Co-Writer & Production Architect</p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 border border-slate-800 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[11px] font-mono text-slate-400 font-medium uppercase tracking-wider">
              System: Online // models/gemini-3.5-flash
            </span>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="grid grid-cols-12 gap-4 flex-1">
        
        {/* INPUT PANEL & PRESETS (Col 1-4) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
          
          {/* CORE CREATOR CONFIG */}
          <section className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] bg-purple-500/20 text-purple-300 font-mono font-bold px-2 py-0.5 rounded-full">
                  SETUP
                </span>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 font-display">
                  1. Setup Manual & Target Reels (0-35s)
                </h2>
              </div>

              {/* Custom Input Form */}
              <form onSubmit={handleCustomSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-2">
                    Raw Idea / Topik Konten
                  </label>
                  <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="Masukkan ide mentah Anda di sini... (Contoh: Cara jitu nego gaji pas interview, resep rahasia bumbu sambal bawang ayam geprek)"
                    className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500/70 transition-colors placeholder:text-slate-600 resize-none font-medium leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1.5">
                      Niche / Kategori
                    </label>
                    <input
                      type="text"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      placeholder="e.g. Food & Cooking"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500/70 transition-colors font-medium mb-1"
                    />
                    <select
                      value={NICHES.includes(niche) ? niche : ""}
                      onChange={(e) => { if (e.target.value) setNiche(e.target.value); }}
                      className="w-full bg-slate-950/60 border border-slate-800/60 rounded-lg px-1.5 py-1 text-[10px] text-slate-500 focus:outline-none focus:border-purple-500/50"
                    >
                      <option value="">-- Pilih Saran Niche --</option>
                      {NICHES.map((n, idx) => (
                        <option key={idx} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1.5">
                      Tone / Gaya Bahasa
                    </label>
                    <input
                      type="text"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      placeholder="e.g. Sarcastic & Witty"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500/70 transition-colors font-medium mb-1"
                    />
                    <select
                      value={TONES.includes(tone) ? tone : ""}
                      onChange={(e) => { if (e.target.value) setTone(e.target.value); }}
                      className="w-full bg-slate-950/60 border border-slate-800/60 rounded-lg px-1.5 py-1 text-[10px] text-slate-500 focus:outline-none focus:border-purple-500/50"
                    >
                      <option value="">-- Pilih Saran Tone --</option>
                      {TONES.map((t, idx) => (
                        <option key={idx} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isBrainstorming}
                  className="w-full mt-2 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-purple-500/10 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isBrainstorming ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Brainstorming Angles...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Content Angles (0-35s)
                    </>
                  )}
                </button>
              </form>

              {/* Preset Selector */}
              <div className="mt-5 pt-4 border-t border-slate-800/60">
                <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-2">
                  Atau Isi Cepat dengan Template Inspirasi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_IDEAS.map((preset, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`text-left p-2.5 rounded-xl border text-[11px] font-medium transition-all duration-200 ${
                        idea === preset.idea
                          ? "bg-purple-600/10 border-purple-500/50 text-white shadow-md shadow-purple-500/5"
                          : "bg-slate-950/60 border-slate-800/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      }`}
                    >
                      <div className="font-bold truncate text-slate-200 mb-1 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-500" />
                        {preset.title}
                      </div>
                      <p className="line-clamp-2 text-[10px] leading-tight text-slate-400">{preset.idea}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* STEP 1: IDEATION (Content Angles) */}
          <section className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 flex flex-col flex-1 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono font-bold">
                  STEP 1
                </span>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-display">
                  Ide Menjadi Konten (Angles)
                </h2>
              </div>
              {isBrainstorming && <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></span>}
            </div>

            <p className="text-[11px] text-slate-400 mb-4 leading-normal font-medium">
              We generated 3 unique hooks targeted to specific psychological triggers. Select one to automatically build its script and optimization.
            </p>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-[360px] pr-1">
              {isBrainstorming ? (
                // Brainstorm Skeleton list
                Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/50 animate-pulse space-y-2">
                    <div className="h-3 bg-slate-800 rounded w-1/3"></div>
                    <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                    <div className="h-2 bg-slate-800 rounded w-1/2"></div>
                  </div>
                ))
              ) : angles.length > 0 ? (
                angles.map((ang) => (
                  <button
                    key={ang.id}
                    onClick={() => handleSelectAngle(ang)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 relative group flex flex-col justify-between ${
                      selectedAngle?.id === ang.id
                        ? "bg-purple-600/10 border-purple-500 text-slate-100 ring-1 ring-purple-500/20"
                        : "bg-slate-950/80 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className={`text-xs font-bold transition-colors ${selectedAngle?.id === ang.id ? "text-purple-300" : "text-slate-200 group-hover:text-purple-400"}`}>
                        {ang.title}
                      </p>
                      <span className={`text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        selectedAngle?.id === ang.id 
                          ? "bg-purple-500/20 text-purple-300 border border-purple-500/30" 
                          : "bg-slate-900 text-slate-500 border border-slate-800"
                      }`}>
                        🎯 {ang.trigger}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-400 line-clamp-3">
                      {ang.summary}
                    </p>
                    <div className="mt-3 flex items-center justify-end text-[10px] text-purple-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Develop this angle</span>
                      <ChevronRight className="w-3 h-3 ml-0.5" />
                    </div>
                  </button>
                ))
              ) : (
                <div className="h-48 rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center p-4 text-center text-slate-500">
                  <Video className="w-8 h-8 mb-2 text-slate-600" />
                  <p className="text-xs">No angles loaded yet.</p>
                  <p className="text-[10px] text-slate-600 mt-1">Select a preset above or click Generate</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* WORKFLOW DETAILED VIEW (Col 5-12) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0"></span>
                <span>{error}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                {angles.length === 0 ? (
                  <button
                    onClick={() => generateAngles(idea, niche, tone)}
                    className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry Brainstorm
                  </button>
                ) : selectedAngle && !packageData ? (
                  <button
                    onClick={() => handleSelectAngle(selectedAngle, idea, niche, tone)}
                    className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry Script
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* CHOSEN ANGLE HEADER */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Active Working Angle</div>
              <h3 className="text-base font-bold text-slate-200 mt-0.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                {selectedAngle ? selectedAngle.title : "Analyzing concept..."}
              </h3>
            </div>
            {selectedAngle && (
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-full text-xs text-slate-400 font-semibold font-mono">
                  Trigger: {selectedAngle.trigger}
                </span>
                <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs text-purple-400 font-bold uppercase tracking-tight">
                  {niche}
                </span>
              </div>
            )}
          </div>

          {/* MAIN WORKING GRID (BENTO MULTI-PANEL) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* STEP 2: VIRAL RESEARCH & VALIDATION */}
            <section className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 shadow-2xl flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono font-bold">
                  STEP 2
                </span>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-display">
                  Viral Research & Validation
                </h2>
              </div>

              {isDeveloping ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                  <div className="h-3 bg-slate-800 rounded w-full"></div>
                  <div className="h-3 bg-slate-800 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-800 rounded w-1/2"></div>
                </div>
              ) : packageData ? (
                <div className="space-y-4">
                  {/* SEO KEYWORDS */}
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1.5">
                      3 SEO Keywords (High-Volume Search Terms)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {packageData.seoKeywords.map((keyword, index) => (
                        <button
                          key={index}
                          onClick={() => triggerCopy(keyword, `keyword-${index}`)}
                          className="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-300 font-mono px-2.5 py-1 rounded-md border border-slate-800 transition-colors flex items-center gap-1 group/btn"
                        >
                          <span>{keyword}</span>
                          {copiedText === `keyword-${index}` ? (
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-2.5 h-2.5 text-slate-600 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* HOOK STRATEGY */}
                  <div className="border-t border-slate-800/60 pt-3">
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                      0-3s Hook Strategy (Scroll-Stopper)
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-slate-300">
                      {packageData.hookStrategy}
                    </p>
                  </div>

                  {/* RETENTION STRATEGY */}
                  <div className="border-t border-slate-800/60 pt-3">
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                      Retention Pattern Interrupt
                    </span>
                    <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-[11px] leading-relaxed text-slate-300">
                      <span className="inline-block text-[9px] font-mono text-purple-400 font-bold bg-purple-500/10 px-1.5 py-0.5 rounded mr-1.5">
                        PATTERN SHIFT
                      </span>
                      {packageData.retentionStrategy}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-44 border border-dashed border-slate-800/80 rounded-xl flex flex-col items-center justify-center p-4 text-slate-500 text-center">
                  <Search className="w-6 h-6 mb-2 text-slate-600" />
                  <p className="text-[11px]">Select an angle above to populate viral research</p>
                </div>
              )}
            </section>

            {/* STEP 4: SEO-OPTIMIZED CAPTIONS */}
            <section className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono font-bold">
                    STEP 4
                  </span>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-display">
                    SEO-Optimized Caption
                  </h2>
                </div>
                {packageData && (
                  <div className="flex gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                    <button
                      onClick={() => setActiveCaptionTab("short")}
                      className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                        activeCaptionTab === "short" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      Short
                    </button>
                    <button
                      onClick={() => setActiveCaptionTab("story")}
                      className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                        activeCaptionTab === "story" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      Story
                    </button>
                  </div>
                )}
              </div>

              {isDeveloping ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-3 bg-slate-800 rounded w-3/4"></div>
                  <div className="h-10 bg-slate-800 rounded w-full"></div>
                </div>
              ) : packageData ? (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 h-36 overflow-y-auto relative group">
                    <button
                      onClick={() => triggerCopy(activeCaptionTab === "short" ? packageData.captionShort : packageData.captionStory, "caption")}
                      className="absolute top-2 right-2 p-1.5 bg-slate-900/80 hover:bg-slate-800 rounded-md border border-slate-800 transition-colors opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white flex items-center gap-1"
                      title="Copy Caption"
                    >
                      {copiedText === "caption" ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                    <p className="text-[11.5px] leading-relaxed text-slate-300 whitespace-pre-line font-medium pr-6">
                      {activeCaptionTab === "short" ? packageData.captionShort : packageData.captionStory}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between bg-slate-950/40 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-500 font-mono">Status: Ready for TikTok / Reels</span>
                    <button
                      onClick={() => triggerCopy(activeCaptionTab === "short" ? packageData.captionShort : packageData.captionStory, "caption")}
                      className="px-3 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-lg text-[10px] font-bold uppercase transition-colors"
                    >
                      {copiedText === "caption" ? "Copied!" : "Copy Active Caption"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-44 border border-dashed border-slate-800/80 rounded-xl flex flex-col items-center justify-center p-4 text-slate-500 text-center">
                  <FileText className="w-6 h-6 mb-2 text-slate-600" />
                  <p className="text-[11px]">Choose an angle to write optimized captions</p>
                </div>
              )}
            </section>

            {/* STEP 5 & 6: HASHTAGS & SOCIAL BOOST */}
            <section className="col-span-1 md:col-span-2 bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono font-bold">
                  STEP 5 & 6
                </span>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-display">
                  Hashtags & Engagement Drivers
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* STEP 5: HYBRID HASHTAGS */}
                <div className="space-y-2">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    Step 5: Hybrid Hashtag Strategy (Exactly 5-7 Tags)
                  </span>

                  {isDeveloping ? (
                    <div className="space-y-1 animate-pulse">
                      <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                      <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                    </div>
                  ) : packageData ? (
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-2.5">
                        {packageData.hashtags.map((tag, index) => (
                          <span key={index} className="text-[10px] bg-purple-500/5 text-purple-300 font-mono px-2.5 py-1 rounded-md border border-purple-500/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={() => triggerCopy(packageData.hashtags.join(" "), "tags")}
                        className="text-[10.5px] bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 transition-colors flex items-center gap-1.5"
                      >
                        <Hash className="w-3 h-3 text-purple-400" />
                        {copiedText === "tags" ? "Copied Hashtags!" : "Copy Hashtag Block"}
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">Awaiting content selection...</p>
                  )}
                </div>

                {/* STEP 6: PINNED COMMENT */}
                <div className="space-y-3">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    Step 6: Pinned Comment Engagement Loops
                  </span>

                  {isDeveloping ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-3 bg-slate-800 rounded w-1/3"></div>
                      <div className="h-6 bg-slate-800 rounded w-full"></div>
                    </div>
                  ) : packageData ? (
                    <div className="space-y-2">
                      <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 relative group">
                        <span className="block text-[8px] uppercase tracking-wider font-bold text-fuchsia-400 mb-1">
                          Option A: Polarizing / Discussion
                        </span>
                        <p className="text-[10.5px] italic text-slate-300">
                          {packageData.commentPolarizing}
                        </p>
                        <button
                          onClick={() => triggerCopy(packageData.commentPolarizing, "commentA")}
                          className="absolute right-2 top-2 text-[9px] text-slate-500 hover:text-slate-300 transition-colors"
                        >
                          {copiedText === "commentA" ? "Copied" : "Copy"}
                        </button>
                      </div>

                      <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 relative group">
                        <span className="block text-[8px] uppercase tracking-wider font-bold text-pink-400 mb-1">
                          Option B: Value / Loop Builder
                        </span>
                        <p className="text-[10.5px] italic text-slate-300">
                          {packageData.commentValue}
                        </p>
                        <button
                          onClick={() => triggerCopy(packageData.commentValue, "commentB")}
                          className="absolute right-2 top-2 text-[9px] text-slate-500 hover:text-slate-300 transition-colors"
                        >
                          {copiedText === "commentB" ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">Awaiting content selection...</p>
                  )}
                </div>

              </div>
            </section>

            {/* STEP 3: THE PRODUCTION SCRIPT & PLAYABLE TELEPROMPTER */}
            <section className="col-span-1 md:col-span-2 bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 shadow-2xl flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono font-bold">
                    STEP 3
                  </span>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-display italic">
                    Production Script & Dialogue
                  </h2>
                </div>
                {packageData && (
                  <button
                    onClick={() => setShowTeleprompter(true)}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md shadow-purple-500/10"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    Open Teleprompter Reader
                  </button>
                )}
              </div>

              {isDeveloping ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-6 bg-slate-800 rounded w-1/3"></div>
                  <div className="h-20 bg-slate-800 rounded w-full"></div>
                  <div className="h-10 bg-slate-800 rounded w-full"></div>
                </div>
              ) : packageData ? (
                <div className="flex flex-col gap-3">
                  <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/30">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-950 text-slate-400 uppercase text-[9px] tracking-widest border-b border-slate-800">
                        <tr>
                          <th className="px-4 py-2.5 font-bold w-12 text-center font-mono">Time</th>
                          <th className="px-4 py-2.5 font-bold w-1/3 border-l border-slate-800">Visual & Audio Cue</th>
                          <th className="px-4 py-2.5 font-bold border-l border-slate-800">Spoken Dialogue (Casual Indonesian)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {packageData.script.map((line, index) => (
                          <tr key={index} className="hover:bg-slate-900/30 transition-colors">
                            <td className="px-4 py-3 align-top font-mono text-[10px] text-purple-400 text-center font-bold">
                              {line.timeRange}
                            </td>
                            <td className="px-4 py-3 align-top italic font-mono text-[11px] text-slate-400 border-l border-slate-800/40">
                              {line.visualCue}
                            </td>
                            <td className="px-4 py-3 align-top text-[11.5px] text-slate-200 border-l border-slate-800/40 leading-relaxed font-sans">
                              {line.spokenDialogue}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-between items-center bg-slate-950/40 px-3 py-2 rounded-xl border border-slate-800 mt-2">
                    <p className="text-[10px] text-slate-500 font-mono">
                      Casual indonesian slang dialogue generated organically.
                    </p>
                    <button
                      onClick={() => {
                        const scriptText = packageData.script
                          .map(line => `[${line.timeRange}] - ${line.visualCue}\nDialogue: "${line.spokenDialogue}"`)
                          .join("\n\n");
                        triggerCopy(scriptText, "fullScript");
                      }}
                      className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-[10px] font-bold uppercase transition-colors border border-slate-800 flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3 text-slate-500" />
                      {copiedText === "fullScript" ? "Script Copied!" : "Copy Full Script Text"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-56 border border-dashed border-slate-800/80 rounded-xl flex flex-col items-center justify-center p-6 text-slate-500 text-center">
                  <Video className="w-8 h-8 mb-2 text-slate-600" />
                  <p className="text-xs font-semibold">Ready to Shoot script builder</p>
                  <p className="text-[10px] text-slate-600 mt-1 max-w-sm">
                    Select a curated topic or type your own, select an ideation angle, and get a tailored viral 2-column script automatically formatted!
                  </p>
                </div>
              )}
            </section>

          </div>

        </div>

      </div>

      {/* FOOTER METADATA BAR */}
      <footer className="mt-6 flex flex-col sm:flex-row justify-between items-center bg-slate-900/20 border border-slate-800/50 rounded-xl px-4 py-2.5 text-[10px] text-slate-600 font-mono gap-2">
        <p>CREATORFLOW_ENGINE_V2.0 // STATUS: SYSTEM_ACTIVE // API: SERVER_SIDE_GEMINI</p>
        <div className="flex gap-4">
          <span>Target Platform: TikTok / Reels / Shorts</span>
          <span className="text-slate-500">•</span>
          <span>Crafted for high-retention engagement</span>
        </div>
      </footer>

      {/* TELEPROMPTER MODAL INTERACTIVE COMPONENT */}
      <AnimatePresence>
        {showTeleprompter && packageData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#070709]/95 z-50 flex flex-col justify-between p-4 md:p-8 font-sans overflow-hidden"
          >
            {/* Top Bar controls */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm">
                  TP
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                    Live Teleprompter Studio
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">{selectedAngle?.title}</p>
                </div>
              </div>

              {/* Slider / Text settings */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4.5 h-4.5 text-slate-400" />
                  <span className="text-xs text-slate-400 font-mono">Scroll Speed:</span>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={teleprompterSpeed}
                    onChange={(e) => setTeleprompterSpeed(Number(e.target.value))}
                    className="w-24 accent-purple-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-xs text-slate-300 font-mono w-4">{teleprompterSpeed}</span>
                </div>

                <div className="flex items-center gap-2 border-l border-slate-800 pl-6">
                  <Type className="w-4.5 h-4.5 text-slate-400" />
                  <span className="text-xs text-slate-400 font-mono">Font Size:</span>
                  <button
                    onClick={() => setTeleprompterFontSize(prev => Math.max(16, prev - 2))}
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 text-[10px] font-bold"
                  >
                    A-
                  </button>
                  <span className="text-xs font-mono font-bold text-slate-300">{teleprompterFontSize}px</span>
                  <button
                    onClick={() => setTeleprompterFontSize(prev => Math.min(48, prev + 2))}
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 text-[10px] font-bold"
                  >
                    A+
                  </button>
                </div>

                <button
                  onClick={() => {
                    setTeleprompterPlaying(false);
                    setShowTeleprompter(false);
                  }}
                  className="ml-4 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold uppercase transition-all"
                >
                  Exit Stage
                </button>
              </div>
            </div>

            {/* Core teleprompter scrolling area */}
            <div className="flex-1 my-6 relative overflow-hidden flex flex-col items-center justify-center">
              {/* Top and Bottom Fade Overlays */}
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#070709] to-transparent z-10 pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#070709] to-transparent z-10 pointer-events-none" />

              {/* Central Reading Marker */}
              <div className="absolute left-0 right-0 h-24 border-y border-purple-500/40 bg-purple-500/5 pointer-events-none z-0 flex items-center justify-start pl-4">
                <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  Read Zone
                </span>
              </div>

              {/* Scrolling Content */}
              <div
                ref={scrollRef}
                className="w-full max-w-3xl h-full overflow-y-auto px-6 py-32 space-y-16 scroll-smooth z-10"
                style={{ scrollbarWidth: "none" }}
              >
                {packageData.script.map((line, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                        {line.timeRange}
                      </span>
                      <span className="text-xs font-mono text-slate-500 italic">
                        Visual Cue: {line.visualCue}
                      </span>
                    </div>
                    <p
                      className="font-bold leading-relaxed text-slate-100 font-display transition-colors duration-200"
                      style={{ fontSize: `${teleprompterFontSize}px` }}
                    >
                      {line.spokenDialogue}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom playback bar */}
            <div className="border-t border-slate-800 pt-4 flex justify-between items-center">
              <div className="text-xs text-slate-500 font-mono">
                Press Space or Click Play to start/stop scrolling. Use A-/A+ to customize reading size.
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    if (scrollRef.current) scrollRef.current.scrollTop = 0;
                    setTeleprompterPlaying(false);
                  }}
                  className="p-3 bg-slate-950 hover:bg-slate-800 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition-colors"
                  title="Reset Teleprompter"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setTeleprompterPlaying(prev => !prev)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20"
                >
                  {teleprompterPlaying ? (
                    <>
                      <Pause className="w-5 h-5 fill-current" />
                      Pause Scroll
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      Start Playback
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
