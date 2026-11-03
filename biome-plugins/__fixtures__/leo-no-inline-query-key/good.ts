declare function useQuery(o: unknown): unknown;
declare const keys: { user(id: number): readonly unknown[] };
export const a = useQuery({ queryKey: keys.user(1), queryFn: () => 1 });
export const b = { key: ["x"] };
