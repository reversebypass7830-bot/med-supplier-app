'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { ref, get, onValue } from 'firebase/database';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogIn, Mail, ShieldAlert, Key, X, Clock, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { GoogleSignupModal } from '@/components/auth/GoogleSignupModal';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [branding, setBranding] = useState({ siteName: 'MedPharma', logoURL: '' });
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);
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

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast.error('Email required');
      return;
    }
    
    setIsResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast.success('Reset email sent');
      setShowForgotModal(false);
      setResetEmail('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userRef = ref(db, `users/${user.uid}`);
      const snapshot = await get(userRef);
      
      if (snapshot.exists()) {
        const profile = snapshot.val();
        if (profile.status === 'banned') {
          toast.error('Account Suspended');
          await auth.signOut();
          router.push('/suspended');
          return;
        }

        if (profile.status === 'pending') {
          setIsPendingApproval(true);
          return;
        }
      }

      toast.success('Logged in successfully');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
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
        const profile = snapshot.val();
        if (profile.status === 'banned') {
          toast.error('Account Suspended');
          await auth.signOut();
          router.push('/suspended');
          return;
        }
        
        if (profile.status === 'pending') {
          setIsPendingApproval(true);
        } else {
          toast.success('Logged in successfully');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Google login failed');
    }
  };

  if (isPendingApproval) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center space-y-8 relative z-10">
           <div className="size-24 rounded-[2rem] bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mx-auto animate-pulse">
              <Clock className="size-12 text-blue-500" />
           </div>
           <div className="space-y-3">
              <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase">Verification Pending</h1>
           </div>
           <p className="text-slate-400 font-medium leading-relaxed italic">
              Our administration is currently auditing your medical credentials. You will be granted access once verified.
           </p>
           <Button onClick={() => window.location.reload()} variant="outline" className="border-slate-800 text-slate-400 hover:text-white rounded-xl py-6 font-bold uppercase italic px-10">
              Refresh Status
           </Button>
           <button onClick={() => { auth.signOut(); setIsPendingApproval(false); }} className="block mx-auto text-[10px] font-black text-blue-500 uppercase tracking-widest italic hover:text-blue-400">
              Logout
           </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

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
              <span className="font-black text-white text-4xl italic">{branding.siteName.charAt(0)}</span>
            )}
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase mb-2">{branding.siteName}</h1>
          <p className="text-slate-500 font-bold tracking-[0.3em] uppercase text-[10px] italic">B2B PHARMACEUTICAL NETWORK</p>
        </div>

        <GlassCard className="p-10 border-slate-800/50 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />
          
            <form onSubmit={handleEmailLogin} className="space-y-8">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@pharmacy.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-slate-900/50 border-slate-800 py-8 rounded-2xl focus:border-blue-500 transition-all font-black italic text-xl h-20"
                />
              </div>
              <div className="space-y-3">
                  <div className="flex items-center justify-between ml-1">
                    <Label htmlFor="password" className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Password</Label>
                    <button 
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setShowForgotModal(true);
                      }}
                      className="text-[10px] font-black text-blue-500 hover:text-blue-400 transition-colors uppercase italic"
                    >
                      Forgot Password?
                    </button>
                  </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-slate-900/50 border-slate-800 py-8 rounded-2xl focus:border-blue-500 transition-all text-xl h-20"
                />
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
                      <>LOGIN <LogIn className="size-8 group-hover:translate-x-2 transition-transform" /></>
                    )}
                  </div>
                  {/* Ripple Effect Background Animation */}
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
              <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.3em]">
                <span className="bg-[#0b1120] px-6 text-slate-500 italic">Secure Social Access</span>
              </div>
            </div>

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button 
                  variant="outline" 
                  onClick={handleGoogleLogin}
                  className="w-full border-slate-800 bg-slate-900/30 hover:bg-slate-900 text-slate-300 py-10 rounded-2xl font-black italic group text-xl transition-all shadow-lg active:scale-95 border-2"
                >
                  <svg className="mr-4 h-8 w-8 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"/>
                    <path d="M12 8v8"/>
                    <path d="M8 12h8"/>
                  </svg>
                  LOGIN WITH GOOGLE
                </Button>
              </motion.div>

              <div className="mt-14 text-center space-y-6">
                <p className="text-slate-500 text-base font-black italic uppercase tracking-widest">
                  Don’t have an account?
                </p>
                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button asChild variant="outline" className="w-full border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white rounded-2xl py-10 font-black text-2xl italic transition-all shadow-xl shadow-blue-500/10 border-2">
                    <Link href="/signup">SIGN UP</Link>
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
            setIsPendingApproval(true);
            toast.success('Registration submitted');
          }}
        />

        {/* Forgot Password Modal */}
        <AnimatePresence>
          {showForgotModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#020617]/90 backdrop-blur-xl">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md"
              >
                <GlassCard className="p-10 border-slate-800 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                  <button 
                    onClick={() => setShowForgotModal(false)}
                    className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>

                  <div className="text-center mb-8">
                    <div className="size-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
                      <Key className="size-8 text-blue-500" />
                    </div>
                    <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Reset Password</h2>
                  </div>

                  <form onSubmit={handleForgotPassword} className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</Label>
                      <Input 
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="name@pharmacy.com"
                        className="bg-slate-900 border-slate-800 py-6 rounded-xl focus:border-blue-500 italic font-bold"
                        required
                      />
                    </div>
                    <Button 
                      type="submit"
                      disabled={isResetLoading}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-7 rounded-2xl italic uppercase tracking-widest"
                    >
                      {isResetLoading ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                  </form>
                </GlassCard>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <footer className="mt-12 text-center text-[10px] font-black text-slate-700 uppercase tracking-[0.5em] italic">
           MEDPHARMA CRYPTOGRAPHIC LOGIN
        </footer>
      </motion.div>
    </div>
  );
}
