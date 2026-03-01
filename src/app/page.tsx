'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  TrendingUp, 
  BarChart3, 
  ChevronRight, 
  Smartphone, 
  Monitor, 
  Zap,
  Globe,
  Plus,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-600/30 overflow-x-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <header className="relative pt-24 pb-16 px-4 md:px-8 text-center flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 backdrop-blur-md mb-8 group hover:bg-blue-500/10 transition-colors"
        >
          <div className="size-1.5 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-bold text-blue-400 tracking-widest uppercase">B2B Healthcare Infrastructure</span>
          <ChevronRight className="size-3 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl font-bold text-white tracking-tight mb-6 leading-tight"
        >
          Next Gen <br />
          <span className="text-blue-500">Medical Supply</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base md:text-lg text-slate-400 max-w-2xl mb-10 font-medium leading-relaxed"
        >
          Simplified B2B infrastructure for medical suppliers and pharmacies. 
          Real-time tracking, secure approvals, and optimized logistics.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
        >
          <Link href="/signup" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold py-6 px-8 rounded-xl shadow-lg shadow-blue-600/20 text-lg group transition-all">
              Get Started
              <ArrowRight className="size-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Link href="/login" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-800 bg-slate-900/40 hover:bg-slate-800 text-white font-bold py-6 px-8 rounded-xl text-lg transition-all">
              Login
            </Button>
          </Link>
        </motion.div>
      </header>

      {/* Features Grid */}
      <section className="relative py-20 px-4 md:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-12">
           <h2 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Core Features</h2>
           <p className="text-3xl font-bold text-white">Built for Efficiency</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
           <FeatureCard 
              icon={<ShieldCheck className="size-6" />}
              title="Verification"
              desc="Secure KYC verification for medical stores. Quick license and GST validation."
              color="blue"
           />
           <FeatureCard 
              icon={<BarChart3 className="size-6" />}
              title="Analytics"
              desc="Real-time demand forecasting and inventory tracking to eliminate waste."
              color="indigo"
           />
           <FeatureCard 
              icon={<Truck className="size-6" />}
              title="Logistics"
              desc="Real-time delivery tracking with automated invoice management."
              color="purple"
           />
           <FeatureCard 
              icon={<Zap className="size-6" />}
              title="Instant Alerts"
              desc="Stay updated with instant cross-device notifications for all orders."
              color="emerald"
           />
           <FeatureCard 
              icon={<Globe className="size-6" />}
              title="Scalable"
              desc="High-availability infrastructure powered by Firebase for 99.9% uptime."
              color="rose"
           />
           <FeatureCard 
              icon={<Plus className="size-6" />}
              title="Modern UI"
              desc="Clean, responsive interface optimized for any device and screen size."
              color="amber"
           />
        </div>
      </section>

      {/* Device Optimized Section */}
      <section className="relative py-20 bg-slate-950 border-y border-slate-900/50 overflow-hidden">
         <div className="max-w-6xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
               <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight">
                 Responsive Across <br />
                 <span className="text-blue-500">Every Device</span>
               </h2>
               <p className="text-base text-slate-400 leading-relaxed">
                 Access your dashboard from anywhere. Optimized for mobile, tablet, and desktop viewing.
               </p>
               <div className="grid grid-cols-2 gap-4">
                  <DeviceItem icon={<Smartphone size={18} />} label="Mobile" />
                  <DeviceItem icon={<Monitor size={18} />} label="Desktop" />
                  <DeviceItem icon={<Monitor size={18} />} label="Laptop" />
                  <DeviceItem icon={<Smartphone size={18} />} label="Tablet" />
               </div>
            </div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-video rounded-2xl overflow-hidden border border-slate-800 shadow-2xl group"
            >
               <img src="https://images.unsplash.com/photo-1576091160550-2173bdb999ef?auto=format&fit=crop&q=80&w=2070" alt="Dashboard" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
               <div className="absolute inset-0 bg-slate-950/30 group-hover:bg-slate-950/10 transition-colors" />
            </motion.div>
         </div>
      </section>

      {/* Footer */}
      <footer className="relative py-16 px-4 text-center border-t border-slate-900/50">
         <div className="flex items-center justify-center gap-2 mb-6">
            <div className="size-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
               <span className="font-bold text-white text-lg leading-none">M</span>
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">MedPharma</h1>
         </div>
         <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 mb-8">
            <Link href="/terms" className="text-xs font-bold text-slate-500 hover:text-blue-400 transition-colors uppercase tracking-widest">Terms</Link>
            <Link href="/privacy" className="text-xs font-bold text-slate-500 hover:text-blue-400 transition-colors uppercase tracking-widest">Privacy</Link>
            <Link href="/contact" className="text-xs font-bold text-slate-500 hover:text-blue-400 transition-colors uppercase tracking-widest">Support</Link>
         </div>
         <p className="text-slate-600 font-bold uppercase tracking-widest text-[9px]">
           B2B Supply Network © 2026 • Stable
         </p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc, color }: any) {
  const colors: any = {
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    indigo: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
    purple: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -3 }}
    >
      <GlassCard className="p-8 border-slate-800/40 hover:border-blue-500/20 transition-all h-full flex flex-col items-center text-center group">
         <div className={`size-12 rounded-xl flex items-center justify-center mb-6 border transition-transform group-hover:scale-105 ${colors[color]}`}>
            {icon}
         </div>
         <h3 className="text-lg font-bold text-white mb-2 tracking-tight">{title}</h3>
         <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
      </GlassCard>
    </motion.div>
  );
}

function DeviceItem({ icon, label }: any) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-slate-300">
       <div className="text-blue-500">{icon}</div>
       <span className="font-bold text-[10px] tracking-widest uppercase">{label}</span>
    </div>
  );
}
