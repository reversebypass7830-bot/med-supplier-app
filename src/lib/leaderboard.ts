import { db } from './firebase';
import { ref, get } from 'firebase/database';

export interface LeaderboardEntry {
  uid: string;
  medicalStoreName: string;
  ownerName: string;
  profilePhoto?: string;
  totalPurchase: number;
  deliveredOrders: number;
  score: number;
  rank: number;
  lastOrderDate?: number;
}

export async function fetchLeaderboardData(settings: any): Promise<LeaderboardEntry[]> {
  try {
    const usersSnapshot = await get(ref(db, 'users'));
    const ordersSnapshot = await get(ref(db, 'orders'));

    if (!usersSnapshot.exists()) return [];

    const users = Object.entries(usersSnapshot.val())
      .map(([uid, val]: [string, any]) => ({ uid, ...val }))
      .filter(u => u.role === 'user' && u.status === 'approved');

    const orders = ordersSnapshot.exists() ? Object.values(ordersSnapshot.val()) as any[] : [];

    // Exclude users set in settings
    const excludedIds = settings.excludedUsers || [];
    const filteredUsers = users.filter(u => !excludedIds.includes(u.uid));

    const entries: LeaderboardEntry[] = filteredUsers.map(user => {
      const userOrders = orders.filter(o => o.userId === user.uid);
      const deliveredOrders = userOrders.filter(o => o.status === 'delivered');
      const totalPurchase = deliveredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      
      // Consistency = % of days in the period with an order (simplified here as order frequency)
      const orderFrequency = userOrders.length > 0 ? userOrders.length : 0;
      
      let score = 0;
      const criteria = settings.rankingCriteria || 'balanced';

      if (criteria === 'revenue') {
        score = totalPurchase;
      } else if (criteria === 'volume') {
        score = deliveredOrders.length;
      } else {
        // Balanced Formula: Score = (Total Purchase × 0.6) + (Delivered Orders × 0.3) + (Consistency × 0.1)
        // Normalizing values roughly for score calculation
        score = (totalPurchase * 0.001 * 0.6) + (deliveredOrders.length * 10 * 0.3) + (orderFrequency * 5 * 0.1);
      }

      return {
        uid: user.uid,
        medicalStoreName: user.medicalStoreName || 'N/A',
        ownerName: user.ownerName || 'N/A',
        profilePhoto: user.profilePhoto,
        totalPurchase,
        deliveredOrders: deliveredOrders.length,
        score,
        rank: 0,
        lastOrderDate: userOrders.length > 0 ? Math.max(...userOrders.map(o => o.createdAt)) : undefined
      };
    });

    // Sort by score descending
    const ranked = entries.sort((a, b) => b.score - a.score).map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

    return ranked;
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return [];
  }
}
