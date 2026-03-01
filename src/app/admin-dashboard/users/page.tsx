'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, update, remove, get } from 'firebase/database';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Download, 
  Clock,
  Filter,
  MoreVertical,
  Building2,
  Phone,
  Calendar,
  ShieldCheck,
  Ban,
  User,
  Trash2,
  TrendingUp,
  UserX,
  UserCheck,
  ShoppingCart,
  IndianRupee,
  ChevronRight,
  ArrowUpRight,
  BarChart3,
  Award,
  AlertCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { triggerNotification } from '@/lib/notifications';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface UserProfile {
  uid: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | 'banned';
  medicalStoreName?: string;
  name?: string;
  ownerName?: string;
  phone?: string;
  gstNumber?: string;
  licenseNumber?: string;
  drugLicenseNumber?: string;
  shopAddress?: string;
  createdAt: number;
  profilePhoto?: string;
  role: string;
  documents?: {
    licensePhoto: string;
    gstCertificatePhoto: string;
  };
  // Stats added dynamically
  totalOrders?: number;
  totalApprovedOrders?: number;
  totalDeliveredOrders?: number;
  totalPurchaseAmount?: number;
  lastOrderDate?: number;
  rank?: number;
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]"><div className="size-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>}>
      <UsersContent />
    </Suspense>
  );
}

function UsersContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'banned'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const filter = searchParams.get('filter');
    if (filter && ['all', 'pending', 'approved', 'rejected', 'banned'].includes(filter)) {
      setFilterStatus(filter as any);
    } else if (!filter) {
      setFilterStatus('all');
    }
  }, [searchParams]);

  useEffect(() => {
    const usersRef = ref(db, 'users');
    const ordersRef = ref(db, 'orders');

    const unsubUsers = onValue(usersRef, (snapshot) => {
      const userData = snapshot.val();
      const usersList: UserProfile[] = [];
      
      if (userData) {
        Object.entries(userData).forEach(([uid, values]: [string, any]) => {
          if (values.role === 'user') {
            usersList.push({ uid, ...values });
          }
        });
      }
      
      onValue(ordersRef, (orderSnapshot) => {
        const orderData = orderSnapshot.val();
        const orderList = orderData ? Object.values(orderData) as any[] : [];
        setOrders(orderList);

        const enrichedUsers = usersList.map(user => {
          const userOrders = orderList.filter(o => o.userId === user.uid);
          const deliveredOrders = userOrders.filter(o => o.status === 'delivered');
          const approvedOrders = userOrders.filter(o => o.status !== 'pending' && o.status !== 'rejected');
          
          return {
            ...user,
            totalOrders: userOrders.length,
            totalApprovedOrders: approvedOrders.length,
            totalDeliveredOrders: deliveredOrders.length,
            totalPurchaseAmount: deliveredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
            lastOrderDate: userOrders.length > 0 ? Math.max(...userOrders.map(o => o.createdAt)) : undefined
          };
        });

        // Add ranking (simple sort by delivered amount)
        const sortedByPurchase = [...enrichedUsers].sort((a, b) => (b.totalPurchaseAmount || 0) - (a.totalPurchaseAmount || 0));
        const rankedUsers = enrichedUsers.map(u => ({
          ...u,
          rank: sortedByPurchase.findIndex(s => s.uid === u.uid) + 1
        }));

        setUsers(rankedUsers);
        setLoading(false);
      });
    });

    return () => unsubUsers();
  }, []);

  const handleUpdateStatus = async (uid: string, status: 'approved' | 'rejected' | 'banned' | 'pending') => {
    try {
      await update(ref(db, `users/${uid}`), { 
        status,
        updatedAt: Date.now() 
      });
      
      let title = "";
      let message = "";

      if (status === 'approved') {
        title = "Account Approved";
        message = "Congratulations! Your medical store account has been approved. You can now access the dashboard.";
      } else if (status === 'rejected') {
        title = "Account Rejected";
        message = "Your account registration was rejected. Please contact support for more details.";
      } else if (status === 'banned') {
        title = "Account Suspended";
        message = "Your account has been suspended by the administrator. Access is currently restricted.";
      }

      if (title) {
        await triggerNotification(uid, title, message);
      }

      toast.success(`User status updated to ${status}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handleDeleteUser = async (uid: string) => {
    try {
      await remove(ref(db, `users/${uid}`));
      toast.success("User deleted successfully");
      setDeleteConfirmUser(null);
    } catch (error: any) {
      toast.error("Failed to delete user");
    }
  };

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.status === 'approved').length;
    const banned = users.filter(u => u.status === 'banned').length;
    const pending = users.filter(u => u.status === 'pending').length;
    
    // This month active buyers (at least one order in last 30 days)
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const thisMonthBuyers = users.filter(u => u.lastOrderDate && u.lastOrderDate > thirtyDaysAgo).length;

    const highestBuyer = [...users].sort((a, b) => (b.totalPurchaseAmount || 0) - (a.totalPurchaseAmount || 0))[0];

    return { total, active, banned, pending, thisMonthBuyers, highestBuyer };
  }, [users]);

  const filteredUsers = users.filter(user => {
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
      const matchesSearch = 
        user.medicalStoreName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.name || user.ownerName)?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;

  });

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            {filterStatus === 'pending' ? (
              <ShieldCheck className="size-8 text-orange-500" />
            ) : filterStatus === 'banned' ? (
              <UserX className="size-8 text-red-500" />
            ) : (
              <Users className="size-8 text-blue-500" />
            )}
            {filterStatus === 'pending' ? 'Approval Requests' : filterStatus === 'banned' ? 'Banned Users' : 'User Management'}
          </h1>
          <p className="text-slate-400 mt-1">
            {filterStatus === 'pending' 
              ? 'Pending medical store registrations requiring verification' 
              : 'Detailed management and performance tracking for all stores'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <Input
              placeholder="Search stores, owners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-900/50 border-slate-800 w-full md:w-64 rounded-xl"
            />
          </div>
          <div className="flex bg-slate-900/50 border border-slate-800 rounded-xl p-1 overflow-x-auto no-scrollbar">
            {['all', 'pending', 'approved', 'banned'].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setFilterStatus(s as any);
                  router.push(`/admin/users${s === 'all' ? '' : `?filter=${s}`}`);
                }}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shrink-0",
                  filterStatus === s 
                    ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]" 
                    : "text-slate-500 hover:text-slate-200"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatSmallCard label="Total Users" value={stats.total} icon={<Users className="text-blue-500" />} />
        <StatSmallCard label="Active" value={stats.active} icon={<UserCheck className="text-green-500" />} />
        <StatSmallCard label="Pending" value={stats.pending} icon={<ShieldCheck className="text-orange-500" />} />
        <StatSmallCard label="Banned" value={stats.banned} icon={<UserX className="text-red-500" />} />
        <StatSmallCard label="Active Buyers" value={stats.thisMonthBuyers} icon={<TrendingUp className="text-indigo-500" />} />
        <StatSmallCard 
          label="Top Medical" 
          value={stats.highestBuyer?.medicalStoreName?.split(' ')[0] || 'N/A'} 
          icon={<Award className="text-yellow-500" />} 
          subValue={`₹${(stats.highestBuyer?.totalPurchaseAmount || 0).toLocaleString()}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredUsers.length > 0 ? filteredUsers.map((user) => (
            <motion.div
              key={user.uid}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <GlassCard className="p-4 border-slate-800/50 hover:border-blue-500/30 transition-all group overflow-hidden relative">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left Section: Image + Info */}
                  <div className="flex items-center gap-5">
                    <div className="size-16 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0 group-hover:border-blue-500/50 transition-colors relative">
                      {user.profilePhoto ? (
                        <img src={user.profilePhoto} alt={user.medicalStoreName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-blue-600/10">
                          <Building2 className="size-8 text-blue-500" />
                        </div>
                      )}
                      {user.rank && user.rank <= 3 && (
                        <div className="absolute -top-1 -right-1 size-6 bg-yellow-500 rounded-full flex items-center justify-center border-2 border-slate-950 shadow-lg">
                           <Award className="size-3 text-slate-950" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                          {user.medicalStoreName || 'New Registration'}
                        </h3>
                        <StatusBadge status={user.status} />
                      </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                          <span className="flex items-center gap-1.5"><User className="size-3.5" /> {user.name || user.ownerName}</span>
                          <span className="flex items-center gap-1.5"><Calendar className="size-3.5" /> Registered {new Date(user.createdAt).toLocaleDateString()}</span>

                        {user.lastOrderDate && (
                          <span className="flex items-center gap-1.5 text-blue-400/70 italic">
                            <Clock className="size-3.5" /> Last order {new Date(user.lastOrderDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle Section: Quick Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8 lg:px-8 border-l border-slate-800/50 lg:mx-8">
                     <div className="space-y-0.5">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Total Orders</p>
                        <p className="text-lg font-black text-white">{user.totalOrders || 0}</p>
                     </div>
                     <div className="space-y-0.5">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Delivered</p>
                        <p className="text-lg font-black text-green-500">{user.totalDeliveredOrders || 0}</p>
                     </div>
                     <div className="space-y-0.5 col-span-2">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Total Spend</p>
                        <p className="text-lg font-black text-blue-400 flex items-center gap-1">
                          <IndianRupee className="size-3.5" />
                          {(user.totalPurchaseAmount || 0).toLocaleString()}
                        </p>
                     </div>
                  </div>

                  {/* Right Section: Actions */}
                  <div className="flex items-center gap-2 self-end lg:self-center">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-slate-800 bg-slate-900/50 hover:bg-slate-800 text-slate-300 rounded-xl"
                      onClick={() => setSelectedUser(user)}
                    >
                      <Eye className="size-4 mr-2" />
                      View Full Details
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white rounded-xl">
                          <MoreVertical className="size-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-slate-800 rounded-2xl p-2">
                        <DropdownMenuLabel className="text-slate-500 text-[10px] uppercase font-black px-3 py-2">Quick Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-slate-800" />
                        
                        {user.status === 'pending' && (
                          <>
                            <DropdownMenuItem className="rounded-xl text-green-400 focus:text-green-300 focus:bg-green-400/10 cursor-pointer" onClick={() => handleUpdateStatus(user.uid, 'approved')}>
                              <CheckCircle2 className="size-4 mr-2" /> Approve User
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl text-red-400 focus:text-red-300 focus:bg-red-400/10 cursor-pointer" onClick={() => handleUpdateStatus(user.uid, 'rejected')}>
                              <XCircle className="size-4 mr-2" /> Reject Registration
                            </DropdownMenuItem>
                          </>
                        )}

                        {user.status === 'approved' && (
                          <DropdownMenuItem className="rounded-xl text-orange-400 focus:text-orange-300 focus:bg-orange-400/10 cursor-pointer" onClick={() => handleUpdateStatus(user.uid, 'banned')}>
                            <Ban className="size-4 mr-2" /> Ban User Account
                          </DropdownMenuItem>
                        )}

                        {user.status === 'banned' && (
                          <DropdownMenuItem className="rounded-xl text-green-400 focus:text-green-300 focus:bg-green-400/10 cursor-pointer" onClick={() => handleUpdateStatus(user.uid, 'approved')}>
                            <UserCheck className="size-4 mr-2" /> Unban Account
                          </DropdownMenuItem>
                        )}

                        {user.status === 'rejected' && (
                          <DropdownMenuItem className="rounded-xl text-blue-400 focus:text-blue-300 focus:bg-blue-400/10 cursor-pointer" onClick={() => handleUpdateStatus(user.uid, 'approved')}>
                            <ShieldCheck className="size-4 mr-2" /> Mark as Approved
                          </DropdownMenuItem>
                        )}

                        <DropdownMenuSeparator className="bg-slate-800" />
                        <DropdownMenuItem 
                          className="rounded-xl text-red-500 focus:text-red-400 focus:bg-red-500/10 cursor-pointer" 
                          onClick={() => setDeleteConfirmUser(user)}
                        >
                          <Trash2 className="size-4 mr-2" /> Delete Permanently
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )) : (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
               <Users className="size-16 mb-4 opacity-20" />
               <p className="text-lg font-medium">No users found matching your criteria</p>
               <Button variant="ghost" className="mt-2 text-blue-500" onClick={() => { setFilterStatus('all'); setSearchQuery(''); }}>Clear all filters</Button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Detailed User View Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl overflow-y-auto no-scrollbar py-10">
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
          >
            <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-blue-600/20 to-transparent pointer-events-none" />
            
            <div className="p-8 border-b border-slate-800 flex items-center justify-between relative">
              <div className="flex items-center gap-6">
                 <div className="size-24 rounded-3xl border-4 border-slate-900 shadow-2xl overflow-hidden bg-slate-800">
                    {selectedUser.profilePhoto ? (
                      <img src={selectedUser.profilePhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-600/10">
                        <Building2 className="size-10 text-blue-500" />
                      </div>
                    )}
                 </div>
                 <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h2 className="text-3xl font-black text-white tracking-tight">{selectedUser.medicalStoreName}</h2>
                      <StatusBadge status={selectedUser.status} />
                    </div>
                      <p className="text-slate-400 font-bold italic">Rank #{selectedUser.rank} | {selectedUser.name || selectedUser.ownerName}</p>
                   </div>
                </div>
                <button onClick={() => setSelectedUser(null)} className="bg-slate-800/50 hover:bg-slate-800 text-slate-500 hover:text-white p-3 rounded-2xl transition-all">
                  <XCircle className="size-6" />
                </button>
              </div>
              
              <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 max-h-[70vh] overflow-y-auto custom-scrollbar relative">
                <div className="lg:col-span-2 space-y-8">
                   {/* Performance Stats */}
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <PerformanceBox label="Total Orders" value={selectedUser.totalOrders || 0} icon={<ShoppingCart className="text-blue-500" />} />
                      <PerformanceBox label="Approved" value={selectedUser.totalApprovedOrders || 0} icon={<CheckCircle2 className="text-green-500" />} />
                      <PerformanceBox label="Delivered" value={selectedUser.totalDeliveredOrders || 0} icon={<TrendingUp className="text-emerald-500" />} />
                      <PerformanceBox label="Lifetime Value" value={`₹${(selectedUser.totalPurchaseAmount || 0).toLocaleString()}`} icon={<IndianRupee className="text-indigo-500" />} highlight />
                   </div>
  
                   {/* Business Profile */}
                   <GlassCard className="p-6 border-slate-800/50 space-y-6">
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] border-b border-slate-800/50 pb-4 flex items-center gap-2">
                         <ShieldCheck className="size-4 text-blue-500" /> Business Identity & Verification
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                         <DetailItem label="Medical Store Name" value={selectedUser.medicalStoreName} />
                         <DetailItem label="Owner Full Name" value={selectedUser.name || selectedUser.ownerName} />
                         <DetailItem label="GST Number" value={selectedUser.gstNumber} mono highlight />
                         <DetailItem label="Drug License No." value={selectedUser.licenseNumber || selectedUser.drugLicenseNumber} mono highlight />

                       <DetailItem label="Contact Phone" value={selectedUser.phone} />
                       <DetailItem label="Email Address" value={selectedUser.email} />
                       <div className="md:col-span-2">
                          <DetailItem label="Verified Shop Address" value={selectedUser.shopAddress} />
                       </div>
                    </div>
                 </GlassCard>

                 {/* Documents Preview */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DocumentCard title="Medical License" url={selectedUser.documents?.licensePhoto} />
                    <DocumentCard title="GST Certificate" url={selectedUser.documents?.gstCertificatePhoto} />
                 </div>
              </div>

              <div className="space-y-6">
                 {/* Analytics Sidebar */}
                 <GlassCard className="p-6 border-slate-800/50 bg-blue-600/5 border-blue-500/20">
                    <h3 className="text-sm font-black text-white mb-6 flex items-center gap-2">
                      <BarChart3 className="size-4 text-blue-400" /> Activity Analytics
                    </h3>
                    <div className="space-y-4">
                       <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-500">Member Since</span>
                          <span className="text-slate-300">{new Date(selectedUser.createdAt).toLocaleDateString()}</span>
                       </div>
                       <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-500">Order Frequency</span>
                          <span className="text-blue-400">High Engagement</span>
                       </div>
                       <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-500">Avg. Order Value</span>
                          <span className="text-slate-300">₹{selectedUser.totalOrders ? Math.round((selectedUser.totalPurchaseAmount || 0) / selectedUser.totalOrders).toLocaleString() : 0}</span>
                       </div>
                    </div>
                 </GlassCard>

                 <GlassCard className="p-6 border-slate-800/50">
                    <h3 className="text-sm font-black text-white mb-6">User Timeline</h3>
                    <div className="space-y-6 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-slate-800">
                       <TimelineItem date="Today" event="Profile viewed by Admin" />
                       <TimelineItem date={selectedUser.lastOrderDate ? new Date(selectedUser.lastOrderDate).toLocaleDateString() : 'N/A'} event="Last Order Placed" active />
                       <TimelineItem date={new Date(selectedUser.createdAt).toLocaleDateString()} event="Account Registered" />
                    </div>
                 </GlassCard>

                 <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-3xl flex items-start gap-3">
                    <AlertCircle className="text-orange-500 shrink-0 mt-1" size={20} />
                    <div>
                       <p className="text-xs font-bold text-orange-200">Admin Note</p>
                       <p className="text-[10px] text-orange-200/60 leading-relaxed mt-1 italic">
                         Verify all documents manually before approving high-value credit limits.
                       </p>
                    </div>
                 </div>
              </div>
            </div>

            <div className="p-8 bg-slate-900/50 border-t border-slate-800 flex flex-wrap justify-between items-center gap-4">
               <div className="flex items-center gap-2">
                  {selectedUser.status === 'banned' ? (
                    <Button className="bg-green-600 hover:bg-green-500 text-white rounded-2xl px-6" onClick={() => handleUpdateStatus(selectedUser.uid, 'approved')}>
                      <UserCheck className="size-4 mr-2" /> Restore Account
                    </Button>
                  ) : (
                    <Button variant="ghost" className="text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-2xl px-6" onClick={() => handleUpdateStatus(selectedUser.uid, 'banned')}>
                      <Ban className="size-4 mr-2" /> Suspend User
                    </Button>
                  )}
                  <Button variant="ghost" className="text-slate-400 hover:text-white rounded-2xl px-6" onClick={() => setDeleteConfirmUser(selectedUser)}>
                    <Trash2 className="size-4 mr-2" /> Delete Account
                  </Button>
               </div>
               
               <div className="flex items-center gap-3">
                  <Button variant="ghost" className="text-slate-400 hover:text-white rounded-2xl px-6" onClick={() => setSelectedUser(null)}>Close</Button>
                  {selectedUser.status === 'pending' && (
                    <>
                      <Button variant="destructive" className="rounded-2xl px-8" onClick={() => { handleUpdateStatus(selectedUser.uid, 'rejected'); setSelectedUser(null); }}>Reject Request</Button>
                      <Button className="bg-blue-600 hover:bg-blue-500 text-white rounded-2xl px-8 shadow-lg shadow-blue-500/20" onClick={() => { handleUpdateStatus(selectedUser.uid, 'approved'); setSelectedUser(null); }}>Approve Store</Button>
                    </>
                  )}
                  {selectedUser.status === 'approved' && (
                    <Button className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl px-8 shadow-lg shadow-indigo-500/20" onClick={() => setSelectedUser(null)}>
                       View Recent Orders <ArrowUpRight className="size-4 ml-2" />
                    </Button>
                  )}
               </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmUser} onOpenChange={() => setDeleteConfirmUser(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-800 rounded-3xl p-8 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black text-white">Permanent Deletion?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-base">
              This action cannot be undone. This will permanently delete <strong>{deleteConfirmUser?.medicalStoreName}</strong> and all associated data from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8 gap-3">
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700 rounded-2xl px-6 py-6">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-500 text-white rounded-2xl px-6 py-6"
              onClick={() => deleteConfirmUser && handleDeleteUser(deleteConfirmUser.uid)}
            >
              Confirm Deletion
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'approved':
      return <Badge className="bg-green-500/10 text-green-500 border-green-500/20 px-3 py-1 font-black italic tracking-wider text-[10px] uppercase">Active</Badge>;
    case 'rejected':
      return <Badge className="bg-red-500/10 text-red-500 border-red-500/20 px-3 py-1 font-black italic tracking-wider text-[10px] uppercase">Rejected</Badge>;
    case 'banned':
      return <Badge className="bg-red-600/20 text-red-600 border-red-600/30 px-3 py-1 font-black italic tracking-wider text-[10px] uppercase">Banned</Badge>;
    default:
      return (
        <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 px-3 py-1 flex items-center gap-1.5 font-black italic tracking-wider text-[10px] uppercase">
          <Clock className="size-3" />
          Pending
        </Badge>
      );
  }
}

function StatSmallCard({ label, value, icon, subValue }: any) {
  return (
    <GlassCard className="p-4 border-slate-800/50 flex flex-col items-center text-center group hover:border-blue-500/30 transition-all">
       <div className="size-10 rounded-xl bg-slate-900 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
          {icon}
       </div>
       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
       <div className="text-xl font-black text-white mt-1">{value}</div>
       {subValue && <p className="text-[10px] font-bold text-slate-500 mt-1">{subValue}</p>}
    </GlassCard>
  );
}

function PerformanceBox({ label, value, icon, highlight }: any) {
  return (
    <div className={cn(
      "p-4 rounded-3xl border flex flex-col items-center text-center gap-2",
      highlight ? "bg-blue-600/10 border-blue-500/30" : "bg-slate-950/50 border-slate-800"
    )}>
       <div className="size-8 rounded-lg bg-slate-900 flex items-center justify-center">
          {icon}
       </div>
       <div className="space-y-0.5">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
          <p className={cn("text-lg font-black", highlight ? "text-blue-400" : "text-white")}>{value}</p>
       </div>
    </div>
  );
}

function DetailItem({ label, value, mono, highlight }: any) {
  return (
    <div className="space-y-1.5">
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
      <p className={cn(
        "text-sm font-bold",
        mono ? "font-mono tracking-wider" : "text-slate-200",
        highlight && "text-blue-400"
      )}>
        {value || 'N/A'}
      </p>
    </div>
  );
}

function DocumentCard({ title, url }: any) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{title}</p>
      <div className="aspect-video rounded-[2rem] overflow-hidden bg-black border border-slate-800 group relative shadow-2xl">
        {url ? (
          <>
            <img src={url} alt={title} className="w-full h-full object-contain" />
            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
               <a href={url} target="_blank" className="p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl text-white transition-all">
                  <Eye size={24} />
               </a>
               <a href={url} download className="p-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white transition-all shadow-xl shadow-blue-500/20">
                  <Download size={24} />
               </a>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-700 bg-slate-900/50">
             <AlertCircle size={40} className="mb-2 opacity-20" />
             <p className="text-xs font-bold italic">Document Not Available</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TimelineItem({ date, event, active }: any) {
  return (
    <div className="flex gap-4 relative">
       <div className={cn(
         "size-4 rounded-full border-2 border-slate-900 mt-0.5 shrink-0 z-10",
         active ? "bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" : "bg-slate-800"
       )} />
       <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-500 uppercase">{date}</p>
          <p className="text-xs font-bold text-slate-300 italic">{event}</p>
       </div>
    </div>
  );
}
