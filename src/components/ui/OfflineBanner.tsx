'use client';

import React, { useState, useEffect } from 'react';
import { WifiOff, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setTimeout(() => setShow(false), 3000);
    };
    const handleOffline = () => {
      setIsOffline(true);
      setShow(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (!navigator.onLine) {
      setIsOffline(true);
      setShow(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-0 inset-x-0 z-[9999] p-4"
        >
          <div className={`max-w-md mx-auto rounded-2xl border backdrop-blur-xl p-4 flex items-center justify-between shadow-2xl ${
            isOffline 
              ? 'bg-rose-600/90 border-rose-500 text-white' 
              : 'bg-green-600/90 border-green-500 text-white'
          }`}>
            <div className="flex items-center gap-4">
              <div className="size-10 rounded-xl bg-white/20 flex items-center justify-center">
                <WifiOff className={`size-6 ${isOffline ? 'animate-pulse' : ''}`} />
              </div>
              <div>
                <p className="text-sm font-black italic uppercase tracking-widest">
                  {isOffline ? 'NETWORK OFFLINE' : 'CONNECTION RESTORED'}
                </p>
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-tighter">
                  {isOffline ? 'Supply chain synchronization suspended' : 'Re-establishing node connection...'}
                </p>
              </div>
            </div>
            {!isOffline && (
              <button onClick={() => setShow(false)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <X size={16} />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
