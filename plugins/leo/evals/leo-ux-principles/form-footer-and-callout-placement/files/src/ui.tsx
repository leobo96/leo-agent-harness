import type { ReactNode } from "react";

type FieldProps = { name: string; label: string; description?: string; required?: boolean };
export function TextField(props: FieldProps): ReactNode { return null; }
export function MoneyField(props: FieldProps): ReactNode { return null; }
export function Callout(props: { children: ReactNode }): ReactNode { return null; }
export function Button(props: { variant: "primary" | "secondary" | "link"; tone?: "destructive"; fullWidth?: boolean; children: ReactNode; onClick?: () => void }): ReactNode { return null; }
