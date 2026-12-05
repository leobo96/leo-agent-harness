declare const isValid: boolean;
declare const hasAmount: boolean;
export const a = { enabled: hasAmount };
export const b = { enabled: isValid && hasAmount };
export const c = { valid: isValid };
