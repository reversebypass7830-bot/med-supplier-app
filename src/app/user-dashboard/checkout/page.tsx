'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, push, set, get, remove } from 'firebase/database';
import { useAuth } from '@/lib/AuthContext';
import { useCart } from '@/lib/CartContext';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Trash2, 
  ShoppingBag, 
  IndianRupee, 
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Truck,
  Zap,
  Camera,
  Home,
  Briefcase,
  Globe,
  Edit2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { triggerNotification } from '@/lib/notifications';
import { sanitizeInput, cn as utilCn } from '@/lib/utils';

const cn = (...inputs: any[]) => {
  try {
    return utilCn(...inputs);
  } catch (e) {
    return inputs.filter(Boolean).join(' ');
  }
};

interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  type: 'home' | 'work' | 'other';
  isDefault: boolean;
}

export default function CheckoutPage() {
  const { user, profile } = useAuth();
  const { cartItems, totalAmount, itemCount, clearCart } = useCart();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({ type: 'work' });
  
  const [paymentMode, setPaymentMode] = useState<'instant' | 'credit'>('instant');
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [upiSettings, setUpiSettings] = useState({ upiId: '', upiQrUrl: '' });

  useEffect(() => {
    if (!user) return;

    // Fetch addresses
    const addrRef = ref(db, `users/${user.uid}/addresses`);
    const unsubscribe = onValue(addrRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, values]: [string, any]) => ({
          id,
          ...values,
        }));
        setAddresses(list);
        const defaultAddr = list.find(a => a.isDefault) || list[0];
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      } else if (profile?.address) {
          // If no addresses in subcollection but exists in profile, migrate it
          const newAddr = {
              name: profile.name || profile.ownerName,
              phone: profile.phone || '',
              street: profile.address,
              city: profile.city || '',
              state: profile.state || '',
              zip: profile.zip || '',
              type: 'work',
              isDefault: true
          };
          const newRef = push(ref(db, `users/${user.uid}/addresses`));
          set(newRef, newAddr);
      }
    });

    // Fetch UPI settings
    get(ref(db, 'settings')).then(snap => {
      if (snap.exists()) {
        const data = snap.val();
        setUpiSettings({ upiId: data.upiId || '', upiQrUrl: data.upiQrUrl || '' });
      }
    });

    return () => unsubscribe();
  }, [user, profile]);

  const handleAddAddress = async () => {
    if (!user) return;
    if (!newAddress.street || !newAddress.city || !newAddress.zip) {
        toast.error('Please fill all mandatory address fields');
        return;
    }

    const addrData = {
        ...newAddress,
        isDefault: addresses.length === 0,
        createdAt: Date.now()
    };

    const newRef = push(ref(db, `users/${user.uid}/addresses`));
    await set(newRef, addrData);
    setShowAddressModal(false);
    setNewAddress({ type: 'work' });
    toast.success('Address saved successfully');
  };

  const deleteAddress = async (id: string) => {
      if (addresses.length <= 1) {
          toast.error('You must have at least one delivery address');
          return;
      }
      await remove(ref(db, `users/${user.uid}/addresses/${id}`));
      toast.info('Address removed');
  };

  const handlePlaceOrder = async () => {
    if (!user || cartItems.length === 0) return;
    if (!selectedAddressId) {
        toast.error('Please select a delivery address');
        return;
    }

    if (paymentMode === 'instant' && !paymentProof) {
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

      const selectedAddress = addresses.find(a => a.id === selectedAddressId);

      const orderData = {
        userId: user.uid,
        userName: profile?.ownerName,
        storeName: profile?.medicalStoreName,
        products: cartItems.map(item => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          batchNo: item.batchNo
        })),
        totalAmount,
        status: paymentMode === 'instant' ? 'paymentSubmitted' : 'pending',
        timestamp: Date.now(),
        createdAt: Date.now(),
        note: sanitizeInput(orderNote),
        paymentMode: paymentMode,
        paymentProofUrl,
        transactionId: sanitizeInput(transactionId),
        paymentStatus: paymentMode === 'instant' ? 'pending' : 'none',
        deliveryAddress: selectedAddress,
        timelineStatus: [
            { status: 'Order Placed', timestamp: Date.now(), active: true },
            { status: 'Payment Verified', timestamp: null, active: paymentMode === 'credit' },
            { status: 'Approved', timestamp: null, active: false },
            { status: 'Shipped', timestamp: null, active: false },
            { status: 'Out for Delivery', timestamp: null, active: false },
            { status: 'Delivered', timestamp: null, active: false }
        ],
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
              paymentMode === 'instant' ? 'Action Required: Payment Verification' : 'Protocol: New Order Received',
              `Store ${profile?.medicalStoreName} submitted a transaction of ₹${totalAmount.toLocaleString()}.`,
              { orderId }
            );
          }
        }
      }

      await clearCart();
      toast.success('Order transmission successful', { id: toastId });
      router.push('/user-dashboard/orders');
    } catch (error: any) {
      toast.error(error.message || 'Failed to place order', { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0 && !isSubmitting) {
      router.push('/user-dashboard/cart');
      return null;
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
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Checkout</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Protocol Finalization Gate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 space-y-8">
          {/* Address Section */}
          <GlassCard className="p-8 border-slate-800/50 relative overflow-hidden">
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="size-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                        <MapPin className="size-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Delivery Address</h2>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic mt-0.5">Primary Logistics Destination</p>
                    </div>
                </div>
                <Button 
                    onClick={() => setShowAddressModal(true)}
                    variant="ghost" 
                    className="text-blue-500 hover:text-blue-400 font-black text-xs uppercase tracking-widest italic"
                >
                    <Plus className="size-4 mr-2" /> Add New Address
                </Button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                    <div 
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={cn(
                            "p-5 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden",
                            selectedAddressId === addr.id 
                                ? "bg-blue-600/10 border-blue-500/50 shadow-[0_0_20px_rgba(37,99,235,0.1)]" 
                                : "bg-slate-950/40 border-slate-800 hover:border-slate-700"
                        )}
                    >
                        {selectedAddressId === addr.id && (
                            <div className="absolute top-3 right-3 text-blue-500">
                                <CheckCircle2 className="size-5" />
                            </div>
                        )}
                        <div className="flex items-center gap-3 mb-3">
                            {addr.type === 'home' ? <Home size={14} className="text-slate-500" /> : 
                             addr.type === 'work' ? <Briefcase size={14} className="text-slate-500" /> : 
                             <Globe size={14} className="text-slate-500" />}
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">{addr.type}</span>
                            {addr.isDefault && <Badge className="bg-slate-800 text-slate-400 border-slate-700 text-[8px] font-black italic">DEFAULT</Badge>}
                        </div>
                        <p className="font-black text-white italic uppercase tracking-tight">{addr.name}</p>
                        <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed italic">{addr.street}, {addr.city}</p>
                        <p className="text-xs text-slate-400 font-medium italic">{addr.state} - {addr.zip}</p>
                        <p className="text-xs text-blue-400 font-black mt-3 italic">{addr.phone}</p>
                        
                        <div className="mt-4 pt-4 border-t border-slate-800/50 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="text-[9px] font-black text-slate-600 hover:text-white uppercase tracking-widest italic flex items-center gap-1.5">
                                <Edit2 size={12} /> Edit
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); deleteAddress(addr.id); }}
                                className="text-[9px] font-black text-slate-600 hover:text-rose-500 uppercase tracking-widest italic flex items-center gap-1.5"
                            >
                                <Trash2 size={12} /> Delete
                            </button>
                        </div>
                    </div>
                ))}
                {addresses.length === 0 && (
                    <div className="col-span-full py-10 text-center border-2 border-dashed border-slate-800 rounded-3xl">
                        <MapPin className="size-10 text-slate-800 mx-auto mb-4" />
                        <p className="text-slate-600 font-black uppercase italic tracking-widest text-xs">No addresses detected in memory</p>
                    </div>
                )}
             </div>
          </GlassCard>

          {/* Payment Section */}
          <GlassCard className="p-8 border-slate-800/50">
             <div className="flex items-center gap-4 mb-8">
                <div className="size-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                    <CreditCard className="size-6" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Payment Mode</h2>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic mt-0.5">Secure Transaction Protocol</p>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <div 
                    onClick={() => setPaymentMode('instant')}
                    className={cn(
                        "p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group",
                        paymentMode === 'instant' 
                            ? "bg-blue-600/10 border-blue-500/50 shadow-[0_0_20px_rgba(37,99,235,0.1)]" 
                            : "bg-slate-950/40 border-slate-800 hover:border-slate-700"
                    )}
                >
                    <div className="flex items-center gap-4 mb-3">
                        <div className={cn(
                            "size-10 rounded-xl flex items-center justify-center transition-colors",
                            paymentMode === 'instant' ? "bg-blue-500/20 text-blue-500" : "bg-slate-900 text-slate-500"
                        )}>
                            <Zap size={20} />
                        </div>
                        <div>
                            <p className="font-black text-white italic uppercase tracking-tight">Instant UPI</p>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Fastest Processing</p>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 italic">Pay instantly via UPI QR and upload confirmation for immediate approval.</p>
                </div>

                <div 
                    onClick={() => setPaymentMode('credit')}
                    className={cn(
                        "p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group",
                        paymentMode === 'credit' 
                            ? "bg-indigo-600/10 border-indigo-500/50 shadow-[0_0_20px_rgba(79,70,229,0.1)]" 
                            : "bg-slate-950/40 border-slate-800 hover:border-slate-700"
                    )}
                >
                    <div className="flex items-center gap-4 mb-3">
                        <div className={cn(
                            "size-10 rounded-xl flex items-center justify-center transition-colors",
                            paymentMode === 'credit' ? "bg-indigo-500/20 text-indigo-500" : "bg-slate-900 text-slate-500"
                        )}>
                            <Truck size={20} />
                        </div>
                        <div>
                            <p className="font-black text-white italic uppercase tracking-tight">Credit Line</p>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">B2B Partnership</p>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 italic">Order now and pay later according to your established B2B credit terms.</p>
                </div>
             </div>

             <AnimatePresence>
                {paymentMode === 'instant' && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-10 overflow-hidden pt-4"
                    >
                        <div className="p-8 rounded-[2rem] bg-blue-600/5 border border-blue-500/10 flex flex-col items-center gap-8">
                            {upiSettings.upiQrUrl && (
                                <div className="size-56 bg-white p-4 rounded-3xl shadow-2xl relative group">
                                    <img src={upiSettings.upiQrUrl} alt="UPI QR" className="w-full h-full object-contain" />
                                </div>
                            )}
                            <div className="text-center space-y-2">
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Official Terminal UPI ID</p>
                                <div className="flex items-center gap-4 bg-slate-950 px-6 py-3 rounded-2xl border border-slate-800">
                                    <p className="text-xl font-black text-white italic tracking-tighter">{upiSettings.upiId}</p>
                                    <button onClick={() => { navigator.clipboard.writeText(upiSettings.upiId); toast.success('UPI ID Copied'); }} className="text-blue-500 hover:text-blue-400">
                                        <CreditCard className="size-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 italic">Payment Verification Screenshot</Label>
                                <label className="relative block h-56 rounded-3xl border-2 border-dashed border-slate-800 bg-slate-900/50 hover:bg-slate-900 hover:border-blue-500/50 cursor-pointer transition-all overflow-hidden group shadow-inner">
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*" 
                                        onChange={e => e.target.files?.[0] && setPaymentProof(e.target.files[0])} 
                                    />
                                    {paymentProof ? (
                                        <div className="relative h-full w-full">
                                            <img src={URL.createObjectURL(paymentProof)} alt="Payment Proof" className="h-full w-full object-cover opacity-50" />
                                            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40">
                                                <div className="bg-slate-950 border border-blue-500/50 px-6 py-3 rounded-2xl flex items-center gap-3">
                                                    <CheckCircle2 className="size-5 text-blue-500" />
                                                    <span className="text-xs font-black text-white uppercase italic">Payload Secured</span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center gap-6">
                                            <div className="size-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                <Camera className="size-6 text-blue-500" />
                                            </div>
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic">Attach Confirmation</span>
                                        </div>
                                    )}
                                </label>
                            </div>

                            <div className="flex flex-col justify-end gap-6">
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 italic">UTR / Transaction ID</Label>
                                    <Input 
                                        value={transactionId}
                                        onChange={e => setTransactionId(e.target.value)}
                                        className="bg-slate-900 border-slate-800 py-8 rounded-2xl font-black italic text-xl uppercase tracking-widest text-blue-400 placeholder:text-slate-800"
                                        placeholder="UTR-0000-XXXX"
                                    />
                                </div>
                                <div className="p-5 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                                    <p className="text-[9px] text-orange-500 font-black italic leading-relaxed uppercase tracking-widest">
                                        Note: Manual verification takes 10-30 minutes during operative hours.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
             </AnimatePresence>
          </GlassCard>
        </div>

        {/* Sticky Order Summary */}
        <div className="space-y-8 sticky top-24">
            <GlassCard className="p-8 border-slate-800/50 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8 flex items-center gap-3">
                    <ShoppingBag className="text-blue-500" />
                    Manifest Finalization
                </h2>

                <div className="space-y-4 mb-8 max-h-[200px] overflow-y-auto pr-2 no-scrollbar">
                    {cartItems.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-2 border-b border-slate-900/50 last:border-none">
                            <div className="max-w-[150px]">
                                <p className="text-[10px] font-black text-white uppercase italic truncate">{item.name}</p>
                                <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest italic">Qty: {item.quantity}</p>
                            </div>
                            <p className="text-xs font-black text-slate-300 italic">₹{(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                    ))}
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-800/50">
                    <div className="flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest italic">
                        <span>Total Items</span>
                        <span className="text-white">{itemCount}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest italic">
                        <span>Subtotal Aggregate</span>
                        <span className="text-white">₹{totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-3xl font-black text-white italic pt-4">
                        <span>TOTAL</span>
                        <span className="text-blue-500 drop-shadow-[0_0_15px_rgba(37,99,235,0.4)]">₹{totalAmount.toLocaleString()}</span>
                    </div>
                </div>

                <div className="mt-8 space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">Logistics Instructions</Label>
                    <textarea 
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white focus:border-blue-500 outline-none transition-all min-h-[80px] font-medium italic shadow-inner"
                        placeholder="Enter specific dispatch protocols..."
                    />
                </div>

                <Button 
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-10 rounded-[2rem] shadow-2xl shadow-blue-600/40 italic uppercase tracking-widest text-xl mt-8 group relative overflow-hidden"
                    disabled={isSubmitting}
                    onClick={handlePlaceOrder}
                >
                    <div className="relative z-10 flex items-center justify-center gap-4">
                        {isSubmitting ? 'TRANSMITTING...' : 'PLACE ORDER'}
                        {!isSubmitting && <ChevronRight className="size-6 group-hover:translate-x-1 transition-transform" />}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-white/10 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                </Button>
            </GlassCard>

            <div className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800 flex items-center gap-4 italic">
                <div className="size-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-500 shrink-0">
                    <CheckCircle2 className="size-6" />
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Protocol Verified</p>
                    <p className="text-xs text-white font-bold">Your order is protected by end-to-end B2B supply chain encryption.</p>
                </div>
            </div>
        </div>
      </div>

      {/* Address Modal */}
      <AnimatePresence>
        {showAddressModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowAddressModal(false)}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative w-full max-w-xl bg-slate-950 border border-slate-800 rounded-[2.5rem] p-10 overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                    <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-8">Register New Node</h2>
                    
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">Recipient Name</Label>
                                <Input 
                                    value={newAddress.name}
                                    onChange={e => setNewAddress({...newAddress, name: e.target.value})}
                                    className="bg-slate-900 border-slate-800 rounded-xl"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">Contact Link</Label>
                                <Input 
                                    value={newAddress.phone}
                                    onChange={e => setNewAddress({...newAddress, phone: e.target.value})}
                                    className="bg-slate-900 border-slate-800 rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">Street / Landmark</Label>
                            <Input 
                                value={newAddress.street}
                                onChange={e => setNewAddress({...newAddress, street: e.target.value})}
                                className="bg-slate-900 border-slate-800 rounded-xl"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">City / Hub</Label>
                                <Input 
                                    value={newAddress.city}
                                    onChange={e => setNewAddress({...newAddress, city: e.target.value})}
                                    className="bg-slate-900 border-slate-800 rounded-xl"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">State / Territory</Label>
                                <Input 
                                    value={newAddress.state}
                                    onChange={e => setNewAddress({...newAddress, state: e.target.value})}
                                    className="bg-slate-900 border-slate-800 rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">ZIP / Postal Code</Label>
                                <Input 
                                    value={newAddress.zip}
                                    onChange={e => setNewAddress({...newAddress, zip: e.target.value})}
                                    className="bg-slate-900 border-slate-800 rounded-xl"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-1">Node Type</Label>
                                <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-xl">
                                    {['home', 'work', 'other'].map((t) => (
                                        <button 
                                            key={t}
                                            onClick={() => setNewAddress({...newAddress, type: t as any})}
                                            className={cn(
                                                "flex-1 py-2 text-[10px] font-black uppercase tracking-widest italic rounded-lg transition-all",
                                                newAddress.type === t ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4 mt-10">
                        <Button 
                            onClick={() => setShowAddressModal(false)}
                            variant="ghost" 
                            className="flex-1 py-8 rounded-2xl text-slate-500 hover:text-white uppercase font-black italic tracking-widest border border-slate-800"
                        >
                            Cancel
                        </Button>
                        <Button 
                            onClick={handleAddAddress}
                            className="flex-1 py-8 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white uppercase font-black italic tracking-widest shadow-xl shadow-blue-600/20"
                        >
                            Save Node
                        </Button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}
