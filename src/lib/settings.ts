import { db } from './firebase';
import { ref, get } from 'firebase/database';

export interface SiteSettings {
  siteName: string;
  logoURL: string;
  faviconURL: string;
  primaryColor: string;
  secondaryColor: string;
  leaderboardEnabled: boolean;
  rankingPeriod: string;
  rankingCriteria: string;
  excludedUsers: string[];
  whatsappNumber: string;
  whatsappLink: string;
  telegramLink: string;
  businessEmail: string;
  version: string;
}

export const defaultSettings: SiteSettings = {
  siteName: 'MedPharma',
  logoURL: '',
  faviconURL: '',
  primaryColor: '#3b82f6',
  secondaryColor: '#6366f1',
  leaderboardEnabled: true,
  rankingPeriod: 'lifetime',
  rankingCriteria: 'balanced',
  excludedUsers: [],
  whatsappNumber: '',
  whatsappLink: '',
  telegramLink: '',
  businessEmail: '',
  version: '1.0.0'
};

export async function getSettings(): Promise<SiteSettings> {
  try {
    const snapshot = await get(ref(db, 'settings'));
    if (snapshot.exists()) {
      return { ...defaultSettings, ...snapshot.val() };
    }
  } catch (error) {
    console.error("Error fetching settings:", error);
  }
  return defaultSettings;
}
