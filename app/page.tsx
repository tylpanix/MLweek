"use client";

import React, { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import SplashScreen from "./components/splash-screen";

// Використовуємо стандартний підхід dynamic для Next.js
const MusicScene = dynamic(() => import("./components/music-scene"), {
  ssr: false,
  loading: () => <div className="flex-1 min-h-[75vh] w-full" />,
});
const PlagiarismAlert = dynamic(() => import("./components/plagiarism-alert"), {
  ssr: false 
});


// Outline icons
const UploadIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="17,8 12,3 7,8" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MusicIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="6" cy="18" r="3"/>
    <circle cx="18" cy="16" r="3"/>
  </svg>
);

const PlayIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <polygon points="5,3 19,12 5,21" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const WaveIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M2 12h2l2-4 3 8 3-6 2 4 2-2h6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CheckIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20,6 9,17 4,12" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const VocalIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="12" y1="19" x2="12" y2="23" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="8" y1="23" x2="16" y2="23" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const FrequencyIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="4" y="4" width="3" height="16" rx="1" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="10.5" y="8" width="3" height="12" rx="1" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="17" y="2" width="3" height="18" rx="1" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const GithubIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Waveform visualization
function Waveform({ segments, isActive = false }: { segments: { color: string; start: number; end: number }[], isActive?: boolean }) {
  const bars = 80;
  
  const getBarColor = (index: number) => {
    const position = index / bars;
    for (const seg of segments) {
      if (position >= seg.start && position <= seg.end) {
        return seg.color;
      }
    }
    return isActive ? 'bg-sky-300/60' : 'bg-slate-200/40';
  };

  return (
    <div className="flex items-center gap-[1px] w-full h-full">
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          className={`flex-1 rounded-full transition-all duration-300 ${getBarColor(i)}`}
          style={{ 
            height: `${30 + Math.sin(i * 0.4) * 25 + (i % 5) * 10 * 45}%`,
          }}
        />
      ))}
    </div>
  );
}

