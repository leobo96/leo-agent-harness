import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { giftKeys } from "../gift-keys";

export const seeMyGiftsOutputSchema = z.object({ gifts: z.array(z.object({ id: z.string(), name: z.string() })) });
export type SeeMyGiftsOutput = z.infer<typeof seeMyGiftsOutputSchema>;

export function useSeeMyGifts() {
  return useQuery({
    queryKey: giftKeys.list(),
    queryFn: async () => seeMyGiftsOutputSchema.parse(await (await fetch("/api/gifts")).json()),
  });
}
