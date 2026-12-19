export function minutes(seconds: number) {
  return (seconds / 60).toLocaleString(undefined, { maximumFractionDigits: 1 });
}
