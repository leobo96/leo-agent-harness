import type { ReactNode } from "react";

type FieldProps = { name: string; label: string; description?: string; required?: boolean };
export function TextField(props: FieldProps): ReactNode { return null; }
export function MoneyField(props: FieldProps): ReactNode { return null; }
export function ReadOnlyField(props: { label: string; value: string }): ReactNode { return null; }
export function Button(props: { type?: "button" | "submit"; tone?: "primary" | "secondary" | "destructive"; disabled?: boolean; children: ReactNode; onClick?: () => void }): ReactNode { return null; }
export function ConfirmDialog(props: { open: boolean; title: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void }): ReactNode { return null; }
