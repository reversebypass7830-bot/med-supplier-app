'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { 
  User, 
  Shield, 
  Bell, 
  FileText, 
  Lock, 
  Smartphone, 
  Settings, 
  Mail, 
  Phone, 
  Building2, 
  Calendar, 
  Camera,
  Trash2,
  LogOut,
  CheckCircle2,
  XCircle,
  Eye,
  Download,
  Save,
  Key
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { ref, update, onValue, set, remove } from 'firebase/database';
import { db, auth as firebaseAuth } from '@/lib/firebase';
import { updatePassword, updateEmail, deleteUser, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { useRouter, useSearchParams } from 'next/navigation';
import { sanitizeInput, validateFile, cn } from '@/lib/utils';

type Tab = 'profile' | 'security' | 'notifications' | 'documents';

export function ProfileSettings() {
  const { profile, user, signOut } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialTab = (searchParams.get('tab') as Tab) || 'profile';
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  
  // Security states
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfileData({ ...profile });
    }
  }, [profile]);

  const handleUpdateProfile = async () => {
    if (!user || !profileData) return;
    setLoading(true);
    try {
      await update(ref(db, `users/${user.uid}`), {
        name: sanitizeInput(profileData.name || profileData.ownerName),
        phone: sanitizeInput(profileData.phone),
        shopAddress: sanitizeInput(profileData.shopAddress),
        medicalStoreName: sanitizeInput(profileData.medicalStoreName),
        gstNumber: sanitizeInput(profileData.gstNumber),
        licenseNumber: sanitizeInput(profileData.licenseNumber || profileData.drugLicenseNumber),
      });
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    const validation = validateFile(file, { maxSizeMB: 2, allowedTypes: ['image/jpeg', 'image/png', 'image/webp'] });
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    
    setLoading(true);
    const toastId = toast.loading('Uploading photo...');
    try {
      const url = await uploadToCloudinary(file);
      await update(ref(db, `users/${user.uid}`), {
        profilePhoto: url
      });
      toast.success('Profile photo updated', { id: toastId });
    } catch (error) {
      toast.error('Failed to upload photo', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user || !user.email) return;
    if (passwords.new !== passwords.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, passwords.current);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, passwords.new);
      toast.success('Password updated successfully');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || !user.email) return;
    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, passwords.current);
      await reauthenticateWithCredential(user, credential);
      await remove(ref(db, `users/${user.uid}`));
      await deleteUser(user);
      toast.success('Account deleted successfully');
      router.push('/login');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete account');
    } finally {
      setLoading(false);
      setIsDeleting(false);
    }
  };

  const toggle2FA = async (enabled: boolean) => {
    if (!user) return;
    try {
      await update(ref(db, `users/${user.uid}`), {
        twoFactorEnabled: enabled
      });
      toast.success(`2FA ${enabled ? 'enabled' : 'disabled'}`);
    } catch (error) {
      toast.error('Failed to update 2FA settings');
    }
  };

  const updateNotificationSettings = async (key: string, value: boolean) => {
    if (!user) return;
    try {
      await update(ref(db, `users/${user.uid}/notificationSettings`), {
        [key]: value
      });
      toast.success('Settings updated');
    } catch (error) {
      toast.error('Failed to update notification settings');
    }
  };

  if (!profileData) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Header Profile Section */}
      <GlassCard className="p-6 border-slate-800/40">
        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          <div className="relative group shrink-0">
            <Avatar className="size-24 border-2 border-slate-800">
               <AvatarImage src={profileData.profilePhoto || user?.photoURL || ''} alt={profileData.name || profileData.ownerName} />
               <AvatarFallback className="bg-slate-900 text-2xl font-bold text-white">
                  {(profileData.name || profileData.ownerName)?.[0]}
               </AvatarFallback>
            </Avatar>
            <label className="absolute bottom-0 right-0 size-8 rounded-full bg-blue-600 border-2 border-slate-950 flex items-center justify-center cursor-pointer hover:bg-blue-500 transition-colors shadow-lg">
              <Camera className="size-4 text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={loading} />
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2 justify-center md:justify-start">
              <h1 className="text-2xl font-bold text-white tracking-tight">{profileData.name || profileData.ownerName}</h1>
              <Badge className={cn(
                "px-2 py-0.5 font-bold rounded-md uppercase text-[9px]",
                profileData.status === 'approved' ? "bg-green-500/10 text-green-500 border-green-500/20" : 
                profileData.status === 'rejected' ? "bg-red-500/10 text-red-500 border-red-500/20" : 
                "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
              )}>
                {profileData.status}
              </Badge>
              {profileData.role === 'admin' && (
                <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 px-2 py-0.5 font-bold rounded-md uppercase text-[9px]">
                  Administrator
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-400 text-xs font-medium">
              <p className="flex items-center gap-1.5"><Mail className="size-3.5 text-blue-500" /> {user?.email}</p>
              <p className="flex items-center gap-1.5"><Phone className="size-3.5 text-blue-500" /> {profileData.phone}</p>
              <p className="flex items-center gap-1.5"><Building2 className="size-3.5 text-blue-500" /> {profileData.medicalStoreName}</p>
            </div>
          </div>
          <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto">
             <Button 
               onClick={() => setIsEditing(!isEditing)}
               variant={isEditing ? "outline" : "default"}
               className={cn(
                 "flex-1 md:w-40 py-2.5 rounded-xl font-bold text-sm transition-all",
                 !isEditing ? "bg-blue-600 hover:bg-blue-500 text-white" : "border-slate-800"
               )}
             >
               {isEditing ? <XCircle className="size-4 mr-2" /> : <Settings className="size-4 mr-2" />}
               {isEditing ? 'Cancel' : 'Edit Profile'}
             </Button>
             <Button 
               variant="outline" 
               onClick={signOut}
               className="flex-1 md:w-40 border-slate-800 hover:bg-rose-500/5 hover:text-rose-400 hover:border-rose-500/20 py-2.5 rounded-xl font-bold text-sm transition-all"
             >
               <LogOut className="size-4 mr-2" />
               Logout
             </Button>
          </div>
        </div>
      </GlassCard>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-slate-900/40 border border-slate-800/50 rounded-xl no-scrollbar">
        {[
          { id: 'profile', icon: User, label: 'Profile' },
          { id: 'security', icon: Shield, label: 'Security' },
          { id: 'notifications', icon: Bell, label: 'Alerts' },
          { id: 'documents', icon: FileText, label: 'Legal' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all shrink-0",
              activeTab === tab.id 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/10" 
                : "text-slate-500 hover:text-white hover:bg-slate-800"
            )}
          >
            <tab.icon className="size-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.15 }}
        >
            {activeTab === 'profile' && (
              <GlassCard className="p-6 border-slate-800/40">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <User className="text-blue-500" size={18} />
                      Personal Information
                    </h3>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address (Read Only)</label>
                          <Input 
                            value={user?.email || ''} 
                            readOnly
                            className="bg-slate-950/40 border-slate-800 py-2.5 rounded-lg text-slate-500 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                          <Input 
                            value={profileData.name || profileData.ownerName} 
                            readOnly={!isEditing}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg focus:border-blue-500 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                          <Input 
                            value={profileData.phone} 
                            readOnly={!isEditing}
                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                            className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg focus:border-blue-500 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Shop Address</label>
                          <textarea 
                            value={profileData.shopAddress} 
                            readOnly={!isEditing}
                            onChange={(e) => setProfileData({ ...profileData, shopAddress: e.target.value })}
                            className="w-full bg-slate-950/20 border border-slate-800 rounded-lg p-3 min-h-[100px] focus:outline-none focus:border-blue-500 text-sm transition-all"
                          />
                        </div>
                      </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Building2 className="text-blue-500" size={18} />
                      Business Details
                    </h3>
                    <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Medical Store Name</label>
                          <Input 
                            value={profileData.medicalStoreName} 
                            readOnly={!isEditing}
                            onChange={(e) => setProfileData({ ...profileData, medicalStoreName: e.target.value })}
                            className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg focus:border-blue-500 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">GST Number</label>
                          <Input 
                            value={profileData.gstNumber} 
                            readOnly={!isEditing}
                            onChange={(e) => setProfileData({ ...profileData, gstNumber: e.target.value })}
                            className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg focus:border-blue-500 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Drug License</label>
                          <Input 
                            value={profileData.licenseNumber || profileData.drugLicenseNumber} 
                            readOnly={!isEditing}
                            onChange={(e) => setProfileData({ ...profileData, licenseNumber: e.target.value })}
                            className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg focus:border-blue-500 text-sm"
                          />
                        </div>
                        <div className="pt-2">
                          <InfoBox label="Account Created" value={new Date(profileData.createdAt).toLocaleDateString()} icon={<Calendar />} />
                        </div>
                    </div>
                  </div>
                </div>

              {isEditing && (
                <div className="mt-8 flex justify-end">
                  <Button 
                    onClick={handleUpdateProfile}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-600/10 text-sm"
                  >
                    <Save className="size-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              )}
            </GlassCard>
          )}

          {activeTab === 'security' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard className="p-6 border-slate-800/40 space-y-6">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lock className="text-blue-500" size={18} />
                  Change Password
                </h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Password</label>
                    <Input 
                      type="password"
                      value={passwords.current}
                      onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                      className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">New Password</label>
                    <Input 
                      type="password"
                      value={passwords.new}
                      onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                      className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Confirm Password</label>
                    <Input 
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                      className="bg-slate-950/20 border-slate-800 py-2.5 rounded-lg text-sm"
                    />
                  </div>
                  <Button 
                    onClick={handleChangePassword}
                    disabled={loading || !passwords.current || !passwords.new}
                    className="w-full bg-slate-900 border border-slate-800 hover:bg-blue-600 hover:border-blue-500 transition-all py-2.5 rounded-xl font-bold text-sm mt-2"
                  >
                    <Key className="size-3.5 mr-2" />
                    Update Password
                  </Button>
                </div>
              </GlassCard>

              <div className="space-y-6">
                <GlassCard className="p-6 border-slate-800/40 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Smartphone className="text-blue-500" size={18} />
                        2-Factor Auth
                      </h3>
                      <p className="text-[10px] text-slate-500">Enable extra security</p>
                    </div>
                    <Switch 
                      checked={profileData.twoFactorEnabled}
                      onCheckedChange={toggle2FA}
                    />
                  </div>
                  <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 flex items-start gap-3">
                    <Shield className="size-4 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Verification required for login attempts from new devices.
                    </p>
                  </div>
                </GlassCard>

                <GlassCard className="p-6 border-slate-800/40 border-rose-500/10 bg-rose-500/5">
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-rose-500 flex items-center gap-2">
                      <Trash2 size={18} />
                      Danger Zone
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">Permanently delete your account and data.</p>
                    
                    {!isDeleting ? (
                      <Button 
                        variant="destructive"
                        onClick={() => setIsDeleting(true)}
                        className="w-full py-2.5 rounded-xl font-bold bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 text-xs"
                      >
                        Delete Account
                      </Button>
                    ) : (
                      <div className="space-y-3 animate-in fade-in slide-in-from-top-1">
                        <Input 
                          type="password"
                          placeholder="Current password"
                          value={passwords.current}
                          onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                          className="bg-slate-950 border-rose-500/20 py-2.5 rounded-lg text-xs"
                        />
                        <div className="flex gap-2">
                          <Button 
                            className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 font-bold text-xs"
                            onClick={handleDeleteAccount}
                            disabled={loading || !passwords.current}
                          >
                            Confirm
                          </Button>
                          <Button 
                            variant="outline"
                            className="flex-1 py-2 border-slate-800 font-bold text-xs"
                            onClick={() => setIsDeleting(false)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </GlassCard>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <GlassCard className="p-6 border-slate-800/40">
              <div className="space-y-6 max-w-2xl">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Bell className="text-blue-500" size={18} />
                    Notifications
                  </h3>
                  <p className="text-[10px] text-slate-500">Manage your supply chain alerts</p>
                </div>

                <div className="space-y-2">
                  <NotificationToggle 
                    label="Order Updates"
                    desc="Notifications for order approvals and rejections"
                    enabled={profileData.notificationSettings?.orders !== false}
                    onToggle={(v) => updateNotificationSettings('orders', v)}
                  />
                  <NotificationToggle 
                    label="Delivery Tracking"
                    desc="Real-time tracking and delivery updates"
                    enabled={profileData.notificationSettings?.delivery !== false}
                    onToggle={(v) => updateNotificationSettings('delivery', v)}
                  />
                  <NotificationToggle 
                    label="Security Alerts"
                    desc="Critical notifications about account access"
                    enabled={profileData.notificationSettings?.security !== false}
                    onToggle={(v) => updateNotificationSettings('security', v)}
                  />
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex items-center gap-4">
                  <Smartphone className="size-8 text-indigo-400 shrink-0" />
                  <div className="flex-1 space-y-0.5">
                    <p className="text-xs font-bold text-white">Push Notifications Active</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">Firebase Cloud Messaging is connected.</p>
                  </div>
                  <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-[9px]">Connected</Badge>
                </div>
              </div>
            </GlassCard>
          )}

          {activeTab === 'documents' && (
            <GlassCard className="p-6 border-slate-800/40">
              <div className="space-y-6">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <FileText className="text-blue-500" size={18} />
                    Verification Documents
                  </h3>
                  <p className="text-[10px] text-slate-500">Legal medical supply credentials</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <DocCard 
                      label="Drug License"
                      id={profileData.licenseNumber || profileData.drugLicenseNumber}
                      url={profileData.documents?.licensePhoto}
                    />
                  <DocCard 
                    label="GST Registration"
                    id={profileData.gstNumber}
                    url={profileData.documents?.gstCertificatePhoto}
                  />
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex items-start gap-3 max-w-3xl">
                  <Shield className="size-5 text-blue-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">Secure Storage</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      All documents are encrypted and only visible to you and verified admins.
                    </p>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}
        </motion.div>
      </AnimatePresence>
      
      {/* Floating Save Button for Mobile */}
      {isEditing && (
        <div className="fixed bottom-6 inset-x-4 md:hidden z-50">
          <Button 
            onClick={handleUpdateProfile}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold shadow-2xl shadow-blue-600/30 text-sm"
          >
            <Save className="size-4 mr-2" />
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}

function InfoBox({ label, value, icon }: any) {
  return (
    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center gap-3">
      <div className="size-8 rounded-lg bg-slate-900 flex items-center justify-center text-slate-500 shrink-0">
        {React.cloneElement(icon, { size: 16 })}
      </div>
      <div className="space-y-0.5 overflow-hidden">
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <p className="text-xs font-bold text-white truncate">{value || 'N/A'}</p>
      </div>
    </div>
  );
}

function NotificationToggle({ label, desc, enabled, onToggle }: any) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/20 border border-slate-800 hover:border-slate-700 transition-all">
      <div className="space-y-0.5 pr-4">
        <p className="text-sm font-bold text-white">{label}</p>
        <p className="text-[10px] text-slate-500 leading-relaxed">{desc}</p>
      </div>
      <Switch checked={enabled} onCheckedChange={onToggle} />
    </div>
  );
}

function DocCard({ label, id, url }: any) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 font-mono text-[9px] px-1.5">{id}</Badge>
      </div>
      <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-800 bg-slate-950 group">
        {url ? (
          <img src={url} alt={label} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-700 text-[10px]">No Preview</div>
        )}
        <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex gap-2">
             <Button size="icon" className="size-8 rounded-lg bg-blue-600 hover:bg-blue-500" asChild>
               <a href={url} target="_blank" rel="noopener noreferrer">
                 <Eye size={16} className="text-white" />
               </a>
             </Button>
             <Button size="icon" className="size-8 rounded-lg bg-slate-800 hover:bg-slate-700" onClick={() => {
                if (!url) return;
                window.open(url, '_blank');
             }}>
               <Download size={16} className="text-white" />
             </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
