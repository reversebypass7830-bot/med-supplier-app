'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  User, 
  FileText, 
  Shield, 
  Phone, 
  AlertTriangle,
  Save,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { toast } from 'sonner';
import { ref, update } from 'firebase/database';
import { db } from '@/lib/firebase';

interface MissingDataModalProps {
  isOpen: boolean;
  profile: any;
  uid: string;
}

export function MissingDataModal({ isOpen, profile, uid }: MissingDataModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    medicalStoreName: profile?.medicalStoreName || '',
    name: profile?.name || profile?.ownerName || '',
    phone: profile?.phone || '',
    gstNumber: profile?.gstNumber || '',
    licenseNumber: profile?.licenseNumber || profile?.drugLicenseNumber || '',
  });

  const missingFields = {
    medicalStoreName: !profile?.medicalStoreName,
    name: !profile?.name && !profile?.ownerName,
    phone: !profile?.phone,
    gstNumber: !profile?.gstNumber,
    licenseNumber: !profile?.licenseNumber && !profile?.drugLicenseNumber,
  };

  const hasMissingFields = Object.values(missingFields).some(v => v);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const toastId = toast.loading('Saving your details...');

    try {
      const updates: any = {};
      
      if (missingFields.medicalStoreName) updates.medicalStoreName = formData.medicalStoreName;
      if (missingFields.name) updates.name = formData.name;
      if (missingFields.phone) updates.phone = formData.phone;
      if (missingFields.gstNumber) updates.gstNumber = formData.gstNumber;
      if (missingFields.licenseNumber) updates.licenseNumber = formData.licenseNumber;

      await update(ref(db, `users/${uid}`), updates);
      
      toast.success('Information saved successfully', { id: toastId });
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save information', { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !hasMissingFields) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <GlassCard className="p-6 border-slate-800 shadow-2xl">
          <div className="space-y-2 mb-6 text-center">
            <div className="size-12 rounded-full bg-blue-600/10 flex items-center justify-center mx-auto mb-4">
               <AlertTriangle className="size-6 text-blue-500" />
            </div>
            <h2 className="text-xl font-bold text-white">Complete Your Profile</h2>
            <p className="text-slate-500 text-xs">Please provide the following missing details to continue accessing your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
              {missingFields.medicalStoreName && (
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Medical Store Name</Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input 
                      className="pl-10 bg-slate-900/50 border-slate-800 py-2 rounded-xl focus:border-blue-500 text-sm"
                      placeholder="Enter store name"
                      value={formData.medicalStoreName}
                      onChange={e => setFormData({...formData, medicalStoreName: e.target.value})}
                      required
                    />
                  </div>
                </div>
              )}

              {missingFields.name && (
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input 
                      className="pl-10 bg-slate-900/50 border-slate-800 py-2 rounded-xl focus:border-blue-500 text-sm"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                </div>
              )}

              {missingFields.phone && (
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input 
                      className="pl-10 bg-slate-900/50 border-slate-800 py-2 rounded-xl focus:border-blue-500 text-sm"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      required
                    />
                  </div>
                </div>
              )}

              {missingFields.gstNumber && (
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">GST Number</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input 
                      className="pl-10 bg-slate-900/50 border-slate-800 py-2 rounded-xl focus:border-blue-500 text-sm"
                      placeholder="Enter GST number"
                      value={formData.gstNumber}
                      onChange={e => setFormData({...formData, gstNumber: e.target.value})}
                      required
                    />
                  </div>
                </div>
              )}

              {missingFields.licenseNumber && (
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Drug License Number</Label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input 
                      className="pl-10 bg-slate-900/50 border-slate-800 py-2 rounded-xl focus:border-blue-500 text-sm"
                      placeholder="Enter license number"
                      value={formData.licenseNumber}
                      onChange={e => setFormData({...formData, licenseNumber: e.target.value})}
                      required
                    />
                  </div>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-6 rounded-xl shadow-lg shadow-blue-600/10 mt-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Save and Continue <CheckCircle2 className="size-4 ml-2" /></>
              )}
            </Button>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
}
