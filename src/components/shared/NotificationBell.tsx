'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, update, remove } from 'firebase/database';
import { useAuth } from '@/lib/AuthContext';
import { Bell, BellOff, Check, Trash2, Clock } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuLabel, 
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

export function NotificationBell() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    const notifRef = ref(db, `notifications/${user.uid}`);
    const unsubscribe = onValue(notifRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, values]: [string, any]) => ({
          id,
          ...values,
        })).sort((a, b) => b.timestamp - a.timestamp);
        setNotifications(list);
      } else {
        setNotifications([]);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = async () => {
    if (!user) return;
    const updates: any = {};
    notifications.forEach(n => {
      if (!n.read) updates[`notifications/${user.uid}/${n.id}/read`] = true;
    });
    await update(ref(db), updates);
  };

  const deleteNotification = async (id: string) => {
    if (!user) return;
    await remove(ref(db, `notifications/${user.uid}/${id}`));
  };

  return (
    <DropdownMenu onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative text-slate-400 hover:text-blue-400 transition-colors h-10 w-10"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 size-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.6)]" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-slate-900 border-slate-800 p-0 overflow-hidden" align="end">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <DropdownMenuLabel className="p-0 font-bold text-white flex items-center gap-2">
            Notifications
            {unreadCount > 0 && <Badge className="bg-blue-600 h-5 px-1.5 text-[10px]">{unreadCount}</Badge>}
          </DropdownMenuLabel>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead} 
              className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Mark all as read
            </button>
          )}
        </div>

        <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
          <AnimatePresence initial={false}>
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-4 border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors group relative ${!n.read ? 'bg-blue-600/5' : ''}`}
                >
                  <div className="flex gap-3">
                    <div className={`mt-1 size-8 rounded-lg flex items-center justify-center shrink-0 ${!n.read ? 'bg-blue-600/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
                      {!n.read ? <Bell className="size-4" /> : <BellOff className="size-4" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className={`text-sm font-bold ${!n.read ? 'text-white' : 'text-slate-400'}`}>{n.title}</p>
                      <p className="text-xs text-slate-500 leading-relaxed">{n.body}</p>
                      <p className="text-[10px] text-slate-600 font-medium flex items-center gap-1">
                        <Clock className="size-2.5" />
                        {new Date(n.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteNotification(n.id)}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all text-slate-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="py-12 text-center text-slate-600 space-y-3">
                <BellOff className="size-10 mx-auto opacity-20" />
                <p className="text-sm italic">All caught up!</p>
              </div>
            )}
          </AnimatePresence>
        </div>
        
        {notifications.length > 5 && (
          <div className="p-2 border-t border-slate-800 text-center">
             <Button variant="ghost" size="sm" className="w-full text-xs text-slate-500 hover:text-blue-400">View All Notifications</Button>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
