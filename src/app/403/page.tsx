'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldX, Home, ArrowLeft, Lock, ShieldAlert, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Forbidden() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Premium Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-600/10 rounded-full blur-[150px] animate-pulse delay-700" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 max-w-2xl w-full text-center space-y-12"
      >
        <div className="flex justify-center">
          <motion.div
            animate={{ 
              rotateY: [0, 180, 360],
            }}
            transition={{ 
              duration: 4, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="size-48 rounded-[2.5rem] bg-red-500/10 border-2 border-red-500/20 flex items-center justify-center relative shadow-[0_0_80px_rgba(239,68,68,0.2)] backdrop-blur-3xl"
          >
            <ShieldX className="size-24 text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.4)]" />
            <div className="absolute -top-4 -right-4 size-12 bg-red-600 rounded-2xl flex items-center justify-center border-4 border-black shadow-xl">
               <Lock className="size-6 text-white" />
            </div>
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.h1 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="text-7xl md:text-8xl font-black text-white mb-2 tracking-tighter uppercase italic"
          >
            403
          </motion.h1>
          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-black text-slate-200 tracking-tight uppercase italic flex items-center justify-center gap-4">
              <Zap className="size-8 text-red-500 animate-pulse" /> ACCESS DENIED <Zap className="size-8 text-red-500 animate-pulse" />
            </h2>
            <p className="text-slate-500 font-black uppercase tracking-[0.5em] text-[10px] italic">Unauthorized Node Entry Violation</p>
          </div>
        </div>
        
        <p className="text-slate-400 text-xl font-medium max-w-lg mx-auto leading-relaxed italic">
          MedPharma security protocols have detected an unauthorized administrative access attempt. Your session identity does not carry the necessary cryptographic clearance for this sector.
          <br />
          <span className="text-red-500 font-black text-sm mt-6 block italic tracking-widest uppercase bg-red-500/10 py-3 rounded-xl border border-red-500/20">Attempt Logged in Security Repository</span>
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link href="/" className="w-full sm:w-auto">
            <Button className="w-full px-12 py-8 bg-red-600 hover:bg-red-500 text-white font-black italic uppercase rounded-2xl transition-all shadow-2xl shadow-red-600/40 text-lg group">
              <Home className="size-6 mr-3 group-hover:scale-110 transition-transform" />
              Return To Safety
            </Button>
          </Link>
          <Button 
            variant="outline"
            onClick={() => window.history.back()}
            className="w-full sm:w-auto px-12 py-8 border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white hover:bg-slate-800 font-black italic uppercase rounded-2xl text-lg tracking-widest group"
          >
            <ArrowLeft className="size-6 mr-3 group-hover:-translate-x-2 transition-transform" />
            Previous Node
          </Button>
        </div>
      </motion.div>

      {/* Security Scanning Effect */}
      <motion.div 
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 w-full h-[3px] bg-red-600/20 blur-sm pointer-events-none z-20"
      />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
    </div>
  );
}
