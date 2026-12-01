export const giftStatuses = ["pending", "redeemed", "expired"] as const;
export type GiftStatus = (typeof giftStatuses)[number];

type Props = { name: string; status: GiftStatus };
export function GiftStatusRow({ name, status }: Props) {
  return <li>{name}: {status}</li>;
}
