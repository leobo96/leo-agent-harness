import type { ReactNode } from "react";

export function Checkbox(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }): ReactNode { return null; }
export function Alert(props: { children: ReactNode }): ReactNode { return null; }
export function Button(props: { type?: "button" | "submit"; disabled?: boolean; children: ReactNode; onClick?: () => void }): ReactNode { return null; }
export function List<T>(props: { items: T[]; render: (item: T) => ReactNode }): ReactNode { return null; }
