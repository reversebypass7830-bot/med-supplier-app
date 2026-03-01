'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { ref, onValue, set, update, get } from 'firebase/database';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { 
  Settings, 
  FileText, 
  Shield, 
  Phone, 
  Mail, 
  MessageSquare, 
  Save, 
  History, 
  Link as LinkIcon,
  RefreshCcw,
  CheckCircle2,
  Trophy,
  Palette,
  Eye,
  XCircle,
  Image as ImageIcon,
  CreditCard,
  QrCode,
  Zap,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');

export default function AdminSettingsPage() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [settings, setSettings] = useState({
    termsAndConditions: '',
    privacyPolicy: '',
    whatsappNumber: '',
    whatsappLink: '',
    telegramLink: '',
    businessEmail: '',
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    // Leaderboard Settings
    leaderboardEnabled: true,
    rankingPeriod: 'lifetime',
    rankingCriteria: 'balanced',
    excludedUsers: [] as string[],
    // Branding Settings
    siteName: 'MedPharma',
    logoURL: '',
    faviconURL: '',
    primaryColor: '#3b82f6',
    secondaryColor: '#6366f1',
    // Payment Settings
    upiId: '',
    upiQrUrl: '',
    instantPaymentDefault: true,
  });

  const [allUsers, setAllUsers] = useState<any[]>([]);

  useEffect(() => {
    const settingsRef = ref(db, 'settings');
    const unsubscribe = onValue(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setSettings(prev => ({ ...prev, ...data }));
      }
    });

    const usersRef = ref(db, 'users');
    get(usersRef).then(snapshot => {
      if (snapshot.exists()) {
        const users = Object.entries(snapshot.val())
          .map(([uid, val]: [string, any]) => ({ uid, ...val }))
          .filter(u => u.role === 'user');
        setAllUsers(users);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const updatedSettings = {
        ...settings,
        lastUpdated: new Date().toISOString()
      };
      await set(ref(db, 'settings'), updatedSettings);
      
      if (typeof window !== 'undefined') {
        document.documentElement.style.setProperty('--primary-color', settings.primaryColor);
        document.documentElement.style.setProperty('--secondary-color', settings.secondaryColor);
      }

      toast.success('System settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploadingQr(true);
    try {
      const file = e.target.files[0];
      const url = await uploadToCloudinary(file);
      setSettings(prev => ({ ...prev, upiQrUrl: url }));
      toast.success('UPI QR Code uploaded. Save changes to finalize.');
    } catch (error) {
      toast.error('Failed to upload QR code');
    } finally {
      setUploadingQr(false);
    }
  };

  if (profile?.role !== 'admin') return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-4">
            <Settings className="size-10 text-blue-500" />
            System Control Panel
          </h1>
          <p className="text-slate-400 mt-2 font-medium">Manage platform configuration, branding, and payments.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 text-white font-black py-7 px-10 rounded-2xl shadow-xl shadow-blue-600/20 italic group"
        >
          <Save className="size-5 mr-3 group-hover:scale-110 transition-transform" />
          {loading ? 'Processing...' : 'Save All Changes'}
        </Button>
      </div>

      <Tabs defaultValue="legal" className="space-y-8">
        <TabsList className="bg-slate-900/50 border border-slate-800 p-1.5 rounded-2xl h-auto flex flex-wrap gap-2">
          <TabsTrigger value="legal" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 rounded-xl font-bold italic transition-all">
            <FileText className="size-4 mr-2" /> Legal
          </TabsTrigger>
          <TabsTrigger value="branding" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 rounded-xl font-bold italic transition-all">
            <Palette className="size-4 mr-2" /> Branding
          </TabsTrigger>
          <TabsTrigger value="payments" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 rounded-xl font-bold italic transition-all">
            <CreditCard className="size-4 mr-2" /> Payments
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 rounded-xl font-bold italic transition-all">
            <Trophy className="size-4 mr-2" /> Leaderboard
          </TabsTrigger>
          <TabsTrigger value="contact" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 rounded-xl font-bold italic transition-all">
            <Phone className="size-4 mr-2" /> Contact
          </TabsTrigger>
          <TabsTrigger value="version" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 rounded-xl font-bold italic transition-all">
            <History className="size-4 mr-2" /> Version
          </TabsTrigger>
        </TabsList>

        <TabsContent value="legal" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <GlassCard className="p-8 border-slate-800/50 flex flex-col h-full">
              <h3 className="text-xl font-bold text-white flex items-center gap-3 mb-6 italic">
                <Shield className="text-blue-500" /> Terms & Conditions
              </h3>
              <textarea 
                value={settings.termsAndConditions}
                onChange={(e) => setSettings({...settings, termsAndConditions: e.target.value})}
                className="flex-1 min-h-[400px] w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-6 text-slate-300 focus:outline-none focus:border-blue-500 transition-all font-medium leading-relaxed resize-none"
              />
            </GlassCard>
            <GlassCard className="p-8 border-slate-800/50 flex flex-col h-full">
              <h3 className="text-xl font-bold text-white flex items-center gap-3 mb-6 italic">
                <FileText className="text-blue-500" /> Privacy Policy
              </h3>
              <textarea 
                value={settings.privacyPolicy}
                onChange={(e) => setSettings({...settings, privacyPolicy: e.target.value})}
                className="flex-1 min-h-[400px] w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-6 text-slate-300 focus:outline-none focus:border-blue-500 transition-all font-medium leading-relaxed resize-none"
              />
            </GlassCard>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <GlassCard className="p-8 border-slate-800/50 space-y-8">
              <h3 className="text-xl font-bold text-white flex items-center gap-3 italic">
                <CreditCard className="text-blue-500" /> Global UPI Config
              </h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Merchant UPI ID</Label>
                  <Input 
                    value={settings.upiId}
                    onChange={e => setSettings({...settings, upiId: e.target.value})}
                    placeholder="merchant@upi"
                    className="bg-slate-950/50 border-slate-800 py-6 rounded-xl font-bold italic"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Payment QR Code</Label>
                  <div className="flex gap-4 items-center">
                    <label className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3 bg-slate-950/50 border border-slate-800 p-4 rounded-xl hover:border-blue-500 transition-all">
                        <QrCode className="size-5 text-blue-500" />
                        <span className="text-xs font-bold text-slate-400 italic">
                          {uploadingQr ? 'Uploading...' : settings.upiQrUrl ? 'Change QR' : 'Upload QR'}
                        </span>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleQrUpload} />
                    </label>
                    {settings.upiQrUrl && (
                      <div className="size-16 rounded-xl bg-white p-1 border border-slate-800 overflow-hidden shrink-0">
                        <img src={settings.upiQrUrl} className="w-full h-full object-contain" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-white uppercase tracking-widest italic flex items-center gap-2">
                      <Zap className="size-4 text-blue-500" /> Global Instant Pay
                    </p>
                    <p className="text-[10px] text-slate-500">Default for all new users</p>
                  </div>
                  <Switch 
                    checked={settings.instantPaymentDefault}
                    onCheckedChange={(val) => setSettings({...settings, instantPaymentDefault: val})}
                  />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="lg:col-span-2 p-8 border-slate-800/50">
              <h3 className="text-xl font-bold text-white mb-8 italic">Granular User Payment Controls</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto no-scrollbar pr-2">
                {allUsers.map((user) => (
                  <div key={user.uid} className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-12 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shrink-0">
                        {user.profilePhoto ? <img src={user.profilePhoto} className="w-full h-full object-cover" /> : <Building2 className="p-2 text-slate-700" />}
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-bold text-white truncate">{user.medicalStoreName}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase truncate">{user.ownerName}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[8px] font-black text-slate-600 uppercase italic">Instant Pay</span>
                      <Switch 
                        checked={user.instantPaymentEnabled !== undefined ? user.instantPaymentEnabled : settings.instantPaymentDefault}
                        onCheckedChange={async (val) => {
                          await update(ref(db, `users/${user.uid}`), { instantPaymentEnabled: val });
                          setAllUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, instantPaymentEnabled: val } : u));
                          toast.success('User policy updated');
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </TabsContent>

        <TabsContent value="branding" className="space-y-8">
          <GlassCard className="p-10 border-slate-800/50">
            <h3 className="text-2xl font-black text-white mb-8 italic flex items-center gap-3">
              <Palette className="text-blue-500" /> Visual Identity Protocol
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Site Nomenclature</Label>
                <Input value={settings.siteName} onChange={(e) => setSettings({...settings, siteName: e.target.value})} className="bg-slate-950/50 border-slate-800 py-6 font-bold italic" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Logo Vector Link</Label>
                <Input value={settings.logoURL} onChange={(e) => setSettings({...settings, logoURL: e.target.value})} className="bg-slate-950/50 border-slate-800 py-6 font-bold italic" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Favicon Asset</Label>
                <Input value={settings.faviconURL} onChange={(e) => setSettings({...settings, faviconURL: e.target.value})} className="bg-slate-950/50 border-slate-800 py-6 font-bold italic" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Primary Accent</Label>
                  <div className="flex gap-2">
                    <input type="color" value={settings.primaryColor} onChange={(e) => setSettings({...settings, primaryColor: e.target.value})} className="size-10 bg-transparent rounded cursor-pointer" />
                    <Input value={settings.primaryColor} onChange={(e) => setSettings({...settings, primaryColor: e.target.value})} className="bg-slate-950/50 border-slate-800 font-mono text-xs" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Secondary Accent</Label>
                  <div className="flex gap-2">
                    <input type="color" value={settings.secondaryColor} onChange={(e) => setSettings({...settings, secondaryColor: e.target.value})} className="size-10 bg-transparent rounded cursor-pointer" />
                    <Input value={settings.secondaryColor} onChange={(e) => setSettings({...settings, secondaryColor: e.target.value})} className="bg-slate-950/50 border-slate-800 font-mono text-xs" />
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-8">
          <GlassCard className="p-10 border-slate-800/50">
            <h3 className="text-2xl font-black text-white mb-8 italic flex items-center gap-3">
              <Trophy className="text-yellow-500" /> Competitive Rankings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">Enable Leaderboard</p>
                    <p className="text-xs text-slate-500 italic">Visible to all approved users</p>
                  </div>
                  <Switch checked={settings.leaderboardEnabled} onCheckedChange={(val) => setSettings({...settings, leaderboardEnabled: val})} />
                </div>
                <div className="space-y-3">
                  <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Ranking Horizon</Label>
                  <Select value={settings.rankingPeriod} onValueChange={(val) => setSettings({...settings, rankingPeriod: val})}>
                    <SelectTrigger className="bg-slate-950 border-slate-800 py-7 rounded-2xl font-bold italic">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800">
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="lifetime">Lifetime</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Exclusion List ({settings.excludedUsers?.length || 0})</Label>
                <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                  {allUsers.map(u => (
                    <div 
                      key={u.uid} 
                      onClick={() => {
                        const excluded = [...(settings.excludedUsers || [])];
                        const newExcluded = excluded.includes(u.uid) ? excluded.filter(id => id !== u.uid) : [...excluded, u.uid];
                        setSettings({...settings, excludedUsers: newExcluded});
                      }}
                      className={cn(
                        "p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all",
                        settings.excludedUsers?.includes(u.uid) ? "bg-red-500/10 border-red-500/30" : "bg-slate-900/50 border-slate-800"
                      )}
                    >
                      <span className="text-xs font-bold text-white italic">{u.medicalStoreName}</span>
                      {settings.excludedUsers?.includes(u.uid) ? <XCircle size={14} className="text-red-500" /> : <CheckCircle2 size={14} className="text-slate-700" />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>
        </TabsContent>

        <TabsContent value="contact" className="space-y-8">
           <GlassCard className="p-10 border-slate-800/50 max-w-4xl mx-auto">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
               <div className="space-y-2">
                 <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">WhatsApp Contact</Label>
                 <Input value={settings.whatsappNumber} onChange={e => setSettings({...settings, whatsappNumber: e.target.value})} className="bg-slate-950/50 border-slate-800 py-6" />
               </div>
               <div className="space-y-2">
                 <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Corporate Email</Label>
                 <Input value={settings.businessEmail} onChange={e => setSettings({...settings, businessEmail: e.target.value})} className="bg-slate-950/50 border-slate-800 py-6" />
               </div>
               <div className="space-y-2">
                 <Label className="text-xs font-black text-slate-500 uppercase tracking-widest">Telegram Gateway</Label>
                 <Input value={settings.telegramLink} onChange={e => setSettings({...settings, telegramLink: e.target.value})} className="bg-slate-950/50 border-slate-800 py-6" />
               </div>
             </div>
           </GlassCard>
        </TabsContent>

        <TabsContent value="version" className="space-y-8">
           <GlassCard className="p-16 border-slate-800/50 max-w-2xl mx-auto text-center space-y-8">
              <div className="size-24 rounded-[2rem] bg-blue-600 flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(37,99,235,0.4)]">
                 <RefreshCcw className="size-12 text-white" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">System Firmware</h3>
                <p className="text-slate-500 font-bold mt-2 uppercase tracking-widest text-xs">Proprietary Build v{settings.version}</p>
              </div>
              <Input 
                value={settings.version} 
                onChange={e => setSettings({...settings, version: e.target.value})} 
                className="max-w-[200px] mx-auto bg-slate-950 border-slate-800 text-center text-2xl font-black italic text-blue-500 py-8 rounded-2xl" 
              />
              <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">Last Deployment: {new Date(settings.lastUpdated).toLocaleString()}</p>
           </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
