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
const primitives = Object.fromEntries(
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
const components = {
  sans: "var(--font-sans)",
  mono: "var(--font-mono)",
  body: "var(--sans)",
  duration: "var(--time-normal)",
  ease: "var(--ease-standard)",
  "focus-ring": "var(--stroke-focus) solid var(--accent-text)",
  divider: "var(--stroke-thin) solid var(--line)",
  "card-radius": "var(--radius)",
  "button-radius": "calc(var(--radius) * 2)",
  "segment-radius": "min(var(--radius),var(--space-base))",
  action: "var(--accent)",
  "on-action": "var(--on-accent)",
  "action-hover": "var(--accent-hover)",
  "action-pressed": "var(--accent-pressed)",
  "selected-bg": "var(--ink)",
  "selected-fg": "var(--paper)",
  "field-bg": "var(--surface)",
  "field-fg": "var(--ink)",
  "link-color": "var(--accent-text)",
  "progress-fill": "var(--accent)",
};
export const tokenCSS = [
  rule(":root", primitives),
  colors(":root", light),
  colors(":root[data-theme=dark]", dark),
  rule(":root", components),
  rule(":root", {
    gap: "var(--space-lg)",
    section: "var(--space-3xl)",
    control: "var(--control-md)",
    radius: "var(--curve-medium)",
  }),
  rule(":root[data-density=compact]", {
    gap: "var(--space-md)",
    section: "var(--space-2xl)",
    control: "var(--control-sm)",
  }),
  rule(":root[data-density=relaxed]", {
    gap: "var(--space-xl)",
    section: "var(--space-4xl)",
    control: "var(--control-lg)",
  }),
  rule(":root[data-corners=square]", { radius: "var(--curve-none)" }),
  rule(":root[data-corners=round]", { radius: "var(--curve-large)" }),
  rule(":root[data-size=small]", { "type-scale": "93.75%" }),
  rule(":root[data-size=large]", { "type-scale": "112.5%" }),
].join("");
