'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, AlertTriangle, Search, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Premium Effects */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[150px] animate-pulse delay-1000" />
      </div>

      <div className="max-w-2xl w-full text-center space-y-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative"
        >
          {/* Animated Illustration */}
          <div className="relative flex justify-center">
            <motion.div
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="size-64 rounded-[3rem] bg-slate-900 border-4 border-slate-800 backdrop-blur-3xl flex items-center justify-center shadow-2xl relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent rounded-[3rem]" />
              <div className="flex flex-col items-center">
                 <span className="text-9xl font-black text-white italic tracking-tighter opacity-20">404</span>
                 <motion.div
                   animate={{ 
                     scale: [1, 1.2, 1],
                     opacity: [0.5, 1, 0.5]
                   }}
                   transition={{ duration: 2, repeat: Infinity }}
                   className="absolute"
                 >
                    <Search className="size-24 text-blue-500 drop-shadow-[0_0_20px_rgba(37,99,235,0.4)]" />
                 </motion.div>
              </div>

              {/* Orbital Icons */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[-40px]"
              >
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 p-3 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl">
                    <ShieldAlert className="size-6 text-blue-500" />
                 </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter italic uppercase">
              Page Not Found
            </h1>
            <p className="text-slate-500 font-black uppercase tracking-[0.5em] text-xs mt-4 italic">System Error Protocol 404 • Resource Missing</p>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-slate-400 text-lg font-medium max-w-md mx-auto leading-relaxed italic"
          >
            The node you are attempting to access has been de-indexed or moved to a restricted sector.
          </motion.p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <Button 
            asChild
            className="px-10 py-8 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black italic transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-blue-600/30 w-full sm:w-auto text-lg"
          >
            <Link href="/">
              <Home className="size-6 mr-3" />
              BACK TO HOME
            </Link>
          </Button>
          <Button 
            variant="outline"
            onClick={() => window.history.back()}
            className="px-10 py-8 rounded-2xl border-slate-800 bg-slate-900/50 text-slate-300 font-black italic hover:bg-slate-800 w-full sm:w-auto text-lg group"
          >
            <ArrowLeft className="size-6 mr-3 group-hover:-translate-x-2 transition-transform" />
            GO BACK
          </Button>
        </motion.div>

        <div className="pt-20">
          <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.8em] italic">
            MedPharma B2B Network Infrastructure
          </p>
        </div>
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
    </div>
  );
}
