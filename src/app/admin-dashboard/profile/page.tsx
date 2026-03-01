'use client';

import React, { Suspense } from 'react';
import { ProfileSettings } from '@/components/profile/ProfileSettings';

export default function AdminProfilePage() {
  return (
    <div className="pt-8">
      <Suspense fallback={<div className="h-screen flex items-center justify-center text-slate-500 font-black italic animate-pulse">Initializing Admin Profile...</div>}>
        <ProfileSettings />
      </Suspense>
    </div>
  );
}
