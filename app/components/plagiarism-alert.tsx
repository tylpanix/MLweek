"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const WarningIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CloseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function PlagiarismAlert({ 
  isVisible, 
  onClose,
  matchTitle,
  matchArtist,
  matchScore
}: { 
  isVisible: boolean; 
  onClose: () => void;
  matchTitle: string;
  matchArtist: string;
  matchScore: number;
}) {
  const [showPulse, setShowPulse] = useState(true);

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => setShowPulse(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Background overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm"
          />

          {/* Alert modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-rose-200/30 border border-rose-100 max-w-md w-full mx-4 overflow-hidden pointer-events-auto">
              
              {/* Animated background pulse */}
              {showPulse && (
                <motion.div
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: [0.5, 0.2, 0.5] }}
                  transition={{ duration: 1.5, repeat: 2 }}
                  className="absolute inset-0 bg-gradient-to-br from-rose-100/50 to-orange-100/50"
                />
              )}

              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10"
              >
                <CloseIcon />
              </button>

              {/* Content */}
              <div className="relative p-8 text-center">
                {/* Warning icon with animation */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 10, stiffness: 200, delay: 0.1 }}
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-rose-100 to-orange-100 flex items-center justify-center"
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                    className="text-rose-500"
                  >
                    <WarningIcon />
                  </motion.div>
                </motion.div>

                {/* Title */}
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-light text-slate-800 mb-2"
                >
                  Виявлено потенційний
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-500 font-medium">
                    плагіат
                  </span>
                </motion.h2>

                {/* Score */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="my-6"
                >
                  <span className="text-6xl font-thin text-rose-500">{matchScore}</span>
                  <span className="text-2xl text-rose-400 font-light">%</span>
                  <p className="text-xs text-slate-400 uppercase tracking-[0.2em] mt-2">збіг</p>
                </motion.div>

                {/* Match info */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-slate-50/80 rounded-2xl p-4 mb-6"
                >
                  <p className="text-xs text-slate-400 uppercase tracking-[0.15em] mb-2">Збіг з треком</p>
                  <p className="text-lg font-medium text-slate-700">{matchTitle}</p>
                  <p className="text-sm text-slate-500">{matchArtist}</p>
                </motion.div>

                {/* Warning text */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-sm text-slate-500 leading-relaxed mb-6"
                >
                  Рекомендуємо переглянути виділені фрагменти та, за необхідності, внести зміни до вашої композиції.
                </motion.p>

                {/* Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex gap-3 justify-center"
                >
                  <button
                    onClick={onClose}
                    className="px-6 py-3 rounded-full text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Закрити
                  </button>
                  <button className="px-6 py-3 rounded-full text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 transition-all shadow-lg shadow-rose-200/50">
                    Детальний звіт
                  </button>
                </motion.div>
              </div>

              {/* Bottom decorative line */}
              <div className="h-1 bg-gradient-to-r from-rose-400 via-orange-400 to-rose-400" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
