"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExiting(true);
          setTimeout(onComplete, 800);
          return 100;
        }
        return prev + 2;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 50%, #ede9fe 100%)",
          }}
        >
          {/* Animated gradient orbs */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              animate={{
                x: [0, 100, 0],
                y: [0, -50, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
              className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-sky-200/50 rounded-full blur-[120px]"
            />
            <motion.div
              animate={{
                x: [0, -100, 0],
                y: [0, 50, 0],
                scale: [1, 1.3, 1],
              }}
              transition={{ duration: 10, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
              className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-violet-200/50 rounded-full blur-[120px]"
            />
          </div>

          {/* Floating notes */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              animate={{
                opacity: [0, 0.4, 0],
                y: [-20, -150],
                x: Math.sin(i * 0.8) * 100,
              }}
              transition={{
                duration: 4,
                repeat: Number.POSITIVE_INFINITY,
                delay: i * 0.5,
                ease: "easeOut",
              }}
              className="absolute text-sky-300/60 font-light"
              style={{
                left: `${15 + i * 10}%`,
                bottom: "20%",
                fontSize: `${20 + (i % 3) * 10}px`,
              }}
            >
              {["♪", "♫", "♬", "♩"][i % 4]}
            </motion.div>
          ))}

          {/* Center content */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Logo sphere */}
            <motion.div
              animate={{
                scale: [1, 1.05, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
              className="relative mb-10"
            >
              {/* Outer glow ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                className="absolute -inset-8"
              >
                <div className="w-full h-full rounded-full border border-sky-200/50" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-sky-300" />
              </motion.div>

              {/* Main sphere */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-sky-300 via-violet-300 to-sky-400 shadow-2xl shadow-sky-200/60 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 0.9, 1] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                  className="text-white text-3xl"
                >
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="6" cy="18" r="3"/>
                    <circle cx="18" cy="16" r="3"/>
                  </svg>
                </motion.div>
              </div>

              {/* Inner glow */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-t from-violet-400/20 to-transparent" />
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-light tracking-[0.3em] mb-2"
            >
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-violet-500">
                BEATGUARD
              </span>
              <span className="text-slate-300 ml-2">AI</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-slate-400 text-sm tracking-[0.2em] font-light mb-12"
            >
              MUSIC PLAGIARISM SCANNER
            </motion.p>

            {/* Progress bar */}
            <div className="w-64 relative">
              <div className="h-[2px] bg-slate-200/50 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-sky-400 via-violet-400 to-sky-400 rounded-full"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-xs text-slate-400 mt-4 tracking-widest font-light"
              >
                {progress < 30 && "Initializing..."}
                {progress >= 30 && progress < 60 && "Loading assets..."}
                {progress >= 60 && progress < 90 && "Preparing interface..."}
                {progress >= 90 && "Ready"}
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
