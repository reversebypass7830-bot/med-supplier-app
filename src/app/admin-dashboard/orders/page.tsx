'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref as dbRef, onValue, update, get } from 'firebase/database';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  ShoppingBag, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  FileText, 
  Upload, 
  Clock, 
  Calendar,
  IndianRupee,
  Building2,
  ArrowRight,
  User,
  ExternalLink,
  ChevronDown,
  Package,
  Info,
  CreditCard,
  Eye,
  X,
  Zap,
  Shield
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { triggerNotification } from '@/lib/notifications';
import { cn } from '@/lib/utils';

interface Order {
  id: string;
  userId: string;
  userName: string;
  storeName: string;
  products: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    batchNo: string;
  }[];
  totalAmount: number;
  status: 'pending' | 'paymentSubmitted' | 'paymentRejected' | 'approved' | 'rejected' | 'delivered';
  timestamp: number;
  note?: string;
  deliveryDate?: string;
  adminNote?: string;
  invoiceURL?: string;
  paymentMode?: 'instant' | 'credit';
  paymentProofUrl?: string;
  transactionId?: string;
  paymentStatus?: 'pending' | 'verified' | 'rejected' | 'none';
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showProofModal, setShowProofModal] = useState<string | null>(null);

  useEffect(() => {
    const ordersRef = dbRef(db, 'orders');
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
  }, []);

  const handleApproveOrder = async (order: Order) => {
    if (!deliveryDate) {
      toast.error('Delivery schedule required');
      return;
    }
    try {
      for (const item of order.products) {
        const productRef = dbRef(db, `products/${item.productId}`);
        const snap = await get(productRef);
        if (snap.exists()) {
          const currentStock = snap.val().stock;
          await update(productRef, { stock: Math.max(0, currentStock - item.quantity) });
        }
      }

      await update(dbRef(db, `orders/${order.id}`), {
        status: 'approved',
        deliveryDate,
        adminNote: sanitizeNote(adminNote) || 'Order approved and scheduled.',
        approvedAt: Date.now()
      });

      await triggerNotification(
        order.userId,
        'Order Approved',
        `Your order #${order.id.slice(-6).toUpperCase()} has been scheduled for ${deliveryDate}.`
      );

      toast.success('Order approved successfully');
      setSelectedOrder(null);
      setDeliveryDate('');
      setAdminNote('');
    } catch (error: any) {
      toast.error(error.message || 'Approval failed');
    }
  };

  const handleRejectOrder = async (order: Order) => {
    try {
      await update(dbRef(db, `orders/${order.id}`), {
        status: 'rejected',
        adminNote: sanitizeNote(adminNote) || 'Order rejected by administration.',
        rejectedAt: Date.now()
      });

      await triggerNotification(
        order.userId,
        'Order Rejected',
        `Your order #${order.id.slice(-6).toUpperCase()} was rejected. Note: ${adminNote || 'Contact support for details.'}`
      );

      toast.success('Order rejected');
      setSelectedOrder(null);
    } catch (error: any) {
      toast.error(error.message || 'Rejection failed');
    }
  };

  const handleVerifyPayment = async (order: Order, isVerified: boolean) => {
    try {
      const updates: any = {
        paymentStatus: isVerified ? 'verified' : 'rejected',
        status: isVerified ? 'pending' : 'paymentRejected',
        adminNote: isVerified ? 'Payment verified successfully.' : adminNote || 'Payment verification failed. Invalid screenshot or UTR.'
      };

      await update(dbRef(db, `orders/${order.id}`), updates);

      await triggerNotification(
        order.userId,
        isVerified ? 'Protocol: Payment Verified' : 'Alert: Payment Rejected',
        isVerified ? `Transaction for order #${order.id.slice(-6).toUpperCase()} verified.` : `Payment for order #${order.id.slice(-6).toUpperCase()} was rejected. Reason: ${adminNote}`
      );

      toast.success(isVerified ? 'Payment verified' : 'Payment rejected');
      setSelectedOrder(null);
      setAdminNote('');
    } catch (error: any) {
      toast.error(error.message || 'Verification failed');
    }
  };

  const handleMarkDelivered = async (order: Order) => {
    try {
      await update(dbRef(db, `orders/${order.id}`), {
        status: 'delivered',
        deliveredAt: Date.now()
      });

      await triggerNotification(
        order.userId,
        'Order Delivered',
        `Order #${order.id.slice(-6).toUpperCase()} has been delivered successfully.`
      );

      toast.success('Order delivered');
    } catch (error: any) {
      toast.error('Failed to update status');
    }
  };

  const handleUploadInvoice = async (e: React.ChangeEvent<HTMLInputElement>, orderId: string) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    setUploading(true);
    const toastId = toast.loading('Uploading invoice asset...');
    try {
      const url = await uploadToCloudinary(file);
      await update(dbRef(db, `orders/${orderId}`), { invoiceURL: url });
      toast.success('Invoice uploaded', { id: toastId });
    } catch (error) {
      toast.error('Upload failed', { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const sanitizeNote = (note: string) => note.trim().replace(/[<>]/g, '');

  const filteredOrders = orders.filter(order => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesSearch = 
      order.storeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase flex items-center gap-4">
            <ShoppingBag className="size-10 text-blue-500" />
            Order Infrastructure
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Administrative Supply Chain Control</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <Input
              placeholder="Search IDs or Stores..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 bg-slate-900/50 border-slate-800 rounded-xl font-bold italic"
            />
          </div>
          <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 overflow-x-auto no-scrollbar max-w-full">
            {['all', 'paymentSubmitted', 'pending', 'approved', 'delivered'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest italic transition-all whitespace-nowrap",
                  filterStatus === s ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {s === 'paymentSubmitted' ? 'Reviews' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredOrders.map((order) => (
            <motion.div
              key={order.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <GlassCard className="p-0 border-slate-800/50 hover:border-blue-500/30 transition-all overflow-hidden group shadow-xl">
                <div className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "size-16 rounded-2xl flex items-center justify-center border-2 shrink-0 transition-all group-hover:scale-105",
                      getStatusStyles(order.status)
                    )}>
                      {order.status === 'paymentSubmitted' ? <CreditCard className="size-8" /> : <ShoppingBag className="size-8" />}
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <h3 className="text-2xl font-black text-white italic tracking-tighter">#{order.id.slice(-6).toUpperCase()}</h3>
                        <StatusBadge status={order.status} />
                        {order.paymentMode === 'instant' && <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 italic font-black uppercase tracking-widest text-[9px]">UPI Instant</Badge>}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
                        <span className="flex items-center gap-2"><Building2 className="size-3.5 text-blue-500" /> {order.storeName}</span>
                        <span className="flex items-center gap-2"><User className="size-3.5 text-blue-500" /> {order.userName}</span>
                        <span className="flex items-center gap-2"><Clock className="size-3.5 text-blue-500" /> {new Date(order.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 self-end lg:self-center">
                    <div className="text-right">
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Node Value</p>
                       <p className="text-2xl font-black text-white italic flex items-center justify-end">
                         <IndianRupee className="size-5 text-blue-500 mr-1" />
                         {order.totalAmount.toLocaleString()}
                       </p>
                    </div>

                    <div className="flex items-center gap-3">
                       {(order.status === 'pending' || order.status === 'paymentSubmitted') && (
                         <Button 
                           onClick={() => setSelectedOrder(order)}
                           className="bg-blue-600 hover:bg-blue-500 text-white font-black italic rounded-xl px-6 py-6 uppercase tracking-widest text-[10px] shadow-lg shadow-blue-600/20"
                         >
                           {order.status === 'paymentSubmitted' ? 'Verify Payment' : 'Process Order'}
                         </Button>
                       )}
                       
                       {order.status === 'approved' && (
                         <div className="flex items-center gap-3">
                            <Button 
                              onClick={() => handleMarkDelivered(order)}
                              className="bg-green-600 hover:bg-green-500 text-white font-black italic rounded-xl px-6 py-6 uppercase tracking-widest text-[10px]"
                            >
                              <Truck className="size-4 mr-2" /> DELIVER
                            </Button>
                            <label className="cursor-pointer">
                              <Button variant="outline" className="border-slate-800 text-slate-400 hover:text-white rounded-xl py-6 font-black italic text-[10px] px-6 uppercase tracking-widest" disabled={uploading}>
                                <Upload className="size-4 mr-2" /> {uploading ? 'WAIT...' : 'INVOICE'}
                              </Button>
                              <input type="file" className="hidden" accept="application/pdf,image/*" onChange={(e) => handleUploadInvoice(e, order.id)} />
                            </label>
                         </div>
                       )}

                       {order.status === 'delivered' && (
                         <div className="flex items-center gap-3">
                            {order.invoiceURL ? (
                              <Button variant="outline" className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 rounded-xl py-6 font-black italic text-[10px] px-6 uppercase tracking-widest" asChild>
                                <a href={order.invoiceURL} target="_blank" rel="noopener noreferrer">
                                  <FileText className="size-4 mr-2" /> VIEW INVOICE
                                </a>
                              </Button>
                            ) : (
                              <label className="cursor-pointer">
                                <Button variant="outline" className="border-slate-800 text-slate-400 hover:text-white rounded-xl py-6 font-black italic text-[10px] px-6 uppercase tracking-widest" disabled={uploading}>
                                  <Upload className="size-4 mr-2" /> UPLOAD INVOICE
                                </Button>
                                <input type="file" className="hidden" accept="application/pdf,image/*" onChange={(e) => handleUploadInvoice(e, order.id)} />
                              </label>
                            )}
                         </div>
                       )}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/30 p-8 border-t border-slate-800/50">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    <div className="space-y-4">
                       <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-2"><Package className="size-3.5 text-blue-500" /> Manifest Details</h4>
                       <div className="space-y-2 max-h-[150px] overflow-y-auto no-scrollbar">
                         {order.products.map((p, idx) => (
                           <div key={idx} className="flex justify-between text-xs font-bold italic">
                             <span className="text-slate-300">{p.name} <span className="text-blue-500/60 font-black ml-2">x{p.quantity}</span></span>
                             <span className="text-slate-500">₹{(p.price * p.quantity).toLocaleString()}</span>
                           </div>
                         ))}
                       </div>
                    </div>
                    {order.note && (
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-2"><FileText className="size-3.5 text-blue-500" /> Deployment Note</h4>
                        <p className="text-xs text-slate-400 italic bg-slate-950/50 p-4 rounded-2xl border border-slate-800 leading-relaxed shadow-inner">
                          "{order.note}"
                        </p>
                      </div>
                    )}
                    {order.adminNote && (
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-2"><Shield className="size-3.5 text-blue-500" /> Admin Protocol</h4>
                        <p className="text-xs text-blue-400/80 italic bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10 leading-relaxed">
                          {order.adminNote}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Review & Verification Modal */}
      {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/90 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600" />
              
              <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                    {selectedOrder.status === 'paymentSubmitted' ? <CreditCard className="text-blue-500" /> : <ShoppingBag className="text-blue-500" />}
                    Review Node #{selectedOrder.id.slice(-6).toUpperCase()}
                  </h2>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Manual Verification Override</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-3 bg-slate-950 rounded-2xl border border-slate-800 hover:text-red-500 transition-colors">
                  <X className="size-6" />
                </button>
              </div>

              <div className="p-10 space-y-8 max-h-[65vh] overflow-y-auto no-scrollbar">
                 {selectedOrder.status === 'paymentSubmitted' && (
                    <div className="space-y-8 p-8 rounded-3xl bg-blue-600/5 border border-blue-500/10 shadow-inner">
                       <div className="flex items-center justify-between">
                          <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest italic flex items-center gap-3">
                             <Zap className="size-5" /> Transaction Payload
                          </h3>
                          <Badge className="bg-blue-600 text-white font-black italic text-[10px]">VERIFICATION PENDING</Badge>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-2">
                             <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">UTR / Transaction ID</p>
                             <p className="text-xl font-black text-white italic tracking-tighter truncate bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">{selectedOrder.transactionId || 'NOT DISCLOSED'}</p>
                          </div>
                          <div className="space-y-2 text-right">
                             <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Amount Aggregate</p>
                             <p className="text-2xl font-black text-blue-500 italic drop-shadow-[0_0_10px_rgba(37,99,235,0.3)]">₹{selectedOrder.totalAmount.toLocaleString()}</p>
                          </div>
                       </div>

                       {selectedOrder.paymentProofUrl && (
                          <div className="space-y-3">
                             <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest italic">Visual Evidence (Screenshot)</p>
                             <div 
                                className="relative aspect-video rounded-3xl overflow-hidden border-2 border-slate-800 cursor-zoom-in group shadow-2xl"
                                onClick={() => setShowProofModal(selectedOrder.paymentProofUrl!)}
                             >
                                <img src={selectedOrder.paymentProofUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all">
                                   <Eye className="size-10 text-white mb-2" />
                                   <span className="text-[10px] font-black text-white uppercase italic tracking-widest">Enlarge Proof</span>
                                </div>
                             </div>
                          </div>
                       )}
                    </div>
                 )}

                 <div className="space-y-4">
                   <Label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1 italic">Administrative Directive Note</Label>
                   <textarea 
                     value={adminNote}
                     onChange={(e) => setAdminNote(e.target.value)}
                     className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-6 text-sm text-white focus:border-blue-500 outline-none transition-all min-h-[120px] italic font-bold shadow-inner"
                     placeholder="Enter official communication for the client..."
                   />
                 </div>

                 {selectedOrder.status === 'pending' && (
                   <div className="space-y-4">
                     <Label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1 italic">Scheduled Dispatch Date</Label>
                     <div className="relative">
                        <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 size-5 text-blue-500 pointer-events-none" />
                        <Input 
                          type="date" 
                          value={deliveryDate} 
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="pl-14 bg-slate-950 border-slate-800 py-8 rounded-2xl font-black italic text-lg focus:border-blue-500"
                        />
                     </div>
                   </div>
                 )}
              </div>

              <div className="p-8 border-t border-slate-800 flex flex-col sm:flex-row justify-end gap-4 bg-slate-900/50">
                <Button variant="ghost" onClick={() => setSelectedOrder(null)} className="font-black italic uppercase tracking-widest text-xs px-8">Abort</Button>
                
                {selectedOrder.status === 'paymentSubmitted' ? (
                  <>
                    <Button 
                      variant="destructive" 
                      onClick={() => handleVerifyPayment(selectedOrder, false)} 
                      className="font-black italic uppercase tracking-widest text-xs px-10 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 py-7"
                    >
                      Reject Payment
                    </Button>
                    <Button 
                      className="bg-blue-600 hover:bg-blue-500 px-12 font-black italic uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-blue-600/30 py-7" 
                      onClick={() => handleVerifyPayment(selectedOrder, true)}
                    >
                      Authorize Transaction
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="destructive" 
                      onClick={() => handleRejectOrder(selectedOrder)} 
                      className="font-black italic uppercase tracking-widest text-xs px-10 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 py-7"
                    >
                      Reject Order
                    </Button>
                    <Button 
                      className="bg-blue-600 hover:bg-blue-500 px-12 font-black italic uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-blue-600/30 py-7" 
                      onClick={() => handleApproveOrder(selectedOrder)}
                      disabled={!deliveryDate}
                    >
                      Finalize & Schedule
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Zoomed Proof Modal */}
        <AnimatePresence>
          {showProofModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-[#020617]/98 backdrop-blur-xl cursor-zoom-out"
              onClick={() => setShowProofModal(null)}
            >
              <motion.img 
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                src={showProofModal} 
                className="max-w-full max-h-full object-contain rounded-3xl shadow-[0_0_100px_rgba(37,99,235,0.2)] border-4 border-slate-800" 
              />
              <button className="absolute top-10 right-10 p-5 bg-slate-900 rounded-3xl border border-slate-800 text-white hover:text-red-500 transition-colors shadow-2xl">
                <X className="size-8" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'delivered':
      return <Badge className="bg-green-500/10 text-green-500 border-green-500/20 px-4 py-1 font-black italic uppercase text-[9px] tracking-widest rounded-full">Delivered</Badge>;
    case 'approved':
      return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 px-4 py-1 font-black italic uppercase text-[9px] tracking-widest rounded-full">Approved</Badge>;
    case 'rejected':
      return <Badge className="bg-red-500/10 text-red-500 border-red-500/20 px-4 py-1 font-black italic uppercase text-[9px] tracking-widest rounded-full">Rejected</Badge>;
    case 'paymentSubmitted':
      return <Badge className="bg-blue-600 text-white border-blue-600 px-4 py-1 font-black italic uppercase text-[9px] tracking-widest rounded-full shadow-[0_0_15px_rgba(37,99,235,0.4)]">Verify Payment</Badge>;
    case 'paymentRejected':
      return <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20 px-4 py-1 font-black italic uppercase text-[9px] tracking-widest rounded-full">Payment Failed</Badge>;
    default:
      return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 px-4 py-1 font-black italic uppercase text-[9px] tracking-widest rounded-full">Pending Audit</Badge>;
  }
}

function getStatusStyles(status: string) {
  switch (status) {
    case 'delivered': return 'bg-green-600/5 border-green-500/30 text-green-500 shadow-[0_0_20px_rgba(34,197,94,0.1)]';
    case 'approved': return 'bg-blue-600/5 border-blue-500/30 text-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.1)]';
    case 'rejected': return 'bg-red-600/5 border-red-500/30 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.1)]';
    case 'paymentSubmitted': return 'bg-blue-600 border-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] animate-pulse';
    case 'paymentRejected': return 'bg-orange-600/5 border-orange-500/30 text-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.1)]';
    default: return 'bg-yellow-600/5 border-yellow-500/30 text-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.1)]';
  }
}
