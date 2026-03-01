'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAuth } from '@/lib/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { GlobalLoading } from '@/components/ui/GlobalLoading';

import { setupNotifications, listenForNotifications } from '@/lib/notifications';

export function Shell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { loading, user, profile } = useAuth();

  useEffect(() => {
    // Set default open on desktop
    if (window.innerWidth >= 1024) {
      setSidebarOpen(true);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setupNotifications(user.uid);
      listenForNotifications();
    }
  }, [user]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  if (loading) {
    return <GlobalLoading />;
  }

  if (!user) return <>{children}</>;

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30 overflow-x-hidden">
        <Header toggleSidebar={toggleSidebar} />
        <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
        
        <main className={cn(
          "pt-16 min-h-screen transition-all duration-300 w-full max-w-[1920px] mx-auto relative",
          sidebarOpen ? "lg:pl-64" : "lg:pl-0"
        )}>
          <AnimatePresence mode="wait">
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 md:p-6 lg:p-10"
            >
              {children}
            </motion.div>
          </AnimatePresence>

          <footer className="mt-auto border-t border-slate-900/50 p-6 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500">
             <div className="flex items-center gap-6">
                <Link href="/terms" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-blue-500 transition-colors">Terms</Link>
                <Link href="/privacy" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-blue-500 transition-colors">Privacy</Link>
                <Link href="/contact" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-blue-500 transition-colors">Contact</Link>
             </div>
             <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">MedPharma v1.0.0-Stable</p>
          </footer>
        </main>
      </div>
    );
}
