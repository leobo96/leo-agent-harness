declare const DURATION: { fast: number };
export const a = <div className="transition duration-fast" />;
export const b = { transition: { duration: DURATION.fast } };
export const c = { durationLabel: "x" };
