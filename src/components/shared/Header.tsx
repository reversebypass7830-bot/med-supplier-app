'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, Bell, User as UserIcon, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

import { NotificationBell } from './NotificationBell';

export function Header({ toggleSidebar }: { toggleSidebar: () => void }) {
  const { profile, user, signOut } = useAuth();
  const [branding, setBranding] = useState({ siteName: 'MedPharma', logoURL: '' });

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

  return (
    <header className="fixed top-0 right-0 left-0 z-[60] h-16 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50 px-4 md:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleSidebar}
          className="hover:bg-slate-900 rounded-lg h-9 w-9"
        >
          <Menu className="text-slate-100 size-5" />
        </Button>
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <div className="size-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20 overflow-hidden">
             {branding.logoURL ? (
               <img src={branding.logoURL} alt="" className="w-full h-full object-contain p-1" />
             ) : (
               <span className="font-bold text-white text-lg">{branding.siteName.charAt(0)}</span>
             )}
          </div>
          <h1 className="text-xl font-bold tracking-tight hidden sm:block">
            {branding.siteName}
          </h1>
        </motion.div>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full border border-slate-800 hover:border-blue-500/50 transition-all p-0 overflow-hidden">
                <Avatar className="h-full w-full">
                  <AvatarImage src={profile?.profilePhoto || user?.photoURL || ''} alt={profile?.name || profile?.ownerName || 'User'} />
                  <AvatarFallback className="bg-slate-900 text-slate-300 font-bold text-xs">
                    {(profile?.name || profile?.ownerName)?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-slate-900 border-slate-800 text-slate-200 p-1.5 rounded-xl shadow-2xl" align="end" forceMount>
              <DropdownMenuLabel className="font-normal px-3 py-2.5">
                <div className="flex flex-col space-y-0.5">
                  <p className="text-sm font-bold text-white leading-none">{profile?.name || profile?.ownerName || 'User'}</p>
                  <p className="text-[10px] font-medium text-slate-500">{user?.email}</p>
                  {profile?.role === 'admin' && (
                    <span className="mt-2 inline-flex w-fit px-2 py-0.5 rounded-md text-[8px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest">
                      ADMIN
                    </span>
                  )}
                </div>
              </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-800" />
            <Link href={profile?.role === 'admin' ? '/admin-dashboard/profile' : '/user-dashboard/profile'}>
              <DropdownMenuItem className="focus:bg-blue-600/10 focus:text-blue-400 cursor-pointer rounded-lg py-2.5 font-semibold text-sm">
                <UserIcon className="mr-2 h-4 w-4" />
                <span>My Profile</span>
              </DropdownMenuItem>
            </Link>
            <Link href={profile?.role === 'admin' ? '/admin-dashboard/settings' : '/user-dashboard/profile?tab=security'}>
              <DropdownMenuItem className="focus:bg-blue-600/10 focus:text-blue-400 cursor-pointer rounded-lg py-2.5 font-semibold text-sm">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator className="bg-slate-800" />
            <DropdownMenuItem 
              onClick={signOut}
              className="focus:bg-rose-500/10 focus:text-rose-400 cursor-pointer text-rose-400 rounded-lg py-2.5 font-bold text-sm"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
