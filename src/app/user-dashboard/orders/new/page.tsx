'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, push, set, get } from 'firebase/database';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingBag, 
  IndianRupee, 
  Package, 
  Search, 
  CheckCircle2, 
  ArrowLeft,
  CreditCard,
  QrCode,
  Zap,
  Camera,
  AlertCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { triggerNotification } from '@/lib/notifications';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { sanitizeInput, cn as utilCn } from '@/lib/utils';

// Fallback cn to avoid ReferenceError if import fails in runtime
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
}

interface CartItem extends Product {
  quantity: number;
}

export default function NewOrderPage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNote, setOrderNote] = useState('');
  const [upiSettings, setUpiSettings] = useState({ upiId: '', upiQrUrl: '', instantPaymentDefault: true });
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [showPaymentStep, setShowPaymentStep] = useState(false);

  useEffect(() => {
    const settingsRef = ref(db, 'settings');
    get(settingsRef).then(snapshot => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setUpiSettings({
          upiId: data.upiId || '',
          upiQrUrl: data.upiQrUrl || '',
          instantPaymentDefault: data.instantPaymentDefault ?? true
        });
      }
    });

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
    });

    return () => unsubscribe();
  }, []);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        toast.warning('Max stock reached');
        return;
      }
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    toast.success(`${product.name} added to cart`);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const product = products.find(p => p.id === id);
        const newQty = item.quantity + delta;
        if (newQty > 0 && (!product || newQty <= product.stock)) {
          return { ...item, quantity: newQty };
        }
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmitOrder = async () => {
    if (!user || cart.length === 0) return;

    const isInstantPaymentEnabled = profile?.instantPaymentEnabled !== undefined 
      ? profile.instantPaymentEnabled 
      : upiSettings.instantPaymentDefault;

    if (isInstantPaymentEnabled && !showPaymentStep) {
       setShowPaymentStep(true);
       return;
    }

    if (isInstantPaymentEnabled && !paymentProof) {
       toast.error('Payment screenshot is mandatory for instant verification');
       return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading('Establishing secure order transaction...');
    
    try {
      let paymentProofUrl = '';
      if (paymentProof) {
        paymentProofUrl = await uploadToCloudinary(paymentProof);
      }

      const orderData = {
        userId: user.uid,
        userName: profile?.ownerName,
        storeName: profile?.medicalStoreName,
        products: cart.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          batchNo: item.batchNo
        })),
        totalAmount,
        status: isInstantPaymentEnabled ? 'paymentSubmitted' : 'pending',
        timestamp: Date.now(),
        note: sanitizeInput(orderNote),
        paymentMode: isInstantPaymentEnabled ? 'instant' : 'credit',
        paymentProofUrl,
        transactionId: sanitizeInput(transactionId),
        paymentStatus: isInstantPaymentEnabled ? 'pending' : 'none',
        lastUpdated: Date.now()
      };

      const newOrderRef = push(ref(db, 'orders'));
      const orderId = newOrderRef.key;
      await set(newOrderRef, orderData);

      // Notify Admins
      const usersSnap = await get(ref(db, 'users'));
      if (usersSnap.exists()) {
        const allUsers = usersSnap.val();
        for (const uid in allUsers) {
          if (allUsers[uid].role === 'admin') {
            await triggerNotification(
              uid,
              isInstantPaymentEnabled ? 'Action Required: Payment Verification' : 'Protocol: New Order Received',
              `Store ${profile?.medicalStoreName} submitted a transaction of ₹${totalAmount.toLocaleString()}.`,
              { orderId }
            );
          }
        }
      }

        toast.success('Order transmission successful', { id: toastId });
        router.push('/user-dashboard/orders');
    } catch (error: any) {
      toast.error(error.message || 'Failed to place order', { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.batchNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Create New Order</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Supply Chain Interface Engaged</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 space-y-8">
          <GlassCard className="p-6 border-slate-800/50 shadow-2xl">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 size-6 text-slate-500" />
              <Input
                placeholder="Search products by nomenclature or batch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 py-8 bg-slate-900/50 border-slate-800 text-xl rounded-2xl font-bold italic focus:border-blue-500"
              />
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      <div className="size-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                        <Package className="size-6" />
                      </div>
                      <Badge className={cn(
                        "px-3 py-1 font-black italic rounded-lg text-[10px] uppercase tracking-widest",
                        product.stock > 10 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                      )}>
                        {product.stock} Units In Stock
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
                        onClick={() => addToCart(product)}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-black italic rounded-xl px-6 shadow-lg shadow-blue-600/20"
                      >
                        <Plus className="size-4 mr-2" /> ADD TO NODE
                      </Button>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-32 text-center space-y-4">
                 <AlertCircle className="size-16 text-slate-800 mx-auto" />
                 <p className="text-slate-600 font-black uppercase italic tracking-widest">No matching medical supplies found in local registry</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <GlassCard className="p-8 border-slate-800/50 flex flex-col h-fit sticky top-24 shadow-2xl">
            <div className="flex items-center gap-4 mb-10">
              <div className="size-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                <ShoppingBag className="size-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Manifest</h2>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Inventory Selection</p>
              </div>
            </div>

            <div className="space-y-4 mb-10 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
              <AnimatePresence mode="popLayout">
                {cart.map((item) => (
                  <motion.div 
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-950/50 border border-slate-800 group hover:border-slate-700 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-white text-sm italic uppercase tracking-tight line-clamp-1">{item.name}</span>
                      <button onClick={() => removeFromCart(item.id)} className="p-1.5 rounded-lg text-slate-600 hover:text-red-500 hover:bg-red-500/10 transition-all">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => updateQuantity(item.id, -1)}
                          className="size-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500/50 transition-all"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="text-white font-black text-lg italic w-6 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, 1)}
                          className="size-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500/50 transition-all"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <div className="text-lg font-black text-blue-400 italic">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {cart.length === 0 && (
                <div className="text-center py-20 space-y-4">
                   <p className="text-sm text-slate-600 font-bold italic uppercase tracking-widest">Cart is currently offline</p>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-8 border-t border-slate-800/50">
              <div className="flex items-center justify-between text-slate-500 font-bold uppercase tracking-widest text-[10px] italic">
                <span>Subtotal Aggregate</span>
                <span className="text-white">₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-2xl font-black text-white italic">
                <span>TOTAL PAYABLE</span>
                <span className="text-blue-500 drop-shadow-[0_0_15px_rgba(37,99,235,0.4)]">₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <AnimatePresence>
              {showPaymentStep && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-10 space-y-8 pt-8 border-t border-slate-800 overflow-hidden"
                >
                  <div className="p-6 rounded-3xl bg-blue-600/5 border border-blue-500/10 space-y-6">
                    <div className="flex items-center justify-between">
                       <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] italic">UPI PAYGATE ACTIVE</p>
                       <Badge className="bg-blue-600 text-white font-black italic text-[9px]">ENCRYPTED</Badge>
                    </div>
                    
                    <div className="flex flex-col items-center gap-6">
                       {upiSettings.upiQrUrl && (
                         <div className="size-48 bg-white p-3 rounded-3xl shadow-2xl relative group">
                            <img src={upiSettings.upiQrUrl} alt="UPI QR" className="w-full h-full object-contain" />
                            <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
                         </div>
                       )}
                       <div className="text-center space-y-1">
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Global Terminal UPI ID</p>
                          <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                             <p className="text-lg font-black text-white italic tracking-tighter">{upiSettings.upiId}</p>
                             <button onClick={() => { navigator.clipboard.writeText(upiSettings.upiId); toast.success('UPI ID Copied'); }} className="text-blue-500 hover:text-blue-400">
                                <CreditCard className="size-4" />
                             </button>
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                     <div className="space-y-3">
                        <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 italic">Payment Confirmation (Screenshot Required)</Label>
                        <label className="relative block h-48 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/50 hover:bg-slate-900 hover:border-blue-500/50 cursor-pointer transition-all overflow-hidden group shadow-inner">
                           <input 
                             type="file" 
                             className="hidden" 
                             accept="image/*" 
                             required
                             onChange={e => e.target.files?.[0] && setPaymentProof(e.target.files[0])} 
                           />
                           {paymentProof ? (
                             <div className="relative h-full w-full">
                               <img src={URL.createObjectURL(paymentProof)} alt="Payment Proof" className="h-full w-full object-cover opacity-50" />
                               <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40">
                                 <div className="bg-slate-950 border border-blue-500/50 px-4 py-2 rounded-xl flex items-center gap-2">
                                    <CheckCircle2 className="size-4 text-blue-500" />
                                    <span className="text-[10px] font-black text-white uppercase italic">Payload Ready</span>
                                 </div>
                               </div>
                             </div>
                           ) : (
                             <div className="h-full flex flex-col items-center justify-center gap-4">
                               <div className="size-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <Camera className="size-5 text-blue-500" />
                               </div>
                               <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic">Attach Verification Image</span>
                             </div>
                           )}
                        </label>
                     </div>

                     <div className="space-y-2">
                        <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 italic">UTR / Transaction ID (Optional)</Label>
                        <Input 
                           value={transactionId}
                           onChange={e => setTransactionId(e.target.value)}
                           className="bg-slate-900 border-slate-800 py-7 rounded-2xl font-black italic text-lg uppercase tracking-widest text-blue-400"
                           placeholder="TRANS-ID-XXXX"
                        />
                     </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-10 space-y-4">
               <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">Dispatch Protocol Instructions</Label>
               <textarea 
                 value={orderNote}
                 onChange={(e) => setOrderNote(e.target.value)}
                 className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 text-sm text-white focus:border-blue-500 outline-none transition-all min-h-[100px] font-medium italic italic shadow-inner"
                 placeholder="Enter shipping specificities..."
               />
            </div>

            <div className="flex flex-col gap-4 mt-10">
               <Button 
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-10 rounded-[2rem] shadow-2xl shadow-blue-600/40 disabled:opacity-50 italic uppercase tracking-widest text-xl group relative overflow-hidden"
                disabled={cart.length === 0 || isSubmitting}
                onClick={handleSubmitOrder}
              >
                <div className="relative z-10 flex items-center justify-center gap-4">
                   {isSubmitting ? 'PROPAGATING...' : showPaymentStep ? 'FINALIZE TRANSACTION' : 'PROCEED TO CHECKOUT'}
                   {!isSubmitting && <Zap className="size-6 group-hover:scale-110 transition-transform" />}
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-white/10 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </Button>
              {showPaymentStep && (
                <Button 
                  variant="ghost" 
                  onClick={() => setShowPaymentStep(false)}
                  className="text-slate-600 hover:text-white uppercase text-[10px] font-black tracking-widest italic transition-colors"
                >
                  Return to Manifest
                </Button>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
