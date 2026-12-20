import tokens from "./tokens.json";
export const themes = {
  light: {
    paper: "#fbfaf7",
    ink: "#1c1c1a",
    muted: "#62615d",
    line: "#d9d8d2",
    surface: "#f1f0eb",
    accent: "#c44118",
    signal: "#ff5828",
  },
  dark: {
    paper: "#191918",
    ink: "#f6f4ed",
    muted: "#bbb9b2",
    line: "#434340",
    surface: "#282826",
    accent: "#ff966a",
    signal: "#ff703d",
  },
  warm: {
    paper: "#f8eddb",
    ink: "#39291d",
    muted: "#74533a",
    line: "#d8c2ac",
    surface: "#eddfcc",
    accent: "#a53a14",
    signal: "#e74a16",
  },
  contrast: {
    paper: "#ffffff",
    ink: "#000000",
    muted: "#303030",
    line: "#111111",
    surface: "#eeeeee",
    accent: "#002ec0",
    signal: "#002ec0",
  },
} as const;
export const defaults = {
  theme: "light",
  density: "regular",
  font: "sans",
  size: 100,
  radius: tokens.radius.$value.value,
  motion: "full",
  accent: "default",
};
export type Settings = typeof defaults;
export const accents = { default: "Theme", blue: "Cobalt", green: "Pine" };
export function apply(p: Settings) {
  const el = document.documentElement;
  for (const key of ["theme", "density", "font", "motion", "accent"] as const)
    el.dataset[key] = p[key];
  el.style.setProperty("--radius", p.radius + "px");
  el.style.fontSize = p.size + "%";
}
export function read(): Settings {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem("jds-v1") || "{}"),
    };
  } catch {
    return { ...defaults };
  }
}
export function save(p: Settings) {
  apply(p);
  try {
    localStorage.setItem("jds-v1", JSON.stringify(p));
  } catch {}
  window.dispatchEvent(new CustomEvent("jds", { detail: p }));
}
const spaces = Object.entries(tokens.space).flatMap(([name, token]) =>
  typeof token === "string"
    ? []
    : ["--space-" + name + ":" + token.$value.value + "px"],
);
export const tokenCSS =
  ":root{" +
  spaces.join(";") +
  ";--duration:" +
  tokens.duration.$value.value +
  "ms;--radius:" +
  defaults.radius +
  "px}" +
  Object.entries(themes)
    .map(([mode, palette]) => {
      return (
        (mode === "light" ? ":root" : '[data-theme="' + mode + '"]') +
        "{" +
        Object.entries(palette)
          .map(([k, v]) => "--" + k + ":" + v)
          .join(";") +
        "}"
      );
    })
    .join("");
