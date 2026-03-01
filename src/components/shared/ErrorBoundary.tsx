'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCcw, Home, MessageSquare, ShieldAlert, Terminal, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Critical System Fault:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden">
          {/* Pulsing Alert Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[800px] bg-rose-600/5 blur-[180px] rounded-full animate-pulse" />
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl w-full relative z-10"
          >
            <GlassCard className="p-12 border-rose-500/20 shadow-[0_0_80px_rgba(244,63,94,0.1)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-600" />
              
              <div className="flex flex-col items-center text-center space-y-8">
                <div className="size-24 rounded-[2rem] bg-rose-600/10 border-4 border-rose-500/20 flex items-center justify-center shadow-2xl">
                  <ShieldAlert className="size-12 text-rose-500" />
                </div>
                
                <div className="space-y-3">
                  <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">System Critical Failure</h1>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] italic">Proprietary Node Exception • Level 1 Protocol</p>
                </div>

                <div className="w-full space-y-4">
                  <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-3 group hover:border-rose-500/30 transition-all">
                    <div className="flex items-center justify-between">
                       <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                         <Terminal className="size-3" /> Error Stack Dump
                       </p>
                       <span className="text-[8px] font-mono text-slate-700">HEX_ADDR: 0x7FF8</span>
                    </div>
                    <p className="text-sm font-mono text-slate-400 break-words leading-relaxed font-bold italic">
                      {this.state.error?.message || 'An unknown exception has compromised the local environment.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <Button 
                    onClick={this.handleRetry}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-black italic uppercase rounded-2xl py-8 shadow-xl shadow-rose-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <RefreshCcw className="size-5 mr-3 group-hover:rotate-180 transition-transform duration-500" />
                    RE-INITIALIZE NODE
                  </Button>
                  <Button 
                    variant="outline" 
                    asChild
                    className="border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white hover:bg-slate-800 rounded-2xl py-8 font-black italic uppercase tracking-widest"
                  >
                    <a href="mailto:support@medpharma.com">
                      <HelpCircle className="size-5 mr-3" />
                      SECURE SUPPORT
                    </a>
                  </Button>
                </div>

                <p className="text-[10px] text-slate-700 font-black uppercase tracking-[0.4em] pt-4">
                  MEDPHARMA FAIL-SAFE v2.4.0
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
