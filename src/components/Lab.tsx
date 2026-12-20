import { useState, useEffect } from "react";
import {
  accents,
  defaults,
  read,
  save,
  themes,
  type Settings,
} from "../system/theme";
import { url } from "../system/routes";

function luminance(hex: string) {
  const rgb = hex
    .slice(1)
    .match(/../g)!
    .map((channel) => {
      const n = parseInt(channel, 16) / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function contrast(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}
const roles = [
  "paper",
  "surface",
  "line",
  "muted",
  "ink",
  "accent",
  "signal",
] as const;
type Role = (typeof roles)[number];
export default function Lab() {
  const [prefs, setPrefs] = useState(defaults);
  const [selected, select] = useState<Role>("ink");
  const [colors, setColors] = useState<Record<Role, string>>(themes.light);
  useEffect(() => {
    function refresh() {
      setPrefs(read());
      const css = getComputedStyle(document.documentElement);
      setColors(
        Object.fromEntries(
          roles.map((k) => [k, css.getPropertyValue("--" + k).trim()]),
        ) as Record<Role, string>,
      );
    }
    refresh();
    window.addEventListener("jds", refresh);
    return () => window.removeEventListener("jds", refresh);
  }, []);
  const update = (patch: Partial<Settings>) => save({ ...prefs, ...patch });
  const ratio = contrast(colors[selected], colors.paper);
  function choices(
    name: "font" | "theme" | "motion" | "density" | "accent",
    options: Record<string, string>,
  ) {
    return (
      <fieldset>
        <legend>{name === "font" ? "Typeface" : name}</legend>
        <div className="options">
          {Object.entries(options).map(([value, label]) => (
            <button
              key={value}
              aria-pressed={prefs[name] === value}
              onClick={() => update({ [name]: value })}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }
  return (
    <div className="bench">
      <div className="controls">
        <div className="bar">
          <h2>Controls</h2>
          <button
            onClick={() => {
              save(defaults);
              select("ink");
            }}
          >
            Reset
          </button>
        </div>
        {choices("theme", {
          light: "Light",
          dark: "Dark",
          warm: "Warm",
          contrast: "Contrast",
        })}
        {choices("accent", accents)}
        {choices("font", { sans: "Inter", serif: "Georgia" })}
        <label>
          Type scale <output>{prefs.size}%</output>
          <input
            type="range"
            min="95"
            max="115"
            step="5"
            value={prefs.size}
            onChange={(e) => update({ size: e.target.valueAsNumber })}
          />
        </label>
        {choices("density", {
          compact: "Compact",
          regular: "Regular",
          relaxed: "Relaxed",
        })}
        <label>
          Corner radius <output>{prefs.radius}px</output>
          <input
            type="range"
            min="0"
            max="28"
            value={prefs.radius}
            onChange={(e) => update({ radius: e.target.valueAsNumber })}
          />
        </label>
        {choices("motion", { full: "Full", reduced: "Reduced" })}
      </div>
      <div className="examples">
        <div className="sample" key={prefs.motion}>
          <div className="label">Live preview</div>
          <h2>
            Designing for clarity<span>.</span>
          </h2>
          <p>
            Explore how color and contrast help people read complex data in
            Webex.
          </p>
          <a className="button" href={url("work/accessibility/")}>
            Explore project ↗
          </a>
        </div>
        <h2>Token inspector</h2>
        <p>Select a swatch to check its contrast against the page.</p>
        <div className="swatches">
          {roles.map((r) => (
            <button
              key={r}
              aria-pressed={selected === r}
              aria-label={r}
              title={r}
              onClick={() => select(r)}
              style={{ backgroundColor: colors[r] }}
            />
          ))}
        </div>
        <div className="inspect" aria-live="polite">
          <div className="bar">
            <code>--{selected}</code>
            <code>{colors[selected].toUpperCase()}</code>
          </div>
          <div className="bar">
            <span>Contrast on paper</span>
            <strong>{ratio.toFixed(2)}:1</strong>
          </div>
          <small>
            {ratio >= 7
              ? "AAA for normal text"
              : ratio >= 4.5
                ? "AA for normal text"
                : ratio >= 3
                  ? "AA for large text only"
                  : "Below AA for text"}
          </small>
        </div>
      </div>
    </div>
  );
}
