'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, get } from 'firebase/database';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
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

  const growthRate = "+18.2%"; // Mock logic for visual

  if (loading) return <div className="flex items-center justify-center min-h-[400px] text-blue-500 animate-pulse font-black italic">INITIALIZING ANALYTICS...</div>;

  return (
    <div className="space-y-12 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase flex items-center gap-4">
            <LayoutDashboard className="size-12 text-blue-500" />
            Control Center
          </h1>
          <p className="text-slate-500 mt-2 font-bold tracking-widest uppercase text-xs italic">Operational Intelligence & Global Supply Metrics</p>
        </div>
        <div className="flex items-center gap-4">
           <div className="bg-slate-900/50 border border-slate-800 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-inner">
              <div className="size-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Node Status: Online</span>
           </div>
           <Button className="bg-blue-600 hover:bg-blue-500 text-white rounded-2xl px-8 py-7 font-black italic shadow-xl shadow-blue-600/20">
              GENERATE REPORT <ArrowUpRight className="size-4 ml-2" />
           </Button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          label="Gross Revenue" 
          value={`₹${data.totalSales.toLocaleString()}`} 
          icon={<IndianRupee className="text-blue-500" />}
          trend={growthRate}
          trendUp={true}
          description="Total delivered revenue"
        />
        <StatCard 
          label="Global Network" 
          value={data.usersCount} 
          icon={<Users className="text-indigo-500" />}
          trend={`+${data.pendingUsersCount} pending`}
          trendUp={data.pendingUsersCount > 0}
          description="Registered medical stores"
          link="/admin/users"
        />
        <StatCard 
          label="Chain Volume" 
          value={data.ordersCount} 
          icon={<ShoppingBag className="text-purple-500" />}
          trend="82.4% avg. fill rate"
          trendUp={true}
          description="Total platform orders"
          link="/admin/orders"
        />
        <StatCard 
          label="Inventory Depth" 
          value={data.productsCount} 
          icon={<Package className="text-emerald-500" />}
          trend={`${data.lowStockCount} critical items`}
          trendUp={false}
          description="Active SKUs in catalog"
          link="/admin/products"
        />
      </div>

      {/* Payment Intelligence Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard 
          label="Pending Verifications" 
          value={data.pendingPaymentsCount} 
          icon={<CreditCard className="text-blue-400" />}
          trend="Review Required"
          trendUp={data.pendingPaymentsCount > 0}
          description="Awaiting manual payment audit"
          link="/admin/orders"
        />
        <StatCard 
          label="Verified Today" 
          value={data.verifiedToday} 
          icon={<CheckCircle2 className="text-green-500" />}
          trend="Clearance Rate"
          trendUp={true}
          description="Payments confirmed this session"
        />
        <StatCard 
          label="Payment Rejections" 
          value={data.rejectedPaymentsCount} 
          icon={<XCircle className="text-red-500" />}
          trend="Risk Mitigation"
          trendUp={false}
          description="Total flagged transactions"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <GlassCard className="lg:col-span-2 p-10 border-slate-800/50 relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[100px] rounded-full -mr-64 -mt-64 pointer-events-none" />
           
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 relative">
              <div className="space-y-1">
                 <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                   <BarChart3 className="text-blue-500" /> Revenue Performance Matrix
                 </h2>
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest italic">12-Month Scaled Projection</p>
              </div>
              <div className="flex bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800 shadow-inner">
                 <button className="px-5 py-2 rounded-xl text-[10px] font-black uppercase italic bg-blue-600 text-white shadow-lg">Monthly</button>
                 <button className="px-5 py-2 rounded-xl text-[10px] font-black uppercase italic text-slate-500 hover:text-slate-300">Weekly</button>
              </div>
           </div>

           <div className="h-80 flex items-end justify-between gap-3 px-2 relative">
              {data.salesHistory.map((val, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${(val / Math.max(...data.salesHistory)) * 100}%` }}
                    transition={{ duration: 1.5, delay: i * 0.05, ease: "circOut" }}
                    className="w-full bg-gradient-to-t from-blue-900/40 via-blue-600/20 to-blue-500 rounded-t-2xl relative group-hover/bar:shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all border-x border-t border-blue-500/20"
                  >
                     <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-[10px] font-black text-white opacity-0 group-hover/bar:opacity-100 transition-all pointer-events-none shadow-2xl scale-75 group-hover/bar:scale-100 italic">
                        ₹{val}K
                     </div>
                  </motion.div>
                  <span className="text-[9px] text-slate-600 font-black uppercase tracking-tighter group-hover/bar:text-blue-400 transition-colors">M0{i + 1}</span>
                </div>
              ))}
           </div>
        </GlassCard>

        <div className="space-y-8">
           <GlassCard className="p-8 border-slate-800/50 bg-gradient-to-br from-blue-600/10 to-transparent border-blue-500/20 shadow-2xl shadow-blue-600/5">
              <h2 className="text-xl font-black text-white mb-8 italic uppercase tracking-tighter flex items-center justify-between">
                <span>Network Leaders</span>
                <Award className="text-yellow-500 size-6" />
              </h2>
              <div className="space-y-6">
                 {data.topBuyers.map((buyer, i) => (
                    <div key={buyer.id} className="flex items-center justify-between group cursor-pointer">
                       <div className="flex items-center gap-4">
                          <div className={cn(
                            "size-10 rounded-xl flex items-center justify-center font-black italic text-lg shadow-lg",
                            i === 0 ? "bg-yellow-500 text-slate-950" : "bg-slate-900 text-slate-500 border border-slate-800"
                          )}>
                             {i + 1}
                          </div>
                          <div>
                             <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors italic leading-none">{buyer.name}</p>
                             <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1.5">{buyer.count} Consignments</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-black text-blue-400 italic leading-none">₹{Math.round(buyer.amount / 1000)}K</p>
                          <p className="text-[9px] font-black text-slate-700 uppercase mt-1.5">Value</p>
                       </div>
                    </div>
                 ))}
                 
                 {data.topBuyers.length === 0 && <p className="text-center text-slate-700 italic text-sm py-10">Waiting for transaction data...</p>}
                 
                 <Link href="/dashboard/leaderboard" className="block pt-4">
                    <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest italic text-blue-500 hover:bg-blue-500/10 rounded-xl">
                       VIEW FULL LEADERBOARD <ChevronRight size={14} className="ml-2" />
                    </Button>
                 </Link>
              </div>
           </GlassCard>

           <GlassCard className="p-8 border-slate-800/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 blur-[50px] rounded-full -mr-16 -mt-16 pointer-events-none" />
              <h2 className="text-lg font-black text-white mb-8 italic uppercase tracking-tighter flex items-center gap-3">
                <Flame className="text-orange-500" /> Hot In-Demand
              </h2>
              <div className="flex items-start gap-5 bg-slate-950/50 p-6 rounded-[2rem] border border-slate-800/50 group hover:border-orange-500/30 transition-all">
                 <div className="size-14 rounded-2xl bg-orange-600/10 border border-orange-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                   <Box className="size-8 text-orange-500" />
                 </div>
                 <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Most Requested SKU</p>
                    <p className="text-lg font-black text-white italic tracking-tight leading-tight">{data.mostDemanded.name}</p>
                    <div className="flex items-center gap-2 mt-2">
                       <Zap className="size-3 text-orange-500" />
                       <span className="text-[10px] font-bold text-orange-500 italic">{data.mostDemanded.count} units ordered this month</span>
                    </div>
                 </div>
              </div>
           </GlassCard>
        </div>
      </div>

      {/* Advanced Lower Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
         <GlassCard className="p-10 border-slate-800/50 lg:col-span-1 flex flex-col items-center text-center justify-center gap-6 group hover:border-red-500/20 transition-all">
            <div className="size-20 rounded-[2rem] bg-red-600/10 border border-red-500/20 flex items-center justify-center relative">
               <AlertTriangle className="size-10 text-red-500 group-hover:rotate-12 transition-transform" />
               <div className="absolute -top-1 -right-1 size-6 bg-red-600 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-lg border-2 border-slate-950">
                  {data.lowStockCount + data.expiringCount}
               </div>
            </div>
            <div className="space-y-2">
               <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter leading-none">Risk Warning</h3>
               <p className="text-xs font-bold text-slate-500 leading-relaxed italic">Inventory health shows {data.lowStockCount} items below threshold and {data.expiringCount} units near lifecycle end.</p>
            </div>
            <Link href="/admin/products" className="w-full">
               <Button className="w-full bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 rounded-2xl font-black italic transition-all py-7">
                  RESOLVE COMPLIANCE <ArrowRight size={16} className="ml-2" />
               </Button>
            </Link>
         </GlassCard>

         <GlassCard className="lg:col-span-3 p-10 border-slate-800/50">
            <div className="flex items-center justify-between mb-10">
               <div className="space-y-1">
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                    <Clock className="text-blue-500" /> Real-time Consignment Feed
                  </h3>
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic">Live data-stream of incoming requests</p>
               </div>
               <Link href="/admin/orders">
                  <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest italic text-slate-400 hover:text-blue-500">VIEW ALL ORDERS</Button>
               </Link>
            </div>

            <div className="space-y-4">
               {data.recentOrders.map((order) => (
                 <div key={order.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-3xl bg-slate-950/50 border border-slate-800/50 hover:border-slate-700 transition-all group">
                    <div className="flex items-center gap-5">
                       <div className="size-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 group-hover:text-blue-400 transition-colors">
                          <Package className="size-6" />
                       </div>
                       <div>
                          <p className="text-base font-black text-white italic leading-none">{order.storeName}</p>
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                             <Calendar size={10} /> {new Date(order.createdAt).toLocaleString()} | ID: #{order.id.slice(-6).toUpperCase()}
                          </p>
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-10 mt-4 md:mt-0">
                       <div className="text-right hidden md:block">
                          <p className="text-sm font-black text-blue-400 italic leading-none">₹{order.totalAmount?.toLocaleString()}</p>
                          <p className="text-[9px] font-black text-slate-700 uppercase mt-1">Order Value</p>
                       </div>
                       <Badge className={cn(
                         "rounded-xl px-5 py-2 font-black italic uppercase tracking-widest text-[9px]",
                         order.status === 'pending' ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                         order.status === 'delivered' ? "bg-green-500/10 text-green-500 border-green-500/20" :
                         "bg-blue-500/10 text-blue-500 border-blue-500/20"
                       )}>
                          {order.status}
                       </Badge>
                       <Link href={`/admin/orders`}>
                          <Button size="icon" variant="ghost" className="rounded-xl text-slate-700 hover:text-white hover:bg-slate-800">
                             <Eye size={20} />
                          </Button>
                       </Link>
                    </div>
                 </div>
               ))}
               
               {data.recentOrders.length === 0 && <p className="text-center py-10 text-slate-700 italic font-bold">Waiting for platform traffic...</p>}
            </div>
         </GlassCard>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend, trendUp, description, link }: any) {
  const content = (
    <GlassCard className={`p-8 border-slate-800/50 group hover:border-blue-500/30 transition-all h-full relative overflow-hidden ${link ? 'cursor-pointer active:scale-95' : ''}`}>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex justify-between items-start mb-6">
        <div className="size-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center shadow-inner group-hover:bg-blue-600/10 group-hover:border-blue-500/20 transition-all">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-[10px] font-black px-3 py-1.5 rounded-xl italic uppercase tracking-widest shadow-lg",
          trendUp ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-slate-500/10 text-slate-500 border border-slate-800'
        )}>
          {trendUp ? <TrendingUp className="size-3.5" /> : <ChevronRight className="size-3.5" />}
          {trend}
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic">{label}</p>
        <div className="text-4xl font-black text-white italic tracking-tighter">{value}</div>
        <p className="text-[10px] font-bold text-slate-600 italic pt-2">{description}</p>
      </div>
    </GlassCard>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
    >
      {link ? <Link href={link}>{content}</Link> : content}
    </motion.div>
  );
}
