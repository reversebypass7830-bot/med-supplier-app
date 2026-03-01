"use client";

import { useAuth } from "@/lib/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export const ProtectedRoute = ({ 
  children, 
  requireAdmin = false 
}: { 
  children: React.ReactNode, 
  requireAdmin?: boolean 
}) => {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (profile) {
        if (requireAdmin && profile.role !== 'admin') {
          router.push("/dashboard");
        } else if (profile.status === 'pending' && pathname !== '/pending') {
          router.push("/pending");
        } else if (profile.status === 'rejected' && pathname !== '/rejected') {
          router.push("/rejected");
        }
      }
    }
  }, [user, profile, loading, router, requireAdmin, pathname]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) return null;

  if (profile) {
    if (requireAdmin && profile.role !== 'admin') return null;
    if (profile.status === 'pending' && pathname !== '/pending') return null;
    if (profile.status === 'rejected' && pathname !== '/rejected') return null;
  }

  return <>{children}</>;
};
