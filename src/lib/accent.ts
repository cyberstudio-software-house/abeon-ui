export const ACCENTS = [
  { name: "cyberstudio", label: "Granat + turkus", preview: { sidebar: "#1a192e", accent: "#4cdbeb", primary: "#1d41cd" } },
  { name: "light", label: "Jasny + ultramaryna", preview: { sidebar: "#f6f6f9", accent: "#3728bd", primary: "#3728bd" } },
  { name: "graphite", label: "Grafit + turkus", preview: { sidebar: "#1c1e22", accent: "#4cdbeb", primary: "#0f758a" } },
  { name: "contrast", label: "Kontrast", preview: { sidebar: "#0a0a0a", accent: "#99adff", primary: "#092aae" } },
  { name: "indigo", label: "Indygo + lawenda", preview: { sidebar: "#191b34", accent: "#ad9efa", primary: "#2f32da" } },
  { name: "violet", label: "Śliwka + róż", preview: { sidebar: "#2c1b32", accent: "#f68ec2", primary: "#783bce" } },
] as const;

export type AccentName = (typeof ACCENTS)[number]["name"];

export const DEFAULT_ACCENT: AccentName = "cyberstudio";

export function isAccent(value: unknown): value is AccentName {
  return typeof value === "string" && ACCENTS.some((accent) => accent.name === value);
}

const LEGACY_ACCENTS = new Map<string, AccentName>([
  ["blue", "cyberstudio"],
  ["emerald", "cyberstudio"],
  ["orange", "cyberstudio"],
  ["rose", "violet"],
]);

export function normalizeAccent(value: unknown): AccentName | null {
  if (isAccent(value)) return value;
  return (typeof value === "string" && LEGACY_ACCENTS.get(value)) || null;
}

/**
 * Applies an accent to the whole document. The first known value wins, so callers pass the
 * user's choice before the organisation's; retired names map to their successor, anything unknown
 * falls back to the default.
 */
export function applyAccent(...choices: unknown[]): AccentName {
  const accent = choices.map(normalizeAccent).find((choice) => choice !== null) ?? DEFAULT_ACCENT;
  if (typeof document !== "undefined") {
    if (accent === DEFAULT_ACCENT) {
      delete document.documentElement.dataset.accent;
    } else {
      document.documentElement.dataset.accent = accent;
    }
  }
  return accent;
}
