import { db, messaging } from "./firebase";
import { ref, set, push, serverTimestamp } from "firebase/database";
import { getToken, onMessage } from "firebase/messaging";
import { toast } from "sonner";

export const setupNotifications = async (userId: string) => {
  if (!messaging) return;

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_KEY;
      if (vapidKey && vapidKey !== "YOUR_VAPID_KEY") {
        const token = await getToken(messaging, { vapidKey });
        
        if (token) {
          await set(ref(db, `users/${userId}/fcmToken`), token);
        }
      }
    }
  } catch (error) {
    console.warn("FCM registration failed:", error);
  }
};

export const listenForNotifications = () => {
  if (!messaging) return;

  onMessage(messaging, (payload) => {
    toast.info(payload.notification?.title || "New Notification", {
      description: payload.notification?.body,
    });
  });
};

// Mock function to "trigger" a notification in the DB
// In production, this would be a Cloud Function or Server-side action
export const triggerNotification = async (targetUserId: string, title: string, body: string, data: any = {}) => {
  const notificationRef = push(ref(db, `notifications/${targetUserId}`));
  await set(notificationRef, {
    title,
    body,
    data,
    read: false,
    timestamp: serverTimestamp(),
  });
  
  // Also show a toast if it's for the current user (simulating live update)
  // Real FCM would handle this via service worker when app is in background
};
