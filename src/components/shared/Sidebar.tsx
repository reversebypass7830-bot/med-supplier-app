'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  BarChart3, 
  Settings, 
  LogOut, 
  Bell,
  Menu,
  X,
  FileText,
  User as UserIcon,
  ShieldCheck,
  Trophy,
  Palette
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const adminLinks = [
  { href: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin-dashboard/users?filter=pending', label: 'Requests', icon: ShieldCheck },
  { href: '/admin-dashboard/products', label: 'Inventory', icon: Package },
  { href: '/admin-dashboard/users', label: 'Customers', icon: Users },
  { href: '/admin-dashboard/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin-dashboard/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/admin-dashboard/settings', label: 'Settings', icon: Settings },
];

const userLinks = [
  { href: '/user-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/user-dashboard/products', label: 'Shop', icon: ShoppingCart },
  { href: '/user-dashboard/cart', label: 'Cart', icon: ShoppingCart },
  { href: '/user-dashboard/orders', label: 'My Orders', icon: FileText },
  { href: '/user-dashboard/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/user-dashboard/profile', label: 'Profile', icon: UserIcon },
];

export function Sidebar({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile, signOut } = useAuth();

  const links = profile?.role === 'admin' ? adminLinks : userLinks;
  const currentPathWithQuery = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggle}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

        <motion.aside
          initial={false}
          animate={{ 
            x: isOpen ? 0 : -320,
            opacity: isOpen ? 1 : 0
          }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className={cn(
            "fixed top-0 left-0 z-50 h-screen w-64 bg-slate-950 border-r border-slate-800/50 pt-16 flex flex-col"
          )}
        >
        <div className="px-4 py-6 space-y-1 flex-1 overflow-y-auto no-scrollbar">
          {links.map((link) => {
            const isActive = currentPathWithQuery === link.href || (pathname === link.href.split('?')[0] && !link.href.includes('?'));
            
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  if (window.innerWidth < 1024) toggle();
                }}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all group relative",
                  isActive 
                    ? "bg-blue-600/10 text-blue-400 font-bold shadow-[inset_0_0_15px_rgba(59,130,246,0.05)]" 
                    : "text-slate-500 hover:text-white hover:bg-slate-900/40"
                )}
              >
                <link.icon size={20} className={cn(
                  "transition-all duration-300",
                  isActive ? "text-blue-400" : "group-hover:text-blue-400"
                )} />
                <span className="text-sm tracking-tight">{link.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-6 bg-blue-500 rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800/50">
          <button
            onClick={signOut}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all font-bold text-sm group"
          >
            <LogOut size={20} className="group-hover:scale-105 transition-transform" />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}
