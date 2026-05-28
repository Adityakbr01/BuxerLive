export interface NotificationItem {
  id: string;
  type: "coin" | "badge" | "streak" | "alert";
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    type: "streak",
    title: "🔥 Streak Badhne ki badhai!",
    body: "Aapne lagatar 3 din tak khabarein padhi hain. Apna streak barkarar rakhein!",
    time: "2 hours ago",
    unread: true,
  },
  {
    id: "2",
    type: "coin",
    title: "🪙 Coin Credit Hua!",
    body: "Naye dost ko refer karne par aapko mile 50 Coins. Apne dosto ko aur invite karein!",
    time: "5 hours ago",
    unread: true,
  },
  {
    id: "3",
    type: "badge",
    title: "🏆 Naya Badge Unlock!",
    body: "Aapne 'Khabar Guru' badge unlock kar liya hai. Aise hi lokpriya banein!",
    time: "1 day ago",
    unread: false,
  },
  {
    id: "4",
    type: "alert",
    title: "🔴 Breaking: Buxar Me Mahotsav!",
    body: "Buxar Kila maidaan me shuru hone ja raha hai lok sanskritik mahotsav. Pura program padhein.",
    time: "2 days ago",
    unread: false,
  },
  {
    id: "5",
    type: "coin",
    title: "🪙 Poll me hissa lene ka reward",
    body: "Aapne poll vote submit kiya aur paaya 1 Coin. Live results dekhein.",
    time: "3 days ago",
    unread: false,
  },
];

export const notificationsApi = {
  getNotifications: async (): Promise<NotificationItem[]> => {
    return MOCK_NOTIFICATIONS;
  },
};
