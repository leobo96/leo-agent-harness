export const jsx = <div>{[1].map((j) => <b key={j}>{j}</b>)}</div>;
export function useOther() {
  const { t } = useSomethingElse();
  return t;
}
