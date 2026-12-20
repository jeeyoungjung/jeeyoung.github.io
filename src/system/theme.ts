import type { Settings } from "./preferences";
import tokens from "./tokens.json";

// Primitive values are declared once. Theme roles reference primitive names.
type Color = keyof typeof tokens.color;
const light = {
  paper: "white",
  surface: "fog",
  line: "mist",
  ink: "black",
  muted: "gray",
  accent: "international-orange",
  "accent-text": "orange-dark",
  "on-accent": "black",
  "accent-hover": "orange-hover",
  "accent-pressed": "orange-pressed",
} as const satisfies Record<string, Color>;
const dark = {
  ...light,
  paper: "black",
  surface: "charcoal",
  line: "graphite",
  ink: "fog",
  muted: "silver",
  "accent-text": "orange-light",
} as const satisfies Record<keyof typeof light, Color>;

export const themes = { light, dark };
export const primitives = Object.fromEntries(
  Object.entries(tokens).flatMap(([group, values]) =>
    Object.entries(values).map(([name, value]) => [group + "-" + name, value]),
  ),
);
function rule(selector: string, values: Record<string, string>) {
  return (
    selector +
    "{" +
    Object.entries(values)
      .map(([k, v]) => "--" + k + ":" + v)
      .join(";") +
    "}"
  );
}
function colors(selector: string, palette: Record<keyof typeof light, Color>) {
  return rule(
    selector,
    Object.fromEntries(
      Object.entries(palette).map(([role, name]) => [
        role,
        "var(--color-" + name + ")",
      ]),
    ),
  );
}
export const roles = {
  action: "var(--accent)",
  "on-action": "var(--on-accent)",
  "action-hover": "var(--accent-hover)",
  "action-pressed": "var(--accent-pressed)",

  gap: "var(--space-lg)",
  section: "clamp(56px, 6vw, 80px)",
  "section-break": "calc(var(--section) + var(--space-md))",
  "heading-gap":
    "clamp(var(--space-md), calc(var(--gap) * 0.9), var(--space-lg))",
  "row-gap":
    "clamp(var(--space-lg), calc(var(--gap) + var(--space-xs)), var(--space-xl))",
  control: "var(--control-md)",
  radius: "var(--curve-medium)",
  "type-scale": "100%",
  "page-width": "var(--layout-wide)",
  elevation: "var(--shadow-low)",
  raised: "var(--shadow-high)",
  sans: "var(--font-sans)",
  mono: "var(--font-mono)",
  body: "var(--sans)",
  duration: "var(--time-normal)",
  ease: "var(--ease-standard)",
  "focus-ring": "var(--stroke-focus) solid var(--accent-text)",
  "control-border": "var(--stroke-thin) solid var(--line)",
};
export const components = {
  "button-bg": "var(--action)",
  "button-fg": "var(--on-action)",
  "card-shadow": "var(--raised)",
  "switch-shadow": "var(--elevation)",
  "tooltip-bg": "var(--ink)",
  "tooltip-fg": "var(--paper)",
  "card-radius": "var(--radius)",
  "button-radius": "calc(var(--radius) * 2)",
  "segment-radius": "min(var(--radius),var(--space-base))",
  "selected-bg": "var(--ink)",
  "selected-fg": "var(--paper)",
  "field-bg": "var(--surface)",
  "field-fg": "var(--ink)",
  "link-color": "var(--accent-text)",
  "progress-fill": "var(--accent)",
};
const overrides = [
  [
    "density",
    "compact",
    {
      gap: "var(--space-md)",
      section: "clamp(var(--space-xl), 5vw, var(--space-2xl))",
      control: "var(--control-sm)",
    },
  ],
  [
    "density",
    "relaxed",
    {
      gap: "var(--space-xl)",
      section: "clamp(var(--space-2xl), 7vw, var(--space-3xl))",
      control: "var(--control-lg)",
    },
  ],
  ["corners", "square", { radius: "var(--curve-none)" }],
  ["corners", "round", { radius: "var(--curve-large)" }],
  ["size", "small", { "type-scale": "93.75%" }],
  ["size", "large", { "type-scale": "112.5%" }],
] as const;
export function activeRoles(settings: Settings) {
  const result: Record<string, string> = { ...roles };
  for (const [key, value, values] of overrides)
    if (settings[key] === value) Object.assign(result, values);
  return result;
}
export const tokenCSS = [
  rule(":root", primitives),
  colors(":root", light),
  colors(":root[data-theme=dark]", dark),
  rule(":root", components),
  rule(":root", roles),
  ...overrides.map(([key, value, values]) =>
    rule(":root[data-" + key + "=" + value + "]", values),
  ),
].join("");
