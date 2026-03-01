'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  ChevronRight, 
  ExternalLink,
  MessageCircle,
  Send,
  Building2,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ContactPage() {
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
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden relative pt-20">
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
            <div className="size-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-sm font-bold text-blue-400 tracking-[0.2em] uppercase italic">Support Center</span>
          </motion.div>
          <h1 className="text-5xl font-black text-white tracking-tight italic">How Can We <span className="text-blue-500">Support You?</span></h1>
          <p className="text-slate-400 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
            Direct access to our specialized B2B medical supply assistance team. 
            Real-time support across global channels.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <ContactCard 
             icon={<MessageCircle className="size-8" />}
             title="WhatsApp Hub"
             desc="Connect instantly with our regional supply managers for order tracking and stock queries."
             value={settings?.whatsappNumber || '+91 98765-43210'}
             link={settings?.whatsappLink || '#'}
             color="emerald"
           />
           <ContactCard 
             icon={<Send className="size-8" />}
             title="Telegram Portal"
             desc="Join our exclusive broadcast for low-stock alerts, weekly price lists, and new inventory arrival."
             value="@MedPharmaSupply"
             link={settings?.telegramLink || '#'}
             color="blue"
           />
           <ContactCard 
             icon={<Mail className="size-8" />}
             title="Direct Enterprise Email"
             desc="For bulk inquiries, GST billing issues, and drug license compliance documentation."
             value={settings?.businessEmail || 'support@medpharma.com'}
             link={`mailto:${settings?.businessEmail || 'support@medpharma.com'}`}
             color="rose"
           />
           <GlassCard className="p-8 border-slate-800/50 bg-gradient-to-br from-slate-900/50 to-slate-950/50 flex flex-col justify-center gap-6">
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                   <Clock className="size-5 text-blue-500" />
                   Operating Hours
                </h3>
                <div className="space-y-3">
                   <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                      <span className="text-slate-400 font-medium">Monday - Friday</span>
                      <span className="text-white font-bold italic">09:00 - 20:00 IST</span>
                   </div>
                   <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
                      <span className="text-slate-400 font-medium">Saturday</span>
                      <span className="text-white font-bold italic">10:00 - 18:00 IST</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-400 font-medium">Sunday</span>
                      <span className="text-orange-500 font-bold italic uppercase tracking-widest text-[10px]">Critical Ops Only</span>
                   </div>
                </div>
              </div>
           </GlassCard>
        </div>

        <GlassCard className="p-10 border-slate-800/50 text-center space-y-8 bg-blue-600/5">
           <Building2 className="size-12 text-blue-500 mx-auto" />
           <div className="space-y-2">
             <h3 className="text-2xl font-black text-white italic">Enterprise Headquarters</h3>
             <p className="text-slate-400 font-medium leading-relaxed">
               7th Floor, Bio-Tech Hub, Sector 44, <br />
               Gurugram, Haryana, India 122003
             </p>
           </div>
           <Button className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-8 py-6 rounded-2xl font-bold italic">
             <ExternalLink className="size-4 mr-2" />
             View on Global Maps
           </Button>
        </GlassCard>

        <footer className="text-center pt-8 border-t border-slate-900 pb-12">
          <p className="text-slate-600 text-xs font-bold uppercase tracking-[0.2em]">MedPharma B2B Support Infrastructure © 2026</p>
        </footer>
      </div>
    </div>
  );
}

function ContactCard({ icon, title, desc, value, link, color }: any) {
  const colors: any = {
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/10',
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-blue-500/10',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-rose-500/10',
  };

  return (
    <GlassCard className="p-10 border-slate-800/50 hover:border-blue-500/30 transition-all group flex flex-col h-full">
       <div className={`size-16 rounded-2xl flex items-center justify-center mb-8 border transition-transform group-hover:scale-110 shadow-xl ${colors[color]}`}>
          {icon}
       </div>
       <h3 className="text-2xl font-black text-white mb-4 italic tracking-tight">{title}</h3>
       <p className="text-slate-400 font-medium leading-relaxed mb-8 flex-1">{desc}</p>
       <div className="space-y-4 pt-6 border-t border-slate-800">
          <p className="text-white font-mono font-bold tracking-tight text-lg">{value}</p>
          <a href={link} target="_blank" rel="noopener noreferrer">
            <Button className="w-full bg-slate-950 hover:bg-blue-600 hover:text-white border border-slate-800 hover:border-blue-500 transition-all py-6 rounded-xl font-bold italic">
              Connect via Channel
              <ChevronRight className="size-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </a>
       </div>
    </GlassCard>
  );
}
