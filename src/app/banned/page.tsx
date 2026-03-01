'use client';

import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { motion } from 'framer-motion';
import { Ban, LogOut, MessageSquare, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

export default function BannedPage() {
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/10 blur-[120px] rounded-full" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl relative"
      >
        <GlassCard className="p-12 border-red-500/20 text-center space-y-8 bg-gradient-to-b from-red-500/5 to-transparent">
          <div className="size-24 rounded-3xl bg-red-600/20 border border-red-500/30 flex items-center justify-center mx-auto shadow-2xl shadow-red-600/20">
             <Ban className="size-12 text-red-500" />
          </div>
          
          <div className="space-y-4">
            <h1 className="text-4xl font-black text-white tracking-tight">Account Suspended</h1>
            <p className="text-slate-400 font-medium leading-relaxed">
              Your medical store account (<strong>{profile?.medicalStoreName}</strong>) has been restricted by the platform administration due to compliance issues or policy violations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-4">
             <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex items-start gap-4 text-left">
                <ShieldAlert className="text-red-500 shrink-0 mt-1" size={20} />
                <div>
                   <p className="text-sm font-bold text-white">Security Restriction</p>
                   <p className="text-xs text-slate-500 mt-1 italic">
                     You cannot place new orders, view stock, or manage payments while this suspension is active.
                   </p>
                </div>
             </div>
          </div>

          <div className="flex flex-col gap-3 pt-4">
             <Button 
               className="bg-blue-600 hover:bg-blue-500 text-white py-7 rounded-2xl font-black italic shadow-xl shadow-blue-600/20"
               onClick={() => window.location.href = 'mailto:support@medpharma.com'}
             >
               <MessageSquare className="size-5 mr-3" />
               Contact Support for Appeal
             </Button>
             
             <Button 
               variant="ghost" 
               className="text-slate-500 hover:text-white py-7 rounded-2xl font-bold"
               onClick={signOut}
             >
               <LogOut className="size-5 mr-3" />
               Sign Out from this Session
             </Button>
          </div>
          
          <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.3em]">
            MedPharma Compliance & Security
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
