'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  ShoppingBag, 
  IndianRupee, 
  Package, 
  Search, 
  ArrowLeft,
  AlertCircle,
  ShoppingCart
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/lib/CartContext';
import { cn as utilCn } from '@/lib/utils';

const cn = (...inputs: any[]) => {
  try {
    return utilCn(...inputs);
  } catch (e) {
    return inputs.filter(Boolean).join(' ');
  }
};

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  batchNo: string;
  description?: string;
  image?: string;
}

export default function ProductsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { addToCart, itemCount } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productsRef = ref(db, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, values]: [string, any]) => ({
          id,
          ...values,
        }));
        setProducts(list);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.batchNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24 relative">
      <div className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => router.back()} 
            className="size-14 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-blue-500/50 transition-all flex items-center justify-center shadow-xl"
          >
            <ArrowLeft className="size-6" />
          </button>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Product Catalog</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Premium Medical Supplies Registry</p>
          </div>
        </div>

        <Link href="/user-dashboard/cart" className="relative">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl p-4 h-14 shadow-lg shadow-blue-600/20">
            <ShoppingCart className="size-6 mr-2" />
            Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-slate-950">
                {itemCount}
              </span>
            )}
          </Button>
        </Link>
      </div>

      <GlassCard className="p-6 border-slate-800/50 shadow-2xl">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 size-6 text-slate-500" />
          <Input
            placeholder="Search products by name or batch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-14 py-8 bg-slate-900/50 border-slate-800 text-xl rounded-2xl font-bold italic focus:border-blue-500"
          />
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <GlassCard className="p-6 border-slate-800/50 hover:border-blue-500/30 transition-all flex flex-col group h-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-600/20 group-hover:bg-blue-600 transition-colors" />
                
                <div className="flex justify-between items-start mb-6">
                  <div className="size-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform overflow-hidden">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="size-6" />
                    )}
                  </div>
                  <Badge className={cn(
                    "px-3 py-1 font-black italic rounded-lg text-[10px] uppercase tracking-widest",
                    product.stock > 10 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                  )}>
                    {product.stock} In Stock
                  </Badge>
                </div>
                
                <div className="flex-grow space-y-2">
                  <h3 className="font-black text-white text-xl tracking-tight uppercase italic">{product.name}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] italic">Batch: {product.batchNo}</p>
                  {product.description && <p className="text-xs text-slate-400 italic line-clamp-2">{product.description}</p>}
                </div>

                <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800/50">
                  <div className="text-2xl font-black text-white flex items-center italic">
                    <IndianRupee className="size-5 text-blue-500 mr-1" />
                    {product.price.toLocaleString()}
                  </div>
                  <Button 
                    size="lg"
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product)}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-black italic rounded-xl px-6 shadow-lg shadow-blue-600/20"
                  >
                    <Plus className="size-4 mr-2" /> ADD TO CART
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
        {!loading && filteredProducts.length === 0 && (
          <div className="col-span-full py-32 text-center space-y-4">
             <AlertCircle className="size-16 text-slate-800 mx-auto" />
             <p className="text-slate-600 font-black uppercase italic tracking-widest">No matching supplies found</p>
          </div>
        )}
      </div>

      <Link href="/user-dashboard/cart" className="fixed bottom-8 right-8 z-50 md:hidden">
        <Button className="size-16 rounded-full bg-blue-600 hover:bg-blue-500 shadow-2xl shadow-blue-600/50 flex items-center justify-center p-0 border-4 border-slate-950">
          <ShoppingCart className="size-7 text-white" />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold size-6 flex items-center justify-center rounded-full border-2 border-slate-950">
              {itemCount}
            </span>
          )}
        </Button>
      </Link>
    </div>
  );
}

import Link from 'next/link';
