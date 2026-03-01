'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { FileText, ArrowLeft, History, Shield, CheckCircle2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function PrivacyPage() {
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
            <Lock className="size-4 text-blue-500" />
            <span className="text-sm font-bold text-blue-400 tracking-[0.2em] uppercase italic">Privacy Strategy</span>
          </motion.div>
          <h1 className="text-5xl font-black text-white tracking-tight italic">Privacy <span className="text-blue-500">Protocol</span></h1>
          <div className="flex items-center justify-center gap-6 pt-4">
             <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 border border-slate-800 px-4 py-2 rounded-xl">
               <History className="size-3 text-blue-500" />
               Build: {settings?.version || '1.0.0'}
             </div>
             <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 border border-slate-800 px-4 py-2 rounded-xl">
               <Shield className="size-3 text-green-500" />
               Secured Data Node
             </div>
          </div>
        </header>

        <GlassCard className="p-10 md:p-16 border-slate-800/50 bg-slate-950/50 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <Lock size={200} className="text-blue-500" />
           </div>
           
           <div 
             className="prose prose-invert prose-blue max-w-none text-slate-300 leading-relaxed font-medium space-y-8"
             dangerouslySetInnerHTML={{ __html: settings?.privacyPolicy || 'Loading privacy protocol from secure legal repository...' }}
           />

           {!settings?.privacyPolicy && (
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

        <div className="p-8 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
           <div className="size-20 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 shadow-xl">
              <CheckCircle2 className="size-10 text-green-500" />
           </div>
           <div className="space-y-2">
              <h3 className="text-xl font-bold text-white italic">GDPR & Medical Compliance Ready</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Our platform adheres to the highest standards of medical data privacy and pharmaceutical industry compliance. Your documents are encrypted at rest and in transit.
              </p>
           </div>
        </div>

        <footer className="text-center pt-8 border-t border-slate-900">
          <p className="text-slate-600 text-xs font-bold uppercase tracking-[0.2em]">MedPharma B2B Privacy Infrastructure © 2026</p>
        </footer>
      </div>
    </div>
  );
}
