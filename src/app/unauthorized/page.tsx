'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function UnauthorizedRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/403');
  }, [router]);

  return null;
}
