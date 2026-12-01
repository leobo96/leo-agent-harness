export const giftKeys = {
  all: ["gifts"] as const,
  list: () => [...giftKeys.all, "list"] as const,
};
