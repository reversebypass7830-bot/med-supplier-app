'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { ref, onValue, get } from 'firebase/database';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Package, 
  ShoppingBag, 
  AlertTriangle, 
  Timer,
  IndianRupee,
  ArrowUpRight,
  ChevronRight,
  Flame,
  UserCheck,
  ShieldCheck,
  Award,
  Calendar,
  Zap,
  Clock,
  LayoutDashboard,
  Box,
  Eye,
  ArrowRight,
  CreditCard,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState({
    totalSales: 0,
    ordersCount: 0,
    usersCount: 0,
    pendingUsersCount: 0,
    bannedUsersCount: 0,
    productsCount: 0,
    lowStockCount: 0,
    expiringCount: 0,
    mostDemanded: { name: 'N/A', count: 0 },
    topBuyers: [] as any[],
    salesHistory: [20, 45, 28, 80, 56, 95, 70, 40, 65, 85, 120, 95] as number[],
    recentOrders: [] as any[],
    pendingPaymentsCount: 0,
    verifiedToday: 0,
    rejectedPaymentsCount: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time listeners for analytics
    const unsubOrders = onValue(ref(db, 'orders'), (snapshot) => {
      const orders = snapshot.val();
      if (orders) {
        const list = Object.values(orders) as any[];
        const delivered = list.filter(o => o.status === 'delivered');
        const total = delivered.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        
        const pendingPayments = list.filter(o => o.status === 'paymentSubmitted').length;
        const rejectedPayments = list.filter(o => o.status === 'paymentRejected').length;
        
        const today = new Date().setHours(0, 0, 0, 0);
        const verifiedToday = list.filter(o => 
          o.paymentStatus === 'verified' && 
          o.approvedAt && 
          new Date(o.approvedAt).setHours(0, 0, 0, 0) === today
        ).length;

        // Find top buyers
        const userSpending: Record<string, { name: string, amount: number, count: number }> = {};
        delivered.forEach(o => {
          if (!userSpending[o.userId]) {
            userSpending[o.userId] = { name: o.storeName || 'Unknown Store', amount: 0, count: 0 };
          }
          userSpending[o.userId].amount += o.totalAmount;
          userSpending[o.userId].count += 1;
        });
        const sortedBuyers = Object.entries(userSpending)
          .sort((a, b) => b[1].amount - a[1].amount)
          .slice(0, 5)
          .map(([id, val]) => ({ id, ...val }));

        // Find most demanded product
        const productDemand: Record<string, number> = {};
        list.forEach(o => {
          if (o.items) {
             Object.values(o.items).forEach((item: any) => {
                productDemand[item.name] = (productDemand[item.name] || 0) + (item.quantity || 1);
             });
          }
        });
        const topProduct = Object.entries(productDemand).sort((a, b) => b[1] - a[1])[0];

        setData(prev => ({
          ...prev,
          totalSales: total,
          ordersCount: list.length,
          topBuyers: sortedBuyers,
          mostDemanded: topProduct ? { name: topProduct[0], count: topProduct[1] } : prev.mostDemanded,
          recentOrders: list.sort((a, b) => b.timestamp - a.timestamp).slice(0, 5),
          pendingPaymentsCount: pendingPayments,
          verifiedToday: verifiedToday,
          rejectedPaymentsCount: rejectedPayments
        }));
      }
    });

    const unsubProducts = onValue(ref(db, 'products'), (snapshot) => {
      const products = snapshot.val();
      if (products) {
        const list = Object.values(products) as any[];
        const lowStock = list.filter(p => p.stock < 10).length;
        
        const now = new Date();
        const expiring = list.filter(p => {
          const exp = new Date(p.expiryDate);
          const diff = exp.getTime() - now.getTime();
          return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
        }).length;

        setData(prev => ({
          ...prev,
          productsCount: list.length,
          lowStockCount: lowStock,
          expiringCount: expiring
        }));
      }
    });

    const unsubUsers = onValue(ref(db, 'users'), (snapshot) => {
      const users = snapshot.val();
      if (users) {
        const list = Object.values(users) as any[];
        const customers = list.filter(u => u.role !== 'admin');
        const pending = customers.filter(u => u.status === 'pending').length;
        const banned = customers.filter(u => u.status === 'banned').length;
        setData(prev => ({
          ...prev,
          usersCount: customers.length,
          pendingUsersCount: pending,
          bannedUsersCount: banned
        }));
      }
      setLoading(false);
    });

    return () => {
      unsubOrders();
      unsubProducts();
      unsubUsers();
    };
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[400px] text-blue-500 font-bold">Loading dashboard analytics...</div>;

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <LayoutDashboard className="size-8 text-blue-500" />
            Admin Dashboard
          </h1>
          <p className="text-slate-500 mt-1 font-semibold text-xs">Overview of platform operations and metrics</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="hidden sm:flex bg-slate-900/40 border border-slate-800 px-4 py-2 rounded-xl items-center gap-2">
              <div className="size-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Online</span>
           </div>
           <Button className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-6 py-2 text-sm font-bold shadow-lg shadow-blue-600/10">
              Generate Report <ArrowUpRight className="size-4 ml-1.5" />
           </Button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Revenue" 
          value={`₹${data.totalSales.toLocaleString()}`} 
          icon={<IndianRupee className="text-blue-500" size={20} />}
          trend="+18.2%"
          trendUp={true}
          description="Total delivered sales"
        />
        <StatCard 
          label="Total Users" 
          value={data.usersCount} 
          icon={<Users className="text-indigo-500" size={20} />}
          trend={`${data.pendingUsersCount} pending`}
          trendUp={data.pendingUsersCount > 0}
          description="Medical store partners"
          link="/admin-dashboard/users"
        />
        <StatCard 
          label="Total Orders" 
          value={data.ordersCount} 
          icon={<ShoppingBag className="text-purple-500" size={20} />}
          trend="82.4% success"
          trendUp={true}
          description="Consignments processed"
          link="/admin-dashboard/orders"
        />
        <StatCard 
          label="Total Products" 
          value={data.productsCount} 
          icon={<Package className="text-emerald-500" size={20} />}
          trend={`${data.lowStockCount} low stock`}
          trendUp={false}
          description="Active catalog items"
          link="/admin-dashboard/products"
        />
      </div>

      {/* Payment Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard 
          label="Pending Audit" 
          value={data.pendingPaymentsCount} 
          icon={<CreditCard className="text-blue-400" size={18} />}
          trend="Action Needed"
          trendUp={data.pendingPaymentsCount > 0}
          description="Awaiting verification"
          link="/admin-dashboard/orders"
        />
        <StatCard 
          label="Verified Today" 
          value={data.verifiedToday} 
          icon={<CheckCircle2 className="text-green-500" size={18} />}
          trend="Processing"
          trendUp={true}
          description="Confirmed transactions"
        />
        <StatCard 
          label="Flagged" 
          value={data.rejectedPaymentsCount} 
          icon={<XCircle className="text-red-500" size={18} />}
          trend="Risk Control"
          trendUp={false}
          description="Rejected payments"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 p-6 border-slate-800/40 relative overflow-hidden">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                 <h2 className="text-xl font-bold text-white flex items-center gap-2">
                   <BarChart3 className="text-blue-500" size={20} /> Revenue Overview
                 </h2>
                 <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mt-1">Monthly performance trends</p>
              </div>
              <div className="flex bg-slate-950/40 p-1 rounded-xl border border-slate-800">
                 <button className="px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase bg-blue-600 text-white">Monthly</button>
                 <button className="px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase text-slate-500 hover:text-slate-300">Weekly</button>
              </div>
           </div>

           <div className="h-64 flex items-end justify-between gap-2 px-1">
              {data.salesHistory.map((val, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${(val / Math.max(...data.salesHistory)) * 100}%` }}
                    transition={{ duration: 1, delay: i * 0.05 }}
                    className="w-full bg-blue-600/20 hover:bg-blue-500/40 rounded-t-lg border-x border-t border-blue-500/20 transition-all relative"
                  >
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 px-2 py-1 rounded-lg text-[9px] font-bold text-white opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none">
                        ₹{val}K
                     </div>
                  </motion.div>
                  <span className="text-[8px] text-slate-600 font-bold uppercase">M{i + 1}</span>
                </div>
              ))}
           </div>
        </GlassCard>

        <div className="space-y-6">
           <GlassCard className="p-6 border-slate-800/40 bg-gradient-to-br from-blue-600/5 to-transparent">
              <h2 className="text-lg font-bold text-white mb-6 flex items-center justify-between">
                <span>Top Buyers</span>
                <Award className="text-yellow-500" size={20} />
              </h2>
              <div className="space-y-4">
                 {data.topBuyers.map((buyer, i) => (
                    <div key={buyer.id} className="flex items-center justify-between group">
                       <div className="flex items-center gap-3">
                          <div className={cn(
                            "size-8 rounded-lg flex items-center justify-center font-bold text-sm",
                            i === 0 ? "bg-yellow-500 text-slate-950" : "bg-slate-900 text-slate-500 border border-slate-800"
                          )}>
                             {i + 1}
                          </div>
                          <div>
                             <p className="text-sm font-bold text-white leading-none">{buyer.name}</p>
                             <p className="text-[9px] font-semibold text-slate-500 uppercase mt-1">{buyer.count} Orders</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-bold text-blue-400">₹{Math.round(buyer.amount / 1000)}K</p>
                       </div>
                    </div>
                 ))}
                 
                 {data.topBuyers.length === 0 && <p className="text-center text-slate-700 text-xs py-4">No data available</p>}
                 
                 <Link href="/admin-dashboard/leaderboard" className="block pt-2">
                    <Button variant="ghost" className="w-full text-[9px] font-bold uppercase tracking-widest text-blue-500 hover:bg-blue-500/5 rounded-lg">
                       Full Leaderboard <ChevronRight size={12} className="ml-1" />
                    </Button>
                 </Link>
              </div>
           </GlassCard>

           <GlassCard className="p-6 border-slate-800/40">
              <h2 className="text-base font-bold text-white mb-6 flex items-center gap-2">
                <Flame className="text-orange-500" size={18} /> High Demand
              </h2>
              <div className="flex items-start gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/50">
                 <div className="size-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                   <Box className="size-5 text-orange-500" />
                 </div>
                 <div className="space-y-0.5">
                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">Top SKU</p>
                    <p className="text-sm font-bold text-white leading-tight">{data.mostDemanded.name}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                       <Zap className="size-3 text-orange-500" />
                       <span className="text-[9px] font-bold text-orange-500">{data.mostDemanded.count} units this month</span>
                    </div>
                 </div>
              </div>
           </GlassCard>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         <GlassCard className="p-6 border-slate-800/40 lg:col-span-1 flex flex-col items-center text-center justify-center gap-4">
            <div className="size-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center relative">
               <AlertTriangle className="size-7 text-red-500" />
               <div className="absolute -top-1 -right-1 size-5 bg-red-600 rounded-full flex items-center justify-center text-[8px] font-bold text-white border-2 border-slate-950">
                  {data.lowStockCount + data.expiringCount}
               </div>
            </div>
            <div className="space-y-1">
               <h3 className="text-lg font-bold text-white">Inventory Risk</h3>
               <p className="text-[10px] text-slate-500 leading-relaxed">{data.lowStockCount} items low stock, {data.expiringCount} near expiry.</p>
            </div>
            <Link href="/admin-dashboard/products" className="w-full">
               <Button className="w-full bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 rounded-xl font-bold py-5 text-xs">
                  Review Stock <ArrowRight size={14} className="ml-1.5" />
               </Button>
            </Link>
         </GlassCard>

         <GlassCard className="lg:col-span-3 p-6 border-slate-800/40">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-lg font-bold text-white flex items-center gap-2">
                 <Clock className="text-blue-500" size={20} /> Recent Orders
               </h3>
               <Link href="/admin-dashboard/orders">
                  <Button variant="ghost" className="text-[9px] font-bold uppercase tracking-widest text-slate-500 hover:text-blue-500">View All</Button>
               </Link>
            </div>

            <div className="space-y-3">
               {data.recentOrders.map((order) => (
                 <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-950/40 border border-slate-800/50 hover:border-slate-700 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="size-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                          <Package className="size-5" />
                       </div>
                       <div>
                          <p className="text-sm font-bold text-white leading-none">{order.storeName}</p>
                          <p className="text-[9px] font-semibold text-slate-600 uppercase tracking-wider mt-1.5 flex items-center gap-2">
                             {new Date(order.createdAt).toLocaleDateString()} | #{order.id.slice(-6).toUpperCase()}
                          </p>
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-6 mt-3 sm:mt-0">
                       <div className="text-right hidden sm:block">
                          <p className="text-sm font-bold text-blue-400">₹{order.totalAmount?.toLocaleString()}</p>
                       </div>
                       <Badge className={cn(
                         "rounded-lg px-3 py-1 font-bold uppercase text-[8px]",
                         order.status === 'pending' ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                         order.status === 'delivered' ? "bg-green-500/10 text-green-500 border-green-500/20" :
                         "bg-blue-500/10 text-blue-500 border-blue-500/20"
                       )}>
                          {order.status}
                       </Badge>
                       <Link href={`/admin-dashboard/orders`}>
                          <Button size="icon" variant="ghost" className="size-8 rounded-lg text-slate-600 hover:text-white hover:bg-slate-800">
                             <Eye size={16} />
                          </Button>
                       </Link>
                    </div>
                 </div>
               ))}
               
               {data.recentOrders.length === 0 && <p className="text-center py-6 text-slate-700 text-xs italic">No recent activity</p>}
            </div>
         </GlassCard>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend, trendUp, description, link }: any) {
  const content = (
    <GlassCard className={`p-5 border-slate-800/40 group hover:border-blue-500/20 transition-all h-full relative overflow-hidden ${link ? 'cursor-pointer active:scale-95' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="size-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shadow-inner group-hover:bg-blue-600/10 group-hover:border-blue-500/20 transition-all">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-[8px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider",
          trendUp ? 'bg-green-500/10 text-green-500' : 'bg-slate-500/10 text-slate-500'
        )}>
          {trend}
        </div>
      </div>
      <div className="space-y-0.5">
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
        <p className="text-[9px] font-semibold text-slate-600 mt-1.5">{description}</p>
      </div>
    </GlassCard>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      {link ? <Link href={link}>{content}</Link> : content}
    </motion.div>
  );
}
