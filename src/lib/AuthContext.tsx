"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  User, 
  signOut as firebaseSignOut 
} from "firebase/auth";
import { ref, onValue, push, set, serverTimestamp } from "firebase/database";
import { auth, db } from "./firebase";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { GlobalLoading } from "@/components/ui/GlobalLoading";
import { MissingDataModal } from "@/components/auth/MissingDataModal";

interface UserProfile {
  uid?: string;
  role: 'admin' | 'user';
  status: 'pending' | 'approved' | 'rejected' | 'banned';
  medicalStoreName?: string;
  ownerName?: string;
  gstNumber?: string;
  drugLicenseNumber?: string;
  shopAddress?: string;
  phone?: string;
  documents?: {
    licensePhoto?: string;
    gstCertificatePhoto?: string;
  };
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        const userRef = ref(db, `users/${firebaseUser.uid}`);
        onValue(userRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            setProfile({ uid: firebaseUser.uid, ...data });
          } else {
            setProfile(null);
          }
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

    // Route Guard Logic
    useEffect(() => {
      if (loading) return;

      const isAuthPage = pathname === '/login' || pathname === '/signup' || pathname === '/';
      const isPublicPage = isAuthPage || pathname === '/not-found' || pathname === '/403' || pathname === '/suspended' || pathname === '/unauthorized';
      
      if (!user) {
        if (!isPublicPage) {
          router.replace('/login');
        }
        return;
      }

      if (profile) {
        // 1. Check for Banned Status
        if (profile.status === 'banned') {
          if (pathname !== '/suspended') {
            router.replace('/suspended');
          }
          return;
        }

        // 2. Check for Pending Status
        if (profile.status === 'pending' && profile.role !== 'admin') {
          if (pathname !== '/user-dashboard/pending' && pathname !== '/user-dashboard/profile') {
            router.replace('/user-dashboard/pending');
          }
          return;
        }

        // 3. Role-Based Access Control
        if (pathname.startsWith('/admin-dashboard') && profile.role !== 'admin') {
          // Log security attempt
          const logId = push(ref(db, 'securityLogs')).key;
          if (logId) {
            set(ref(db, `securityLogs/${logId}`), {
              userId: user.uid,
              attemptedRoute: pathname,
              timestamp: serverTimestamp(),
              email: user.email,
              ownerName: profile.ownerName
            });
          }
          router.replace('/403');
          return;
        }

        if (pathname.startsWith('/user-dashboard') && profile.role === 'admin') {
          router.replace('/admin-dashboard');
          return;
        }

        // 4. Redirect Authenticated Users from Auth Pages
        if (isAuthPage) {
          if (profile.role === 'admin') {
            router.replace('/admin-dashboard');
          } else {
            router.replace('/user-dashboard');
          }
        }
      }
    }, [user, profile, loading, pathname, router]);

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
      }
      toast.success('Logged out successfully');
      router.push('/login');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return <GlobalLoading />;
  }

  const isMissingData = user && profile && profile.role !== 'admin' && (
    !profile.medicalStoreName || 
    (!profile.name && !profile.ownerName) || 
    !profile.phone || 
    !profile.gstNumber || 
    (!profile.licenseNumber && !profile.drugLicenseNumber)
  );

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut }}>
      {children}
      {isMissingData && (
        <MissingDataModal 
          isOpen={true} 
          profile={profile} 
          uid={user.uid} 
        />
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
