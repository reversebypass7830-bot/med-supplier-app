'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldX, Home, LogOut, Lock, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';

export default function Suspended() {
  const { signOut } = useAuth();

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 overflow-hidden">
      <div className="max-w-2xl w-full text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative"
        >
          {/* Pulsing Glow Background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[400px] bg-red-600/10 blur-[150px] animate-pulse rounded-full" />
          
          <div className="relative flex justify-center">
            <div className="size-56 rounded-full bg-slate-900/80 border-4 border-red-500/20 backdrop-blur-3xl flex items-center justify-center shadow-2xl">
              <ShieldX className="size-24 text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.4)]" />
              
              <div className="absolute -top-6 -right-6 p-4 bg-red-600 rounded-2xl shadow-xl shadow-red-600/40 -rotate-6">
                <Lock className="size-8 text-white" />
              </div>
            </div>
          </div>
        </motion.div>

        <div className="space-y-6 relative">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-7xl font-black text-white tracking-tight italic uppercase">
              <span className="text-red-500">ACCOUNT</span> <br /> 
              SUSPENDED
            </h1>
          </motion.div>
          <p className="text-slate-400 text-xl font-medium max-w-lg mx-auto leading-relaxed italic">
            "Your access to the MedPharma network has been terminated due to policy violations or verification failure."
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Button 
            onClick={() => signOut()}
            className="px-10 py-8 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black italic transition-all hover:scale-105 active:scale-95 shadow-xl shadow-red-600/20 w-full sm:w-auto"
          >
            <LogOut className="size-5 mr-3" />
            LOGOUT SYSTEM
          </Button>
          <Button 
            variant="outline"
            className="px-10 py-8 rounded-2xl border-slate-800 text-slate-300 font-black italic hover:bg-slate-900 w-full sm:w-auto"
          >
            <HelpCircle className="size-5 mr-3" />
            APPEAL ACTION
          </Button>
        </div>

        <div className="pt-16 border-t border-slate-800/50 max-w-xs mx-auto">
          <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.5em] italic">
            ACCESS PROTOCOL: TERMINATED
          </p>
        </div>
      </div>
    </div>
  );
}
