'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo } from 'firebase/database';
import { useAuth } from '@/lib/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { 
  ShoppingBag, 
  Search, 
  Calendar, 
  IndianRupee, 
  Truck, 
  FileText, 
  Clock, 
  XCircle, 
  CheckCircle2,
  ChevronRight,
  Package,
  ArrowRight,
  Filter,
  CalendarDays
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Order {
  id: string;
  status: string;
  timestamp: number;
  totalAmount: number;
  deliveryDate?: string;
  products: {
    name: string;
    quantity: number;
    price: number;
    image?: string;
  }[];
  timelineStatus?: any[];
}

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'Today' | 'Yesterday' | 'This Week' | 'This Month'>('This Week');
  const [searchQuery, setSearchQuery] = useState('');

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
      } else {
        setOrders([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterday = today - 86400000;
    const thisWeek = today - 86400000 * 7;
    const thisMonth = today - 86400000 * 30;

    return orders.filter(order => {
      const matchSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         order.products.some(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
      
      if (!matchSearch) return false;

      if (activeTab === 'Today') return order.timestamp >= today;
      if (activeTab === 'Yesterday') return order.timestamp >= yesterday && order.timestamp < today;
      if (activeTab === 'This Week') return order.timestamp >= thisWeek;
      if (activeTab === 'This Month') return order.timestamp >= thisMonth;
      return true;
    });
  }, [orders, activeTab, searchQuery]);

  return (
    <div className="space-y-8 pb-20 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">My Orders</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Real-time Supply Chain Tracking</p>
        </div>

        <div className="flex items-center gap-4">
            <div className="relative w-full md:w-80 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-600 group-hover:text-blue-500 transition-colors" />
                <Input
                    placeholder="Find in your manifests..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 py-7 bg-slate-900/50 border-slate-800 rounded-2xl font-bold italic text-lg shadow-inner focus:border-blue-500"
                />
            </div>
            <Link href="/user-dashboard/products">
                <Button className="size-14 rounded-2xl bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/20 p-0 shrink-0">
                    <ShoppingBag size={24} />
                </Button>
            </Link>
        </div>
      </div>

      {/* Flipkart Style Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-900/40 border border-slate-800 rounded-2xl overflow-x-auto no-scrollbar">
          {['Today', 'Yesterday', 'This Week', 'This Month'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={cn(
                    "flex-1 min-w-[100px] py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest italic transition-all whitespace-nowrap",
                    activeTab === tab 
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                        : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/50"
                )}
              >
                {tab}
              </button>
          ))}
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {filteredOrders.map((order) => (
            <motion.div
              key={order.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Link href={`/user-dashboard/orders/${order.id}`}>
                <GlassCard className="p-0 border-slate-800/50 hover:border-blue-500/30 transition-all overflow-hidden group">
                  <div className="p-6 flex flex-col md:flex-row gap-6">
                    {/* Flipkart style thumbnail - taking first product image */}
                    <div className="size-24 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-500">
                        {order.products[0]?.image ? (
                            <img src={order.products[0].image} alt={order.products[0].name} className="w-full h-full object-cover" />
                        ) : (
                            <Package className="size-10 text-slate-800" />
                        )}
                    </div>

                    <div className="flex-grow space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-3">
                                    <h3 className="text-xl font-black text-white italic uppercase tracking-tighter truncate max-w-[300px]">
                                        {order.products[0]?.name}
                                        {order.products.length > 1 && <span className="text-blue-500 ml-2">+{order.products.length - 1} more</span>}
                                    </h3>
                                    <StatusBadge status={order.status} />
                                </div>
                                <div className="flex items-center gap-4 mt-1.5">
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest italic">Order #{order.id.slice(-6).toUpperCase()}</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest italic flex items-center gap-1">
                                        <Calendar className="size-3" /> {new Date(order.timestamp).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            <div className="text-right">
                                <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest italic leading-none">Total Payable</p>
                                <p className="text-2xl font-black text-white italic mt-1">
                                    <span className="text-blue-500 mr-1 text-sm font-bold not-italic">₹</span>
                                    {order.totalAmount.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-900/50">
                            <div className="flex items-center gap-6">
                                <div className="flex flex-col">
                                    <p className="text-[8px] text-slate-600 font-black uppercase tracking-widest italic">Units</p>
                                    <p className="text-xs text-slate-300 font-bold italic">{order.products.reduce((acc, p) => acc + p.quantity, 0)} Units</p>
                                </div>
                                <div className="flex flex-col border-l border-slate-800 pl-6">
                                    <p className="text-[8px] text-slate-600 font-black uppercase tracking-widest italic">Est. Delivery</p>
                                    <p className="text-xs text-blue-400 font-bold italic flex items-center gap-1.5">
                                        <Truck size={12} /> {order.deliveryDate || 'Awaiting Schedule'}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="text-blue-500 hover:text-white uppercase text-[10px] font-black tracking-widest italic group/btn flex items-center">
                                View Details <ArrowRight size={14} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </div>
                  </div>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>

        {!loading && filteredOrders.length === 0 && (
          <div className="py-32 text-center space-y-6">
             <div className="size-20 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-700">
                <FileText size={40} />
             </div>
             <div className="space-y-2">
                <p className="text-xl font-black text-white italic uppercase tracking-tighter">No manifests detected</p>
                <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest italic">Try adjusting your filters or place a new order</p>
             </div>
             <Link href="/user-dashboard/products">
                <Button className="bg-blue-600 hover:bg-blue-500 text-white font-black italic rounded-2xl px-10 py-6 uppercase tracking-widest shadow-xl shadow-blue-600/10">
                    Propagate New Order
                </Button>
             </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    delivered: "bg-green-500/10 text-green-500 border-green-500/20",
    shipped: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    outForDelivery: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    approved: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    paymentSubmitted: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    rejected: "bg-red-500/10 text-red-500 border-red-500/20",
    pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
  };

  const label: any = {
    delivered: "Delivered",
    shipped: "Shipped",
    outForDelivery: "Out for Delivery",
    approved: "Approved",
    paymentSubmitted: "Audit Pending",
    rejected: "Rejected",
    pending: "Pending"
  };

  return (
    <Badge className={cn("px-3 py-1 font-black italic rounded-lg text-[9px] uppercase tracking-widest", styles[status] || styles.pending)}>
      {label[status] || label.pending}
    </Badge>
  );
}
