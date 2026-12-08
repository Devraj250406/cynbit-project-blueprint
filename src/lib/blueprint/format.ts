/** Formats rupees the way Indian buyers read them: ₹85K, ₹4.2L, ₹1.3Cr. */
export function formatInr(value: number): string {
  if (value >= 10_000_000) return `₹${trim(value / 10_000_000)}Cr`;
  if (value >= 100_000) return `₹${trim(value / 100_000)}L`;
  if (value >= 1_000) return `₹${Math.round(value / 1_000)}K`;
  return `₹${value}`;
}

export function formatUsd(value: number): string {
  if (value >= 1_000) return `$${trim(value / 1_000)}K`;
  return `$${value}`;
}

export function formatRange(min: number, max: number, fmt: (n: number) => string): string {
  return `${fmt(min)} – ${fmt(max)}`;
}

function trim(n: number): string {
  return n.toFixed(1).replace(/\.0$/, "");
}
