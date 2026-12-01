export type CustomerRead = { id: string; full_name: string; phone: string | null; birth_date: string | null };
export type CustomerFormValues = { full_name: string; phone?: string; birth_date?: string };
