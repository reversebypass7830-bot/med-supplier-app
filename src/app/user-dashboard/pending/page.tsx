'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Clock, ShieldCheck, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PendingPage() {
  const { profile, signOut, loading } = useAuth();
  const router = useRouter();

    useEffect(() => {
      if (!loading && profile?.status === 'approved') {
        router.push('/user-dashboard');
      }
    }, [profile, loading, router]);

  if (loading) return null;

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <GlassCard className="p-10 border-blue-500/20 text-center relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full" />
          
          <div className="inline-flex items-center justify-center size-20 rounded-3xl bg-blue-600/10 mb-8 border border-blue-500/20">
            <Clock className="size-10 text-blue-500 animate-pulse" />
          </div>

          <h1 className="text-3xl font-bold text-white mb-4 tracking-tight">Verification Pending</h1>
          
          <p className="text-slate-400 mb-8 leading-relaxed">
            Your registration details have been received and are currently being reviewed by our administration team.
          </p>

          <div className="space-y-4 text-left">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
              <ShieldCheck className="size-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-slate-200">Quality Assurance</p>
                <p className="text-xs text-slate-500">We verify all medical licenses for safety.</p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col gap-3">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-2">Need to switch accounts?</p>
            <Button 
              onClick={() => signOut()} 
              variant="outline" 
              className="w-full border-slate-800 hover:bg-slate-900 text-slate-400 py-6"
            >
              <LogOut className="mr-2 size-4" />
              Sign Out
            </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
