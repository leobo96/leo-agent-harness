export const giftKeys = {
  all: ["gifts"] as const,
  offer: (id: string) => [...giftKeys.all, "offer", id] as const,
};
