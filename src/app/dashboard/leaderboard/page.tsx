'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { 
  Trophy, 
  Award, 
  Medal, 
  Users, 
  IndianRupee, 
  Building2,
  Lock,
  ChevronRight
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { fetchLeaderboardData, LeaderboardEntry } from '@/lib/leaderboard';
import { cn } from '@/lib/utils';

export default function LeaderboardPage() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const settingsRef = ref(db, 'settings');
    onValue(settingsRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setSettings(data);
        
        if (data.leaderboardEnabled) {
          const leaderboard = await fetchLeaderboardData(data);
          setEntries(leaderboard);
        }
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><div className="size-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;

  if (settings && !settings.leaderboardEnabled && profile?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <div className="size-16 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800">
           <Lock className="text-slate-500" size={24} />
        </div>
        <h1 className="text-xl font-bold text-white">Leaderboard Restricted</h1>
        <p className="text-slate-500 max-w-sm text-sm">The regional leaderboard is currently disabled by the administrator.</p>
      </div>
    );
  }

  const userEntry = entries.find(e => e.uid === profile?.uid);
  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3, 10);

  return (
    <div className="space-y-6 pb-10 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="size-6 text-yellow-500" />
            Top Performers
          </h1>
          <p className="text-slate-500 text-xs font-medium">Regional rankings based on recent activity</p>
        </div>
        
        {userEntry && (
           <div className="px-4 py-2 bg-blue-600/10 border border-blue-500/20 rounded-xl flex items-center gap-3">
              <div className="size-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                 #{userEntry.rank}
              </div>
              <div>
                 <p className="text-[10px] font-bold text-slate-500 uppercase">Your Rank</p>
                 <p className="text-sm font-semibold text-white">{profile?.medicalStoreName}</p>
              </div>
           </div>
        )}
      </div>

      {/* Top 3 Podium - Smaller & More Compact */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end max-w-2xl mx-auto px-2 pt-2">
         {/* Rank 2 */}
         {topThree[1] && <PodiumItem entry={topThree[1]} rank={2} color="slate-400" icon={<Medal size={12} className="text-slate-400" />} />}
         {/* Rank 1 */}
         {topThree[0] && <PodiumItem entry={topThree[0]} rank={1} color="yellow-500" icon={<Trophy size={16} className="text-yellow-500" />} large />}
         {/* Rank 3 */}
         {topThree[2] && <PodiumItem entry={topThree[2]} rank={3} color="orange-600" icon={<Medal size={12} className="text-orange-600" />} />}
      </div>

      {/* Rankings Table - Simplified */}
      <div className="max-w-2xl mx-auto mt-6 space-y-1">
         <div className="px-4 py-1.5 flex items-center text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-900">
            <span className="w-8">#</span>
            <span className="flex-1">Store</span>
            <span className="w-16 text-right hidden sm:block">Orders</span>
            <span className="w-20 text-right">Volume</span>
         </div>
         
         <div className="space-y-0.5">
            {rest.map((entry) => (
              <LeaderboardRow key={entry.uid} entry={entry} isUser={entry.uid === profile?.uid} />
            ))}
         </div>
         
         {entries.length === 0 && (
           <div className="py-10 text-center text-slate-600 text-sm border border-dashed border-slate-800 rounded-xl">
              No data available.
           </div>
         )}
      </div>

      <p className="text-center text-[10px] text-slate-600 mt-8 max-w-lg mx-auto leading-relaxed">
        * Rankings are updated daily based on purchase volume and delivered orders.
      </p>
    </div>
  );
}

function PodiumItem({ entry, rank, color, icon, large }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-col items-center gap-2",
        rank === 2 ? "order-2 sm:order-1" : rank === 1 ? "order-1 sm:order-2" : "order-3 sm:order-3"
      )}
    >
       <div className="relative">
          <div className={cn(
            "rounded-xl border-2 overflow-hidden shadow-md",
            large ? "size-16 border-yellow-500/50 shadow-yellow-500/5" : "size-12 border-slate-800",
          )}>
             {entry.profilePhoto ? (
               <img src={entry.profilePhoto} className="w-full h-full object-cover" />
             ) : (
               <div className="w-full h-full flex items-center justify-center bg-slate-900">
                  <Building2 className="text-slate-800" size={large ? 20 : 14} />
               </div>
             )}
          </div>
          <div className={cn(
            "absolute -bottom-1 -right-1 size-6 rounded-lg flex items-center justify-center border-2 border-slate-950 shadow-sm",
            rank === 1 ? "bg-yellow-500" : rank === 2 ? "bg-slate-400" : "bg-orange-600"
          )}>
             {icon}
          </div>
       </div>

       <div className="text-center">
          <p className="text-[10px] font-bold text-white line-clamp-1 max-w-[100px]">{entry.medicalStoreName}</p>
       </div>

       <div className={cn(
         "w-full rounded-t-lg flex flex-col items-center justify-center",
         large ? "h-16 bg-yellow-500/5 border-t border-yellow-500/20" : "h-10 bg-slate-900/40 border-t border-slate-800"
       )}>
          <span className={cn(
            "font-black leading-none",
            large ? "text-lg text-yellow-500" : "text-xs text-slate-700"
          )}>
            #{rank}
          </span>
          <span className="text-[9px] font-bold text-slate-500 mt-1">{Math.round(entry.score).toLocaleString()}</span>
       </div>
    </motion.div>
  );
}

function LeaderboardRow({ entry, isUser }: any) {
  return (
    <div 
      className={cn(
        "p-2 rounded-lg border flex items-center transition-all",
        isUser 
          ? "bg-blue-600/5 border-blue-500/20" 
          : "bg-slate-900/10 border-slate-800/20 hover:border-slate-800/40"
      )}
    >
       <div className="w-8 shrink-0">
          <span className={cn(
            "text-xs font-bold",
            isUser ? "text-blue-400" : "text-slate-700"
          )}>
            #{entry.rank}
          </span>
       </div>

       <div className="flex-1 flex items-center gap-2">
          <div className="size-7 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden shrink-0">
             {entry.profilePhoto ? (
               <img src={entry.profilePhoto} className="w-full h-full object-cover" />
             ) : (
               <div className="w-full h-full flex items-center justify-center">
                  <Building2 className="text-slate-900" size={12} />
               </div>
             )}
          </div>
          <div className="space-y-0">
             <p className="text-xs font-bold text-white leading-tight">{entry.medicalStoreName}</p>
          </div>
       </div>

       <div className="w-16 text-right shrink-0 hidden sm:block">
          <p className="text-xs font-bold text-slate-400 leading-tight">{entry.deliveredOrders}</p>
       </div>

       <div className="w-20 text-right shrink-0 ml-2">
          <p className="text-xs font-bold text-blue-500/80 leading-tight">
            ₹{Math.round(entry.totalPurchase / 1000)}K
          </p>
       </div>
    </div>
  );
}
