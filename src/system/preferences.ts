export const options = {
  theme: { light: "Light", dark: "Dark" },
  size: { small: "Small", regular: "Medium", large: "Large" },
  density: { compact: "Tight", regular: "Regular", relaxed: "Loose" },
  corners: { square: "Square", soft: "Soft", round: "Round" },
} as const;
export type Settings = {
  [K in keyof typeof options]: keyof (typeof options)[K];
};
export const defaults: Settings = {
  theme: "light",
  size: "regular",
  density: "regular",
  corners: "soft",
};
export const key = "jds-v2";
export function read(): Settings {
  const data = document.documentElement.dataset;
  return {
    ...defaults,
    ...Object.fromEntries(
      Object.keys(options).flatMap((k) => (data[k] ? [[k, data[k]]] : [])),
    ),
  };
}
export function save(p: Settings) {
  Object.assign(document.documentElement.dataset, p);
  try {
    localStorage.setItem(key, JSON.stringify(p));
  } catch {}
  window.dispatchEvent(new CustomEvent("jds"));
}