// Progress stages — білий текст під час аналізу (куля фіолетова)
function AnalysisProgress({ stage, progress }: { stage: number; progress: number }) {
  const stages = [
    { name: 'Завантаження', icon: <UploadIcon /> },
    { name: 'Аналіз вокалу', icon: <VocalIcon /> },
    { name: 'Перевірка ритму', icon: <WaveIcon /> },
    { name: 'Тональність', icon: <MusicIcon /> },
    { name: 'Пошук збігів', icon: <FrequencyIcon /> },
  ];

  return (
    <div className="text-center relative z-10">
      <div className="mb-6">
        <p className="text-xl font-extralight tracking-[0.25em] text-white uppercase drop-shadow-lg">{stages[stage]?.name}</p>
        <p className="text-8xl font-thin text-white mt-4 tabular-nums drop-shadow-lg">
          {Math.round(progress)}%
        </p>
      </div>

      <div className="flex justify-center gap-3 mt-10">
        {stages.map((s, i) => (
          <div 
            key={i}
            className={`relative transition-all duration-700 ${
              i <= stage ? 'opacity-100' : 'opacity-30'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-700 ${
              i < stage 
                ? 'bg-white/90 text-violet-600 shadow-lg' 
                : i === stage 
                  ? 'bg-white text-violet-600 shadow-xl ring-2 ring-white/50 backdrop-blur-sm'
                  : 'bg-white/20 text-white backdrop-blur-sm border border-white/30'
            }`}>
              {i < stage ? <CheckIcon /> : s.icon}
            </div>
            {i < stages.length - 1 && (
              <div className={`absolute top-1/2 left-full w-3 h-[1px] -translate-y-1/2 transition-all duration-700 ${
                i < stage ? 'bg-white/80' : 'bg-white/20'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Song schema - більша висота та текст
function SongSchema({ segments }: { segments: { color: string; start: number; end: number; label: string }[] }) {
  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-sm font-medium text-slate-500 tracking-[0.2em] uppercase">Схема пісні</span>
        <div className="flex-1 h-px bg-gradient-to-r from-slate-200/50 to-transparent" />
        <div className="flex gap-5">
          {segments.map((seg, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <div className={`w-2.5 h-2.5 rounded-full ${seg.color}`} />
              <span className="text-slate-500 font-light tracking-wide">{seg.label}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="relative h-24 bg-white/20 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/30">
        <div className="absolute inset-0 flex items-center px-4">
          {Array.from({ length: 120 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 mx-[0.5px] bg-slate-300/30 rounded-full transition-all"
style={{ height: `${25 + Math.sin(i * 0.2) * 20 + ((i * 133.1) % 40)}%` }}            />
          ))}
        </div>
        
        {segments.map((seg, i) => (
          <div
            key={i}
            className={`absolute top-2 bottom-2 ${seg.color} rounded-xl opacity-50`}
            style={{
              left: `${seg.start * 100}%`,
              width: `${(seg.end - seg.start) * 100}%`,
            }}
          />
        ))}
        
        <div className="absolute bottom-2 left-0 right-0 flex justify-between px-4 text-xs text-slate-500 font-mono tracking-wider">
          <span>0:00</span>
          <span>1:00</span>
          <span>2:00</span>
          <span>3:00</span>
        </div>
      </div>
    </div>
  );
}

// Match result row - більші результати
function MatchRow({ 
  title, 
  artist, 
  score, 
  time, 
  color,
  segments,
  index
}: { 
  title: string; 
  artist: string; 
  score: number; 
  time: string; 
  color: string;
  segments: { color: string; start: number; end: number }[];
  index: number;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="group relative w-full py-5 px-6 rounded-2xl transition-all duration-500 hover:bg-white/30 hover:backdrop-blur-sm border border-transparent hover:border-white/40"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-center gap-6">
        {/* Play button */}
        <button className="w-12 h-12 rounded-full bg-white/40 hover:bg-gradient-to-br hover:from-sky-400 hover:to-violet-500 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:shadow-sky-200/20 border border-white/50 group-hover:border-transparent backdrop-blur-sm flex-shrink-0">
          <span className="text-slate-500 group-hover:text-white transition-colors ml-0.5"><PlayIcon /></span>
        </button>
        
        {/* Info */}
        <div className="w-56 flex-shrink-0">
          <h3 className="font-semibold text-slate-700 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-sky-500 group-hover:to-violet-500 transition-all duration-300 text-lg">{title}</h3>
          <p className="text-sm text-slate-500 mt-1 font-light">{artist}</p>
        </div>

        {/* Waveform */}
        <div className="flex-1 h-12 rounded-lg overflow-hidden min-w-0">
          <Waveform segments={segments} isActive={isHovered} />
        </div>

        {/* Time */}
        <div className="flex items-center gap-2 w-32 flex-shrink-0">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <span className="text-sm text-slate-500 font-mono tracking-wide">{time}</span>
        </div>

        {/* Score */}
        <div className={`px-5 py-2 rounded-full text-base font-semibold min-w-[80px] text-center transition-all duration-300 ${
          score >= 80 ? 'bg-rose-100/60 text-rose-600 group-hover:bg-rose-100' : 
          score >= 50 ? 'bg-amber-100/60 text-amber-600 group-hover:bg-amber-100' : 
          'bg-emerald-100/60 text-emerald-600 group-hover:bg-emerald-100'
        }`}>
          {score}%
        </div>
      </div>
    </div>
  );
}

export default function MusicScanner() {
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);

  const startAnalysis = () => {
    setLoading(true);
    setShowResults(false);
    setShowAlert(false);
    setStage(0);
    setProgress(0);
  };

  useEffect(() => {
    if (!loading) return;

    const totalDuration = 6000;
    const stagesCount = 5;
    const stageInterval = totalDuration / stagesCount;
    
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setLoading(false);
          setShowResults(true);
          // Show alert for high match score
          setTimeout(() => setShowAlert(true), 800);
          return 100;
        }
        return prev + 0.8;
      });
    }, totalDuration / 125);

    const stageTimer = setInterval(() => {
      setStage(prev => {
        if (prev >= stagesCount - 1) {
          clearInterval(stageTimer);
          return prev;
        }
        return prev + 1;
      });
    }, stageInterval);

    return () => {
      clearInterval(progressInterval);
      clearInterval(stageTimer);
    };
  }, [loading]);

  const songSegments = [
    { color: 'bg-sky-400', start: 0.1, end: 0.2, label: 'Збіг #1' },
    { color: 'bg-violet-400', start: 0.35, end: 0.45, label: 'Збіг #2' },
    { color: 'bg-emerald-400', start: 0.7, end: 0.78, label: 'Збіг #3' },
  ];

  const results = [
    { 
      title: "Sweet Child O' Mine", 
      artist: "Guns N' Roses", 
      score: 94, 
      time: "00:12 - 00:24",
      color: 'bg-sky-400',
      segments: [{ color: 'bg-sky-400', start: 0.15, end: 0.35 }]
    },
    { 
      title: "Midnight City", 
      artist: "M83", 
      score: 62, 
      time: "01:05 - 01:15",
      color: 'bg-violet-400',
      segments: [{ color: 'bg-violet-400', start: 0.4, end: 0.55 }]
    },
    { 
      title: "Starlight", 
      artist: "Muse", 
      score: 45, 
      time: "02:10 - 02:18",
      color: 'bg-emerald-400',
      segments: [{ color: 'bg-emerald-400', start: 0.65, end: 0.8 }]
    },
  ];

  const features = [
    { icon: <MusicIcon />, text: "Аналіз мелодії" },
    { icon: <VocalIcon />, text: "Розпізнавання вокалу" },
    { icon: <WaveIcon />, text: "Перевірка ритму" },
    { icon: <FrequencyIcon />, text: "Порівняння частот" },
  ];

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-violet-50/40 text-slate-900 font-sans overflow-hidden">
      {/* Subtle animated gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-25%] right-[-10%] w-[55%] h-[55%] bg-gradient-to-br from-sky-100/60 to-sky-200/30 blur-[150px] rounded-full animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-25%] left-[-10%] w-[55%] h-[55%] bg-gradient-to-br from-violet-100/60 to-violet-200/30 blur-[150px] rounded-full animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-gradient-to-br from-sky-50/40 to-violet-50/40 blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header — одна панель з легким відтінком, функціонал в один ряд */}
        <header className="flex flex-row flex-nowrap justify-between items-center gap-6 px-6 lg:px-12 py-4 bg-gradient-to-r from-sky-50/80 via-violet-50/60 to-sky-50/80">
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-violet-500 rounded-xl flex items-center justify-center shadow-md shadow-sky-200/30">
              <span className="text-white"><MusicIcon /></span>
            </div>
            <h1 className="text-lg font-semibold tracking-tight whitespace-nowrap">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-violet-500">BEATGUARD</span>
              <span className="text-slate-400 font-light ml-1">AI</span>
            </h1>
          </div>
          <nav className="flex flex-nowrap items-center gap-8 overflow-x-auto py-1 min-w-0">
            {features.map((f, i) => (
              <span key={i} className="flex items-center gap-2 text-slate-600 hover:text-sky-600 transition-colors cursor-default group flex-shrink-0 whitespace-nowrap">
                <span className="text-sky-400/80 group-hover:text-sky-500 transition-opacity">{f.icon}</span>
                <span className="text-sm font-medium tracking-wide">{f.text}</span>
              </span>
            ))}
          </nav>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center px-6 lg:px-12">
          
          {/* Hero text */}
          {!loading && !showResults && (
            <div className="text-center mt-8 mb-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
              <h2 className="text-4xl md:text-6xl font-extralight text-slate-800 tracking-tight leading-tight">
                Перевірте вашу музику на
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-violet-500 to-sky-500 font-light">
                  унікальність
                </span>
              </h2>
              <p className="text-slate-600 mt-5 max-w-xl mx-auto font-light leading-relaxed text-base md:text-lg">
                Штучний інтелект аналізує мелодію, вокал, ритм та частотні характеристики 
                вашого треку для виявлення схожості з існуючими композиціями
              </p>
            </div>
          )}
          
          {/* 3D Scene - майже на весь екран */}
          <div className="relative w-full flex-1 min-h-0 flex items-center justify-center" style={{ minHeight: '85vh' }}>
            <Suspense fallback={null}>
              <MusicScene isAnalyzing={loading} progress={progress} />
            </Suspense>
            
            {/* Overlay content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
              {loading && (
                <AnalysisProgress stage={stage} progress={progress} />
              )}
              
              {!loading && !showResults && (
                <div className="text-center pointer-events-auto">
                  <div className="group border-2 border-dashed border-slate-400 rounded-3xl p-14 md:p-16 flex flex-col items-center justify-center hover:border-sky-500 hover:bg-white/40 transition-all duration-500 cursor-pointer backdrop-blur-sm bg-white/25 min-w-[320px]">
                    <div className="w-20 h-20 rounded-2xl bg-white/70 border-2 border-slate-300 group-hover:border-sky-300 group-hover:shadow-lg group-hover:shadow-sky-200/50 flex items-center justify-center mb-5 transition-all duration-500 backdrop-blur-sm">
                      <span className="text-slate-500 group-hover:text-sky-500 transition-colors duration-300"><UploadIcon /></span>
                    </div>
                    <p className="text-slate-700 font-medium tracking-wide text-lg">Перетягніть аудіофайл для аналізу</p>
                    <span className="text-sm text-slate-500 mt-2 font-light tracking-widest">MP3, WAV, OGG</span>
                  </div>
                  
                  <button 
                    onClick={startAnalysis}
                    className="mt-6 px-10 py-3.5 bg-white/95 text-slate-700 rounded-full font-medium tracking-wide hover:bg-white transition-all duration-500 flex items-center justify-center gap-2 shadow-xl border-2 border-slate-200 hover:border-sky-300 mx-auto text-base"
                  >
                    <WaveIcon />
                    <span>Розпочати аналіз</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Results Section - Full Width */}
          {showResults && (
            <div className="w-full max-w-5xl mt-2 space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              
              {/* Original Song Schema */}
              <div className="w-full">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-sm font-medium text-slate-500 tracking-[0.2em] uppercase">Оригінальний трек</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-slate-200/50 to-transparent" />
                  <div className="flex items-center gap-3">
                    <button className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center shadow-md shadow-sky-200/30 hover:scale-105 transition-transform">
                      <span className="text-white ml-0.5"><PlayIcon /></span>
                    </button>
                    <span className="text-sm text-slate-500 font-mono">3:24</span>
                  </div>
                </div>
                <SongSchema segments={songSegments} />
              </div>

              {/* Stats Row */}
              <div className="flex items-center justify-center gap-16 py-6">
                {[
                  { label: 'Знайдено збігів', value: '3', color: 'text-sky-600' },
                  { label: 'Максимальний збіг', value: '94%', color: 'text-rose-600' },
                  { label: 'Час аналізу', value: '6 сек', color: 'text-emerald-600' },
                ].map((stat, i) => (
                  <div key={i} className="text-center">
                    <p className={`text-3xl font-semibold ${stat.color}`}>{stat.value}</p>
                    <p className="text-sm text-slate-500 uppercase tracking-[0.15em] mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Results Header */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-500 tracking-[0.2em] uppercase">Знайдені збіги</span>
                <div className="flex-1 h-px bg-gradient-to-r from-slate-200/50 to-transparent" />
              </div>

              {/* Results List - Full Width Rows */}
              <div className="w-full space-y-2">
                {results.map((result, i) => (
                  <MatchRow key={i} {...result} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="py-6 px-6 lg:px-12 border-t border-slate-200">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <span className="font-light">2024 BeatGuard AI</span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <a href="#" className="hover:text-sky-600 transition-colors">Політика конфіденційності</a>
              <a href="#" className="hover:text-sky-600 transition-colors">Умови використання</a>
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className="text-slate-500 hover:text-sky-600 transition-colors">
                <GithubIcon />
              </a>
              <span className="text-xs text-slate-500 font-light tracking-wide">v1.0.0</span>
            </div>
          </div>
        </footer>
      </div>

      {/* Plagiarism Alert Modal */}
      <PlagiarismAlert
        isVisible={showAlert}
        onClose={() => setShowAlert(false)}
        matchTitle="Sweet Child O' Mine"
        matchArtist="Guns N' Roses"
        matchScore={94}
      />
    </main>
  );
}
