declare const isValid: boolean;
declare const formState: { isValid: boolean };
export const a = { enabled: isValid };
export const b = { enabled: formState.isValid, other: 1 };
