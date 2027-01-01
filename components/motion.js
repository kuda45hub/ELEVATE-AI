// Motion functions take absolute seconds. Nothing depends on the previous frame.
export const clamp = (x) => Math.max(0, Math.min(1, x))
export const mix = (a, b, u) => a + (b - a) * u
export const linear = (u) => u
export const smooth = (u) => u * u * (3 - 2 * u)
export const glide = (u) => u * u * u * (10 + u * (-15 + 6 * u))
export const out = (u) => 1 - (1 - u) ** 3
export function ramp(t, start, end, ease = smooth) {
  if (end <= start) return +(t >= start)
  return ease(clamp((t - start) / (end - start)))
}
export const gate = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d))
// Rows are [seconds, value, optional ease into this row].
export function track(t, rows) {
  if (t <= rows[0][0]) return rows[0][1]
  for (let i = 1; i < rows.length; i++) {
    const [b, end, ease] = rows[i],
      [a, start] = rows[i - 1]
    if (t <= b) return mix(start, end, ramp(t, a, b, ease))
  }
  return rows.at(-1)[1]
}
export function seed(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
