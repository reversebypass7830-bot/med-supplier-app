'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Shield, ArrowLeft, History, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function TermsPage() {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const settingsRef = ref(db, 'settings');
    onValue(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        setSettings(snapshot.val());
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden relative pt-20 pb-32">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse delay-1000" />

      <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-12">
        <header className="text-center space-y-4">
          <Link href="/">
             <Button variant="ghost" className="text-slate-400 hover:text-white group mb-4">
               <ArrowLeft className="size-4 mr-2 group-hover:-translate-x-1 transition-transform" />
               Return to Landing
             </Button>
          </Link>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-blue-500/20 bg-blue-500/5 backdrop-blur-md mb-4"
          >
            <Shield className="size-4 text-blue-500" />
            <span className="text-sm font-bold text-blue-400 tracking-[0.2em] uppercase italic">Legal Document</span>
          </motion.div>
          <h1 className="text-5xl font-black text-white tracking-tight italic">Terms & <span className="text-blue-500">Conditions</span></h1>
          <div className="flex items-center justify-center gap-6 pt-4">
             <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 border border-slate-800 px-4 py-2 rounded-xl">
               <History className="size-3 text-blue-500" />
               Build: {settings?.version || '1.0.0'}
             </div>
             <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 border border-slate-800 px-4 py-2 rounded-xl">
               <CheckCircle2 className="size-3 text-green-500" />
               Updated: {settings?.lastUpdated ? new Date(settings.lastUpdated).toLocaleDateString() : 'Mar 2026'}
             </div>
          </div>
        </header>

        <GlassCard className="p-10 md:p-16 border-slate-800/50 bg-slate-950/50 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <FileText size={200} className="text-blue-500" />
           </div>
           
           <div 
             className="prose prose-invert prose-blue max-w-none text-slate-300 leading-relaxed font-medium space-y-8"
             dangerouslySetInnerHTML={{ __html: settings?.termsAndConditions || 'Loading terms and conditions from secure legal repository...' }}
           />
           
           {!settings?.termsAndConditions && (
             <div className="space-y-12 animate-pulse">
                <div className="h-8 bg-slate-900 rounded-full w-1/3" />
                <div className="space-y-4">
                   <div className="h-4 bg-slate-900 rounded-full w-full" />
                   <div className="h-4 bg-slate-900 rounded-full w-full" />
                   <div className="h-4 bg-slate-900 rounded-full w-4/5" />
                </div>
                <div className="h-8 bg-slate-900 rounded-full w-1/4" />
                <div className="space-y-4">
                   <div className="h-4 bg-slate-900 rounded-full w-full" />
                   <div className="h-4 bg-slate-900 rounded-full w-3/4" />
                </div>
             </div>
           )}
        </GlassCard>

        <footer className="text-center pt-8 border-t border-slate-900">
          <p className="text-slate-600 text-xs font-bold uppercase tracking-[0.2em]">MedPharma B2B Legal Infrastructure © 2026</p>
        </footer>
      </div>
    </div>
  );
}
