declare function useQuery(o: unknown): unknown;
export const a = useQuery({ queryKey: ["users", 1], queryFn: () => 1 });
