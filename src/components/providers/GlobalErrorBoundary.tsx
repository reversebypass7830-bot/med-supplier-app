'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCcw, ShieldAlert, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] bg-rose-600/10 blur-[150px] rounded-full animate-pulse" />
          
          <div className="max-w-xl w-full text-center space-y-10 relative z-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="size-32 rounded-[2.5rem] bg-rose-600/10 border-4 border-rose-500/20 flex items-center justify-center mx-auto shadow-2xl shadow-rose-600/20"
            >
              <ShieldAlert className="size-16 text-rose-500" />
            </motion.div>

            <div className="space-y-4">
              <h1 className="text-5xl font-black text-white italic tracking-tighter uppercase">Protocol Violation</h1>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs italic">A critical system failure has occurred within the core logic.</p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-950 border border-slate-800 space-y-4 text-left font-mono">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <Terminal className="size-3" /> Error Dump
              </div>
              <p className="text-rose-400 text-sm italic line-clamp-4 leading-relaxed font-bold">
                {this.state.error?.message || 'Unknown systemic error detected.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
               <Button 
                onClick={() => window.location.reload()}
                className="w-full sm:w-auto px-10 py-8 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black italic uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all hover:scale-105 active:scale-95"
              >
                <RefreshCcw className="size-5 mr-3" />
                REBOOT SYSTEM
              </Button>
              <Button 
                variant="outline"
                className="w-full sm:w-auto px-10 py-8 rounded-2xl border-slate-800 text-slate-400 font-bold italic"
                asChild
              >
                <a href="mailto:support@medpharma.com">
                  REPORT INCIDENT
                </a>
              </Button>
            </div>

            <div className="pt-12 border-t border-slate-800/50 max-w-xs mx-auto">
              <p className="text-slate-700 text-[10px] font-black uppercase tracking-[0.5em] italic">
                MEDPHARMA SECURITY BYPASS: ACTIVE
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.children;
  }
}
