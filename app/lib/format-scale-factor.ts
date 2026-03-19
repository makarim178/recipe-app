/** Format scale multiplier for display (avoids long float tails). */
export function formatScaleFactor(n: number): string {
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(rounded).replace(/\.?0+$/, "").replace(/\.$/, "");
}
