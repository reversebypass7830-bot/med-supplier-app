'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi, AlertTriangle, X } from 'lucide-react';

export function InternetStatus() {
  const [isOffline, setIsOffline] = useState(false);
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setShowStatus(true);
      setTimeout(() => setShowStatus(false), 5000);
    };
    const handleOffline = () => {
      setIsOffline(true);
      setShowStatus(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (!navigator.onLine) {
      setIsOffline(true);
      setShowStatus(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {(isOffline || showStatus) && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-[10000] p-4 flex justify-center pointer-events-none"
        >
          <div className={`pointer-events-auto flex items-center gap-5 px-8 py-4 rounded-[2rem] border-2 shadow-2xl backdrop-blur-2xl transition-all duration-500 ${
            isOffline 
              ? 'bg-rose-600 border-rose-500 text-white shadow-rose-900/40 scale-105' 
              : 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-900/40'
          }`}>
             <div className="size-10 rounded-2xl bg-white/20 flex items-center justify-center border border-white/30">
                {isOffline ? <WifiOff className="size-5 animate-pulse" /> : <Wifi className="size-5" />}
             </div>
             
             <div className="flex flex-col">
                <p className="text-sm font-black uppercase italic tracking-widest leading-none">
                  {isOffline ? 'YOU ARE OFFLINE' : 'CONNECTION RESTORED'}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] mt-1.5 opacity-90 italic">
                  {isOffline ? 'MEDPHARMA NETWORK ACCESS SUSPENDED' : 'RE-ESTABLISHING SECURE PROTOCOLS'}
                </p>
             </div>

             {isOffline && (
                <div className="ml-6 pl-6 border-l border-white/20">
                   <AlertTriangle className="size-5 text-white/80 animate-bounce" />
                </div>
             )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
