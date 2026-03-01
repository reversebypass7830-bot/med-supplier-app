'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  User, 
  FileText, 
  Shield, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  X,
  Camera,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { toast } from 'sonner';
import { ref, set, serverTimestamp } from 'firebase/database';
import { db } from '@/lib/firebase';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { sanitizeInput, validateFile } from '@/lib/utils';

interface GoogleSignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any; // Firebase user
  onComplete: () => void;
}

export function GoogleSignupModal({ isOpen, onClose, user, onComplete }: GoogleSignupModalProps) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    medicalStoreName: '',
    name: user?.displayName || '',
    phone: '',
    gstNumber: '',
    licenseNumber: '',
    shopAddress: '',
  });
  
  const [files, setFiles] = useState<{
    licensePhoto: File | null;
    gstCertificatePhoto: File | null;
  }>({
    licensePhoto: null,
    gstCertificatePhoto: null,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'licensePhoto' | 'gstCertificatePhoto') => {
    if (e.target.files?.[0]) {
      setFiles(prev => ({ ...prev, [type]: e.target.files![0] }));
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    setIsLoading(true);
    const toastId = toast.loading('Establishing secure medical profile...');

    try {
      let licensePhotoUrl = '';
      let gstCertificatePhotoUrl = '';

      if (files.licensePhoto) {
        licensePhotoUrl = await uploadToCloudinary(files.licensePhoto);
      }
      if (files.gstCertificatePhoto) {
        gstCertificatePhotoUrl = await uploadToCloudinary(files.gstCertificatePhoto);
      }

      const userData = {
        uid: user.uid,
        email: user.email,
        ...formData,
        role: 'user',
        status: 'pending',
        createdAt: serverTimestamp(),
        profilePhoto: user.photoURL || '',
        documents: {
          licensePhoto: licensePhotoUrl,
          gstCertificatePhoto: gstCertificatePhotoUrl,
        }
      };

      await set(ref(db, `users/${user.uid}`), userData);
      
      toast.success('Registration data received', { id: toastId });
      onComplete();
    } catch (error: any) {
      toast.error(error.message || 'Profile synchronization failed', { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <GlassCard className="p-0 border-slate-800/50 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />
          
          <div className="p-8 border-b border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-white italic uppercase tracking-tight">Complete Security Profile</h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Verification Required for G-Cloud Identity</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-900 rounded-xl transition-colors">
               <X className="size-5 text-slate-500" />
            </button>
          </div>

          <div className="p-8 max-h-[70vh] overflow-y-auto no-scrollbar">
            {step === 1 ? (
              <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Store Legal Name</Label>
                       <div className="relative">
                          <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-blue-500" />
                          <Input 
                             className="pl-12 bg-slate-900/50 border-slate-800 py-6 rounded-xl focus:border-blue-500 font-bold italic"
                             placeholder="Apothecary Meds"
                             value={formData.medicalStoreName}
                             onChange={e => setFormData({...formData, medicalStoreName: e.target.value})}
                          />
                       </div>
                    </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Owner Identity</Label>
                         <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-blue-500" />
                            <Input 
                               className="pl-12 bg-slate-900/50 border-slate-800 py-6 rounded-xl focus:border-blue-500 font-bold italic"
                               placeholder="Chief Pharmacist"
                               value={formData.name}
                               onChange={e => setFormData({...formData, name: e.target.value})}
                            />
                         </div>
                      </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Contact Terminal</Label>
                       <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-blue-500" />
                          <Input 
                             className="pl-12 bg-slate-900/50 border-slate-800 py-6 rounded-xl focus:border-blue-500 font-bold italic"
                             placeholder="+91 XXXXX XXXXX"
                             value={formData.phone}
                             onChange={e => setFormData({...formData, phone: e.target.value})}
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">GST Identification</Label>
                       <div className="relative">
                          <FileText className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-blue-500" />
                          <Input 
                             className="pl-12 bg-slate-900/50 border-slate-800 py-6 rounded-xl focus:border-blue-500 font-bold italic"
                             placeholder="27XXXXX0000X1Z5"
                             value={formData.gstNumber}
                             onChange={e => setFormData({...formData, gstNumber: e.target.value})}
                          />
                       </div>
                    </div>
                 </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Drug License Node</Label>
                      <div className="relative">
                         <Shield className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-blue-500" />
                         <Input 
                            className="pl-12 bg-slate-900/50 border-slate-800 py-6 rounded-xl focus:border-blue-500 font-bold italic"
                            placeholder="DL-XXXXX-XXXXX"
                            value={formData.licenseNumber}
                            onChange={e => setFormData({...formData, licenseNumber: e.target.value})}
                         />
                      </div>
                   </div>

                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Base of Operations</Label>
                    <div className="relative">
                       <MapPin className="absolute left-4 top-4 size-4 text-blue-500" />
                       <textarea 
                          className="w-full pl-12 bg-slate-900/50 border border-slate-800 rounded-xl p-4 min-h-[100px] focus:outline-none focus:border-blue-500 text-sm font-bold italic transition-all no-scrollbar"
                          placeholder="Full establishment address..."
                          value={formData.shopAddress}
                          onChange={e => setFormData({...formData, shopAddress: e.target.value})}
                       />
                    </div>
                 </div>
              </div>
            ) : (
              <div className="space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FileUploader 
                       label="Supply License (Image)" 
                       file={files.licensePhoto} 
                       onChange={e => handleFileChange(e, 'licensePhoto')} 
                    />
                    <FileUploader 
                       label="GST Certificate (Image)" 
                       file={files.gstCertificatePhoto} 
                       onChange={e => handleFileChange(e, 'gstCertificatePhoto')} 
                    />
                 </div>
                 
                 <div className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-4">
                    <Shield className="size-6 text-blue-500 shrink-0 mt-1" />
                    <div className="space-y-1">
                       <p className="text-xs font-black text-white uppercase tracking-widest italic">Compliance Agreement</p>
                       <p className="text-[10px] text-slate-500 leading-relaxed italic">By submitting these credentials, you authorize MedPharma to verify your medical establishment data with government registries. Access is subject to manual security audit.</p>
                    </div>
                 </div>
              </div>
            )}
          </div>

          <div className="p-8 border-t border-slate-800 flex gap-4">
             {step === 2 && (
               <Button 
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="px-8 border-slate-800 hover:bg-slate-900 rounded-2xl font-bold italic"
               >
                  Back
               </Button>
             )}
             <Button 
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black py-7 rounded-2xl shadow-xl shadow-blue-600/20 italic group"
                onClick={step === 1 ? () => setStep(2) : handleSubmit}
                disabled={isLoading}
             >
                {isLoading ? (
                  <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <span className="flex items-center gap-2 uppercase">
                    {step === 1 ? 'Next Phase' : 'Finalize Registration'}
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
             </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

function FileUploader({ label, file, onChange }: { label: string, file: File | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="space-y-3">
       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{label}</Label>
       <label className="relative block h-48 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/50 hover:border-blue-500/50 hover:bg-slate-900 transition-all cursor-pointer overflow-hidden group">
          <input type="file" className="hidden" accept="image/*" onChange={onChange} />
          {file ? (
             <div className="relative h-full w-full">
                <img src={URL.createObjectURL(file)} alt="Preview" className="h-full w-full object-cover opacity-50" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="bg-slate-950/80 px-4 py-2 rounded-xl border border-blue-500/30 flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-blue-500" />
                      <span className="text-[10px] font-black text-white uppercase italic">Payload Ready</span>
                   </div>
                </div>
             </div>
          ) : (
             <div className="h-full w-full flex flex-col items-center justify-center gap-4">
                <div className="size-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                   <Camera className="size-5 text-slate-500" />
                </div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic">Upload Proof</span>
             </div>
          )}
       </label>
    </div>
  );
}
