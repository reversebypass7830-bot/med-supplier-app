'use client';

import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useCart } from '@/lib/CartContext';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingBag, 
  IndianRupee, 
  ArrowLeft,
  ChevronRight,
  Package,
  ShoppingCart as CartIcon
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function CartPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, totalAmount, itemCount } = useCart();

  if (itemCount === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-10 pb-24 min-h-[70vh] flex flex-col items-center justify-center">
        <div className="size-24 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-700 mb-6">
          <ShoppingBag size={48} />
        </div>
        <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">Your cart is empty</h1>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-2 italic">Fill it with premium medical supplies</p>
        <Link href="/user-dashboard/products" className="mt-10">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white font-black italic rounded-2xl px-10 py-8 text-lg shadow-xl shadow-blue-600/20 uppercase tracking-widest">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24">
      <div className="flex items-center gap-6">
        <button 
          onClick={() => router.back()} 
          className="size-14 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-blue-500/50 transition-all flex items-center justify-center shadow-xl"
        >
          <ArrowLeft className="size-6" />
        </button>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Shopping Cart</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Consignment Preparation Terminal</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="popLayout">
            {cartItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <GlassCard className="p-6 border-slate-800/50 hover:border-slate-700/50 transition-all group overflow-hidden relative">
                  <div className="flex flex-col sm:flex-row gap-6">
                    {/* Product Image/Thumbnail */}
                    <div className="size-24 sm:size-32 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-700 shrink-0 overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={40} />
                      )}
                    </div>

                    <div className="flex-grow flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-black text-white text-xl tracking-tight uppercase italic group-hover:text-blue-400 transition-colors">{item.name}</h3>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] italic mt-1">Batch: {item.batchNo}</p>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.productId)}
                          className="p-2 rounded-xl text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                        >
                          <Trash2 className="size-5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
                        <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 p-1.5 rounded-2xl shadow-inner">
                          <button 
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="size-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500/50 transition-all active:scale-95"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="text-white font-black text-xl italic w-8 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="size-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500/50 transition-all active:scale-95"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <div className="text-2xl font-black text-white italic">
                          <span className="text-blue-500 mr-1 text-sm font-bold not-italic">₹</span>
                          {(item.price * item.quantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary / Sidebar */}
        <div className="space-y-6 sticky top-24">
          <GlassCard className="p-8 border-slate-800/50 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-1">
              <Badge className="bg-blue-600 text-white font-black italic text-[9px] px-3 py-1 rounded-bl-xl border-none">SECURE ENCRYPTION</Badge>
            </div>
            
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8 flex items-center gap-3">
              <CartIcon className="text-blue-500" />
              Summary
            </h2>

            <div className="space-y-4 mb-10">
              <div className="flex items-center justify-between text-slate-500 font-bold uppercase tracking-widest text-[10px] italic">
                <span>Total Items</span>
                <span className="text-white">{itemCount} Units</span>
              </div>
              <div className="flex items-center justify-between text-slate-500 font-bold uppercase tracking-widest text-[10px] italic">
                <span>Subtotal</span>
                <span className="text-white">₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500 font-bold uppercase tracking-widest text-[10px] italic">
                <span>Shipping</span>
                <span className="text-green-500 font-black italic">GRATIS</span>
              </div>
              <div className="h-px bg-slate-800 my-2" />
              <div className="flex items-center justify-between text-2xl font-black text-white italic">
                <span>TOTAL</span>
                <span className="text-blue-500 drop-shadow-[0_0_15px_rgba(37,99,235,0.4)]">₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <Link href="/user-dashboard/checkout" className="block">
              <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-10 rounded-[2rem] shadow-2xl shadow-blue-600/40 italic uppercase tracking-widest text-xl group relative overflow-hidden">
                <div className="relative z-10 flex items-center justify-center gap-4">
                  PROCEED TO CHECKOUT
                  <ChevronRight className="size-6 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-white/10 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </Button>
            </Link>

            <p className="text-center text-[9px] text-slate-600 font-bold uppercase tracking-[0.2em] italic mt-6">
              Official MedPharma Procurement Terminal
            </p>
          </GlassCard>

          <div className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800 flex items-center gap-4 group">
            <div className="size-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shrink-0 group-hover:scale-110 transition-transform">
              <ShoppingBag className="size-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Inventory Status</p>
              <p className="text-xs text-white font-bold italic">All items are currently in localized stock and ready for immediate dispatch.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
