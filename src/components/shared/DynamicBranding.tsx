'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';

export function DynamicBranding() {
  const [siteName, setSiteName] = useState('MedPharma');
  const [favicon, setFavicon] = useState('');

  useEffect(() => {
    const settingsRef = ref(db, 'settings');
    const unsubscribe = onValue(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        
        // Update document title
        if (data.siteName) {
          setSiteName(data.siteName);
          document.title = `${data.siteName} - Premium B2B Medical Supply`;
        }

        // Update favicon
        if (data.faviconURL) {
          setFavicon(data.faviconURL);
          let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.getElementsByTagName('head')[0].appendChild(link);
          }
          link.href = data.faviconURL;
        }

        // Update CSS variables for colors
        if (data.primaryColor) {
          document.documentElement.style.setProperty('--primary-color', data.primaryColor);
        }
        if (data.secondaryColor) {
          document.documentElement.style.setProperty('--secondary-color', data.secondaryColor);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  return null;
}
