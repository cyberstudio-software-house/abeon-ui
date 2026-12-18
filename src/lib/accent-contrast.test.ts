import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ACCENTS, DEFAULT_ACCENT } from "./accent";

const css = readFileSync(resolve(__dirname, "../../tokens.css"), "utf8").replace(/\s+/g, " ");

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector.replace(/\s+/g, " ")} {`);
  if (start < 0) throw new Error(`Missing ${selector}`);
  const body = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

function rgb(hsl: string): [number, number, number] {
  const [h, s, l] = hsl.replace(/%/g, "").split(/\s+/).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

function luminance(hsl: string): number {
  const [r, g, b] = rgb(hsl).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const PAIRS: [string, string, number][] = [
  ["primary-foreground", "primary", 4.5],
  ["primary-muted-foreground", "primary-muted", 4.5],
  ["sidebar-foreground", "sidebar-background", 4.5],
  ["sidebar-muted", "sidebar-background", 3],
  ["sidebar-primary-foreground", "sidebar-primary", 4.5],
  ["ring", "background", 3],
  ["foreground", "background", 4.5],
  ["sidebar-accent-foreground", "sidebar-accent", 4.5],
  ["primary", "background", 4.5],
  ["primary", "card", 4.5],
  ["input", "background", 3],
  ["sidebar-ring", "sidebar-background", 3],
  ["destructive-foreground", "destructive", 4.5],
  ["primary-foreground", "primary-hover", 4.5],
  ["primary-foreground", "primary-active", 4.5],
  ["destructive-foreground", "destructive-hover", 4.5],
  ["destructive-foreground", "destructive-active", 4.5],
  ["primary", "muted", 4.5],
  ["primary", "primary-muted", 4.5],
  ["ring", "card", 3],
  ["input", "card", 3],
  ["foreground-placeholder", "card", 4.5],
  ["muted-foreground", "background", 4.5],
  ["muted-foreground", "muted", 4.5],
  ["foreground", "muted-hover", 4.5],
  ["danger", "card", 4.5],
  ["danger-muted-foreground", "danger-muted", 4.5],
  ["success-muted-foreground", "success-muted", 4.5],
  ["warning-muted-foreground", "warning-muted", 4.5],
];

const root = block(":root");
const dark = { ...root, ...block(".dark") };

const themes = ACCENTS.flatMap(({ name }) =>
  name === DEFAULT_ACCENT
    ? [[`${name} light`, root] as const, [`${name} dark`, dark] as const]
    : [
        [`${name} light`, { ...root, ...block(`[data-accent="${name}"]`) }] as const,
        [
          `${name} dark`,
          { ...dark, ...block(`[data-accent="${name}"]`), ...block(`.dark[data-accent="${name}"],\n[data-accent="${name}"] .dark`) },
        ] as const,
      ],
);

const nextLight = { ...root, ...block('[data-ui="next"]') };
const nextDark = { ...dark, ...nextLight, ...block('.dark[data-ui="next"],\n.dark [data-ui="next"],\n[data-ui="next"] .dark') };
const nextThemes = [["next light", nextLight] as const, ["next dark", nextDark] as const];

const NEXT_PAIRS: [string, string, number][] = [
  ["foreground", "surface-2", 4.5],
  ["foreground", "surface-3", 4.5],
  ["foreground-secondary", "background", 4.5],
  ["foreground-secondary", "surface-3", 4.5],
  ["muted-foreground", "card", 4.5],
  ["muted-foreground", "surface-3", 4.5],
  ["foreground-placeholder", "background", 4.5],
  ["primary", "surface-2", 4.5],
  ["ai", "ai-muted", 4.5],
  ["ai", "card", 4.5],
  ["danger", "background", 4.5],
  ["success-muted-foreground", "card", 4.5],
  ["warning-muted-foreground", "card", 4.5],
  ["danger-muted-foreground", "card", 4.5],
  ["primary-muted-foreground", "card", 4.5],
  ["sidebar-foreground", "sidebar-background-top", 4.5],
  ["sidebar-muted", "sidebar-background-top", 4.5],
  ["sidebar-accent-foreground", "sidebar-accent", 4.5],
  ["sidebar-primary", "sidebar-background", 3],
  ["sidebar-primary-soft", "sidebar-background", 4.5],
  ["sidebar-primary-soft", "sidebar-accent", 4.5],
  ["input", "surface-2", 3],
  ["ring", "surface-2", 3],
];

describe("next tokens", () => {
  it("dark overrides every light token", () => {
    expect(Object.keys(block('.dark[data-ui="next"],\n.dark [data-ui="next"],\n[data-ui="next"] .dark')).sort()).toEqual(
      Object.keys(block('[data-ui="next"]')).sort(),
    );
  });

  it.each(nextThemes)("%s focuses in the action colour", (_, tokens) => {
    const hue = (hsl: string) => hsl.split(/\s+/)[0];
    for (const token of ["ring", "border-focus", "sidebar-ring"]) {
      expect(hue(tokens[token]), token).toBe(hue(tokens.primary));
    }
  });

  it.each(nextThemes)("%s meets WCAG AA", (_, tokens) => {
    for (const [fg, bg, min] of [...PAIRS, ...NEXT_PAIRS]) {
      expect(contrast(tokens[fg], tokens[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
    }
  });
});

const light = Object.fromEntries(themes.filter(([label]) => label.endsWith(" light")).map(([label, tokens]) => [label.split(" ")[0], tokens]));

describe("theme profiles", () => {
  it.each(ACCENTS.map((accent) => [accent.name, accent] as const))("%s tile previews its light tokens", (name, { preview }) => {
    const tokens = light[name];
    const expected = { sidebar: tokens["sidebar-background"], accent: tokens["sidebar-primary"], primary: tokens.primary };
    for (const [key, hsl] of Object.entries(expected)) {
      const actual = preview[key as keyof typeof preview].match(/[0-9a-f]{2}/gi)!.map((hex) => parseInt(hex, 16));
      rgb(hsl).forEach((channel, i) => expect(Math.abs(actual[i] - channel * 255), `${key} ${preview[key as keyof typeof preview]} vs ${hsl}`).toBeLessThanOrEqual(1));
    }
  });

  it.each(themes)("%s focuses in the action colour", (_, tokens) => {
    const hue = (hsl: string) => hsl.split(/\s+/)[0];
    for (const token of ["ring", "border-focus", "sidebar-ring"]) {
      expect(hue(tokens[token]), token).toBe(hue(tokens.primary));
    }
  });

  it.each(themes)("%s keeps the action hue 40° from danger and warning", (_, tokens) => {
    const hue = (hsl: string) => Number(hsl.split(/\s+/)[0]);
    const distance = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
    for (const token of ["danger", "warning"]) {
      expect(distance(hue(tokens.primary), hue(tokens[token])), token).toBeGreaterThanOrEqual(40);
    }
  });

  it.each(themes)("%s meets WCAG AA", (_, tokens) => {
    for (const [fg, bg, min] of PAIRS) {
      expect(contrast(tokens[fg], tokens[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
    }
  });

  it.each(themes.filter(([label]) => label.startsWith("contrast ")))("%s meets the stricter contrast thresholds", (_, tokens) => {
    const strict: [string, string, number][] = [
      ["foreground", "background", 7],
      ["foreground", "card", 7],
      ["muted-foreground", "background", 7],
      ["muted-foreground", "card", 7],
      ["muted-foreground", "muted", 7],
      ["foreground-placeholder", "card", 7],
      ["input", "background", 4.5],
      ["input", "card", 4.5],
      ["primary", "background", 7],
      ["primary", "card", 7],
      ["primary-muted-foreground", "primary-muted", 7],
      ["sidebar-foreground", "sidebar-background", 7],
      ["sidebar-muted", "sidebar-background", 7],
      ["sidebar-accent-foreground", "sidebar-accent", 7],
    ];
    for (const [fg, bg, min] of strict) {
      expect(contrast(tokens[fg], tokens[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
    }
  });
});
