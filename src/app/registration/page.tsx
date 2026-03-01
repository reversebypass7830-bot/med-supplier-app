'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { ref as dbRef, update, get } from 'firebase/database';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FileText, Building2, User, Phone, MapPin, UploadCloud, CheckCircle } from 'lucide-react';
import { triggerNotification } from '@/lib/notifications';

export default function RegistrationPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
    const [formData, setFormData] = useState({
      medicalStoreName: '',
      name: '',
      gstNumber: '',
      licenseNumber: '',
      shopAddress: '',
      phone: '',
    });


  const [files, setFiles] = useState<{
    licensePhoto: File | null;
    gstCertificatePhoto: File | null;
  }>({
    licensePhoto: null,
    gstCertificatePhoto: null,
  });

    useEffect(() => {
      if (!loading && !user) {
        router.push('/login');
      }
      if (profile?.status === 'approved') {
        router.push(profile.role === 'admin' ? '/admin-dashboard' : '/user-dashboard');
      }
    }, [user, profile, loading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'licensePhoto' | 'gstCertificatePhoto') => {
    if (e.target.files?.[0]) {
      setFiles(prev => ({ ...prev, [type]: e.target.files![0] }));
    }
  };

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!files.licensePhoto || !files.gstCertificatePhoto) {
      toast.error('Please upload both required documents');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Upload Documents to Cloudinary
      const licenseUrl = await uploadToCloudinary(files.licensePhoto);
      const gstUrl = await uploadToCloudinary(files.gstCertificatePhoto);

      // 2. Update RTDB Profile

      await update(dbRef(db, `users/${user.uid}`), {
        ...formData,
        documents: {
          licensePhoto: licenseUrl,
          gstCertificatePhoto: gstUrl,
        },
        status: 'pending', // Explicitly set to pending
        updatedAt: Date.now(),
      });

      // 3. Notify Admins
      const usersSnap = await get(dbRef(db, 'users'));
      if (usersSnap.exists()) {
        const allUsers = usersSnap.val();
        for (const uid in allUsers) {
          if (allUsers[uid].role === 'admin') {
            await triggerNotification(
              uid,
              'New Signup Request',
              `Medical Store "${formData.medicalStoreName}" has submitted documents for approval.`,
              { userId: user.uid }
            );
          }
        }
      }

        toast.success('Registration details submitted for approval');
        router.push('/user-dashboard/pending');
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">Complete Your Profile</h1>
          <p className="text-slate-400 max-w-lg mx-auto">
            Provide your medical store details and documents for verification to access our premium supply network.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <GlassCard className="p-8 space-y-6 border-slate-800/50">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-4">
              <Building2 className="text-blue-500 size-5" />
              Store Information
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="medicalStoreName" className="text-slate-300">Medical Store Name</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <Input
                    id="medicalStoreName"
                    placeholder="Enter store name"
                    value={formData.medicalStoreName}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-slate-900/50 border-slate-700"
                  />
                </div>
              </div>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-300">Owner Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input
                      id="name"
                      placeholder="Enter owner name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="pl-10 bg-slate-900/50 border-slate-700"
                    />
                  </div>
                </div>


              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-300">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <Input
                    id="phone"
                    placeholder="+91 XXXXX XXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-slate-900/50 border-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shopAddress" className="text-slate-300">Shop Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 size-4 text-slate-500" />
                  <Textarea
                    id="shopAddress"
                    placeholder="Enter complete address"
                    value={formData.shopAddress}
                    onChange={handleChange}
                    required
                    className="pl-10 bg-slate-900/50 border-slate-700 min-h-[100px]"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          <div className="space-y-8">
            <GlassCard className="p-8 space-y-6 border-slate-800/50">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-4">
                <FileText className="text-blue-500 size-5" />
                Legal Documents
              </h2>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gstNumber" className="text-slate-300">GST Number</Label>
                  <Input
                    id="gstNumber"
                    placeholder="22AAAAA0000A1Z5"
                    value={formData.gstNumber}
                    onChange={handleChange}
                    required
                    className="bg-slate-900/50 border-slate-700"
                  />
                </div>

                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber" className="text-slate-300">Drug License Number</Label>
                    <Input
                      id="licenseNumber"
                      placeholder="DL/XXXX/2024"
                      value={formData.licenseNumber}
                      onChange={handleChange}
                      required
                      className="bg-slate-900/50 border-slate-700"
                    />
                  </div>


                <div className="grid grid-cols-1 gap-4 mt-6">
                  <div className="space-y-2">
                    <Label className="text-slate-300">Medical License Photo</Label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer hover:border-blue-500/50 hover:bg-slate-900/50 transition-all">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {files.licensePhoto ? (
                          <div className="flex items-center gap-2 text-blue-400">
                            <CheckCircle className="size-5" />
                            <span className="text-sm font-medium">{files.licensePhoto.name}</span>
                          </div>
                        ) : (
                          <>
                            <UploadCloud className="size-8 text-slate-500 mb-2" />
                            <p className="text-xs text-slate-400">Click to upload license</p>
                          </>
                        )}
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'licensePhoto')} />
                    </label>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-300">GST Certificate Photo</Label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer hover:border-blue-500/50 hover:bg-slate-900/50 transition-all">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {files.gstCertificatePhoto ? (
                          <div className="flex items-center gap-2 text-blue-400">
                            <CheckCircle className="size-5" />
                            <span className="text-sm font-medium">{files.gstCertificatePhoto.name}</span>
                          </div>
                        ) : (
                          <>
                            <UploadCloud className="size-8 text-slate-500 mb-2" />
                            <p className="text-xs text-slate-400">Click to upload GST cert</p>
                          </>
                        )}
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'gstCertificatePhoto')} />
                    </label>
                  </div>
                </div>
              </div>
            </GlassCard>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-8 rounded-2xl shadow-[0_0_30px_rgba(37,99,235,0.3)] text-lg"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-3">
                  <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting Registration...
                </div>
              ) : (
                'Submit for Approval'
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
