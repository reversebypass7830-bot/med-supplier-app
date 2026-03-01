'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { ref, set, get, onValue } from 'firebase/database';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { GoogleSignupModal } from '@/components/auth/GoogleSignupModal';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [branding, setBranding] = useState({ siteName: 'MedPharma', logoURL: '' });
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  
  // Google Signup Modal State
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [isGoogleSignupOpen, setIsGoogleSignupOpen] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const settingsRef = ref(db, 'settings');
    onValue(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setBranding({
          siteName: data.siteName || 'MedPharma',
          logoURL: data.logoURL || ''
        });
      }
    });
  }, []);

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Redirect to registration to complete profile
      router.push('/registration');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userRef = ref(db, `users/${user.uid}`);
      const snapshot = await get(userRef);
      
        if (!snapshot.exists()) {
          setGoogleUser(user);
          setIsGoogleSignupOpen(true);
        } else {
          toast.info('Account already exists. Logging in.');
          const profile = snapshot.val();
          if (profile.role === 'admin') {
            router.push('/admin-dashboard');
          } else {
            router.push('/user-dashboard');
          }
        }
    } catch (error: any) {
      toast.error(error.message || 'Google signup failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center size-20 rounded-3xl bg-blue-600 shadow-[0_0_30px_rgba(37,99,235,0.4)] mb-6 overflow-hidden">
            {branding.logoURL ? (
              <img src={branding.logoURL} alt={branding.siteName} className="w-full h-full object-contain p-2" />
            ) : (
              <UserPlus className="text-white size-10" />
            )}
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase mb-2">{branding.siteName}</h1>
          <p className="text-slate-500 font-bold tracking-[0.3em] uppercase text-[10px] italic">ESTABLISH NEW NODE IDENTITY</p>
        </div>

        <GlassCard className="p-10 border-slate-800/50 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-2 h-24 bg-blue-500/20 blur-xl" />
           
              <form onSubmit={handleEmailSignup} className="space-y-8">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Official Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="pharmacy@store.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-slate-900/50 border-slate-800 py-8 rounded-2xl focus:border-blue-500 font-black italic text-xl h-20"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="password" name="password" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Minimum 8 complex characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-slate-900/50 border-slate-800 py-8 rounded-2xl focus:border-blue-500 text-xl h-20"
                  />
                </div>
                
                <div className="flex items-start gap-5 p-6 rounded-2xl bg-slate-900/50 border border-slate-800/50 group hover:border-blue-500/20 transition-all">
                  <input 
                    type="checkbox" 
                    id="terms" 
                    required 
                    className="mt-1 size-8 rounded-lg border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                  />
                  <Label htmlFor="terms" className="text-[11px] text-slate-500 font-bold leading-relaxed cursor-pointer select-none italic">
                    I accept the <Link href="/terms" className="text-blue-500 hover:text-blue-400 font-black underline underline-offset-4">Terms of Engagement</Link> and <Link href="/privacy" className="text-blue-500 hover:text-blue-400 font-black underline underline-offset-4">Privacy Protocols</Link>.
                  </Label>
                </div>

                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-10 rounded-2xl shadow-2xl shadow-blue-600/40 italic group relative overflow-hidden text-2xl"
                    disabled={isLoading}
                  >
                    <div className="relative z-10 flex items-center justify-center gap-4 tracking-widest uppercase">
                      {isLoading ? (
                        <div className="size-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>SIGN UP <ShieldCheck className="size-8 group-hover:scale-110 transition-transform" /></>
                      )}
                    </div>
                    {/* Ripple Effect Animation */}
                    <motion.div 
                      initial={{ scale: 0, opacity: 0.5 }}
                      whileHover={{ scale: 2, opacity: 0 }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="absolute inset-0 bg-white/20 rounded-full pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-white/10 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  </Button>
                </motion.div>
              </form>

            <div className="relative my-12">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800/50"></div>
              </div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em]">
                <span className="bg-[#0b1120] px-6 text-slate-500 italic">Rapid Onboarding</span>
              </div>
            </div>

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button 
                  variant="outline" 
                  onClick={handleGoogleSignup}
                  className="w-full border-slate-800 bg-slate-900/30 hover:bg-slate-900 text-slate-300 py-10 rounded-2xl font-black italic group text-xl transition-all shadow-lg active:scale-95 border-2"
                >
                  <svg className="mr-4 h-8 w-8 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"/>
                    <path d="M12 8v8"/>
                    <path d="M8 12h8"/>
                  </svg>
                  SIGN UP WITH GOOGLE
                </Button>
              </motion.div>

              <div className="mt-14 text-center space-y-6">
                <p className="text-slate-500 text-base font-black italic uppercase tracking-widest">
                  Already have an account?
                </p>
                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button asChild variant="outline" className="w-full border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white rounded-2xl py-10 font-black text-2xl italic transition-all shadow-xl shadow-blue-500/10 border-2">
                    <Link href="/login">LOGIN</Link>
                  </Button>
                </motion.div>
              </div>

        </GlassCard>
        
        <GoogleSignupModal 
          isOpen={isGoogleSignupOpen}
          onClose={() => setIsGoogleSignupOpen(false)}
          user={googleUser}
            onComplete={() => {
              setIsGoogleSignupOpen(false);
              router.push('/user-dashboard');
              toast.success('Registration submitted');
            }}
        />

        <footer className="mt-12 text-center text-[10px] font-black text-slate-700 uppercase tracking-[0.5em] italic">
           MEDPHARMA NETWORK ENROLLMENT
        </footer>
      </motion.div>
    </div>
  );
}
