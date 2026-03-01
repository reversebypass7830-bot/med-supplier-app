'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo, limitToLast } from 'firebase/database';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  Truck, 
  ArrowUpRight, 
  TrendingUp, 
  Calendar,
  History,
  IndianRupee,
  FileText
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function UserDashboard() {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    delivered: 0,
    totalSpent: 0
  });

  useEffect(() => {
    if (!user) return;

    const ordersRef = query(
      ref(db, 'orders'),
      orderByChild('userId'),
      equalTo(user.uid)
    );

    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, values]: [string, any]) => ({
          id,
          ...values,
        })).sort((a, b) => b.timestamp - a.timestamp);

        setOrders(list);

        const newStats = list.reduce((acc, order) => {
          acc.total++;
          if (order.status === 'pending') acc.pending++;
          if (order.status === 'approved') acc.approved++;
          if (order.status === 'delivered') {
            acc.delivered++;
            acc.totalSpent += order.totalAmount;
          }
          return acc;
        }, { total: 0, pending: 0, approved: 0, delivered: 0, totalSpent: 0 });

        setStats(newStats);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Hello, {profile?.name || profile?.ownerName || 'Partner'}!
              </h1>
              <p className="text-slate-400 mt-1 flex items-center gap-1.5 text-xs">
              <Building2 className="size-3.5" />
              {profile?.medicalStoreName} • Dashboard
            </p>
          </div>
          <Link href="/user-dashboard/orders/new">
            <Button className="bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/10 px-5 py-2.5 rounded-xl text-sm font-bold">
              <ShoppingBag className="size-4 mr-2" />
              New Order
            </Button>
          </Link>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard 
          icon={<ShoppingBag className="text-blue-500" size={18} />} 
          label="Total Orders" 
          value={stats.total} 
          sub="All time"
          variants={item}
        />
        <StatCard 
          icon={<Clock className="text-yellow-500" size={18} />} 
          label="Pending" 
          value={stats.pending} 
          sub="Reviewing"
          variants={item}
        />
        <StatCard 
          icon={<CheckCircle2 className="text-green-500" size={18} />} 
          label="Approved" 
          value={stats.approved} 
          sub="Processing"
          variants={item}
        />
        <StatCard 
          icon={<Truck className="text-indigo-500" size={18} />} 
          label="Delivered" 
          value={stats.delivered} 
          sub="Completed"
          variants={item}
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 p-6 border-slate-800/40">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <History className="text-blue-500" size={20} />
              Recent Orders
            </h2>
            <Link href="/user-dashboard/orders" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
              View all <ArrowUpRight className="size-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {orders.length > 0 ? (
              orders.slice(0, 5).map((order) => (
                <div 
                  key={order.id}
                  className="group flex items-center justify-between p-4 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-blue-500/20 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className={`size-10 rounded-lg flex items-center justify-center border transition-colors ${getStatusStyles(order.status)}`}>
                      <ShoppingBag className="size-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-xs">#{order.id.slice(-6).toUpperCase()}</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">{new Date(order.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div className="hidden sm:block">
                      <p className="text-xs font-bold text-white flex items-center gap-1">
                        <IndianRupee className="size-3" />
                        {order.totalAmount.toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10">
                <ShoppingBag className="size-10 text-slate-800 mx-auto mb-3" />
                <p className="text-xs text-slate-500">No orders placed yet</p>
              </div>
            )}
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-6 border-slate-800/40 bg-gradient-to-br from-blue-600/5 to-indigo-600/5">
            <h2 className="text-base font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="text-blue-500" size={18} />
              Total Purchase
            </h2>
            <div className="space-y-1 mb-6">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Lifetime Spend</p>
              <div className="text-3xl font-bold text-white flex items-baseline gap-1">
                <IndianRupee className="size-5 text-blue-500" />
                {stats.totalSpent.toLocaleString()}
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: '65%' }}
                 className="h-full bg-blue-500" 
               />
            </div>
            <p className="text-[10px] text-slate-500 mt-3 text-center">Top <span className="text-blue-400 font-bold">15%</span> of partners this month</p>
          </GlassCard>

          <GlassCard className="p-5 border-slate-800/40">
             <h3 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
               <Calendar className="size-3.5 text-indigo-500" />
               Next Delivery
             </h3>
             <div className="space-y-2.5">
               {orders.filter(o => o.status === 'approved' && o.deliveryDate).slice(0, 2).map(o => (
                 <div key={o.id} className="p-3 rounded-lg bg-slate-900/30 border border-slate-800 flex items-center justify-between">
                   <div className="text-[10px]">
                     <p className="text-slate-500">Order #{o.id.slice(-4).toUpperCase()}</p>
                     <p className="text-white font-bold mt-0.5">{o.deliveryDate}</p>
                   </div>
                   <Truck className="size-3.5 text-blue-500" />
                 </div>
               ))}
               {orders.filter(o => o.status === 'approved' && o.deliveryDate).length === 0 && (
                 <p className="text-[10px] text-slate-500 text-center py-2">No scheduled deliveries</p>
               )}
             </div>
          </GlassCard>
        </div>
      </div>
      
      <Link href="/user-dashboard/orders/new" className="sm:hidden fixed bottom-6 right-6 z-40">
        <Button className="size-14 rounded-full bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 flex items-center justify-center p-0">
          <Plus className="size-6 text-white" />
        </Button>
      </Link>
    </div>
  );
}

function Plus({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function StatCard({ icon, label, value, sub, variants }: any) {
  return (
    <motion.div variants={variants}>
      <GlassCard className="p-4 border-slate-800/40 hover:border-blue-500/20 transition-all group overflow-hidden relative">
        <div className="size-10 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-center mb-3">
          {icon}
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
          <div className="text-xl font-bold text-white tracking-tight">{value}</div>
          <p className="text-[9px] text-slate-600 font-bold">{sub}</p>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'delivered':
      return <Badge className="bg-green-500/10 text-green-500 border-green-500/20 px-2 py-0.5 text-[9px] font-bold">Delivered</Badge>;
    case 'approved':
      return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 px-2 py-0.5 text-[9px] font-bold">Approved</Badge>;
    case 'rejected':
      return <Badge className="bg-red-500/10 text-red-500 border-red-500/20 px-2 py-0.5 text-[9px] font-bold">Rejected</Badge>;
    default:
      return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 px-2 py-0.5 text-[9px] font-bold">Pending</Badge>;
  }
}

function getStatusStyles(status: string) {
  switch (status) {
    case 'delivered': return 'bg-green-600/10 border-green-500/20 text-green-500';
    case 'approved': return 'bg-blue-600/10 border-blue-500/20 text-blue-500';
    case 'rejected': return 'bg-red-600/10 border-red-500/20 text-red-500';
    default: return 'bg-yellow-600/10 border-yellow-500/20 text-yellow-500';
  }
}

function Building2({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  );
}
