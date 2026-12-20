import { Tabs } from "./Tabs";
import tokens from "../system/tokens.json";
import { Themes, Foundations, Tokens, Accessibility } from "./Reference";
import { type ReactNode, useEffect, useState } from "react";
import {
  defaults,
  options,
  read,
  save,
  type Settings,
} from "../system/preferences";
import { url } from "../system/routes";
const labels = {
  theme: "Theme",
  size: "Text size",
  density: "Spacing",
  corners: "Corners",
};
const swatches = {
  ink: "Text",
  muted: "Secondary text",
  line: "Border",
  paper: "Background",
  accent: "International Orange",
};
type Role = keyof typeof swatches;
export default function SettingsPanel({
  children,
  icons,
}: {
  children: ReactNode;
  icons?: ReactNode;
}) {
  const [prefs, setPrefs] = useState(defaults);
  const [token, setToken] = useState<{ name: Role; value: string } | null>(
    null,
  );
  useEffect(() => {
    function refresh() {
      setPrefs(read());
      setToken(null);
    }
    refresh();
    window.addEventListener("jds", refresh);
    return () => window.removeEventListener("jds", refresh);
  }, []);
  const overview = (
    <div className="bench">
      <div className="controls">
        <div className="control-head">
          <h2>Appearance</h2>
          <button className="reset" onClick={() => save(defaults)}>
            Reset
          </button>
        </div>
        {(Object.keys(labels) as (keyof Settings)[]).map((key) => (
          <fieldset key={key}>
            <legend>{labels[key]}</legend>
            <div className="options">
              {Object.entries(options[key]).map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={prefs[key] === value}
                  onClick={() => save({ ...prefs, [key]: value })}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <p>
          Light is the default. Changes apply across the portfolio and are saved
          in this browser.
        </p>
      </div>
      <div className="sample">
        <div className="specimen">
          <div className="poster-title">
            <strong>Futuriora</strong>
            <code>
              {tokens.weight.book} – {tokens.weight.bold} · {tokens.type.width}
            </code>
          </div>
          <svg
            viewBox="0 0 500 210"
            role="img"
            aria-label="Futuriora letterforms, uppercase and lowercase A"
          >
            <path
              d="M0 37H500 M0 76H500 M0 180H500 M115 0V210 M385 0V210"
              stroke="currentColor"
              opacity=".4"
              strokeDasharray="3 3"
            />
            <text
              x="248"
              y="180"
              fontSize="204"
              fontWeight="500"
              letterSpacing="-4"
              textAnchor="middle"
              fill="currentColor"
            >
              Aa
            </text>
          </svg>
          <div className="poster-title">
            <code>International Orange</code>
            <code>{tokens.color["international-orange"]}</code>
          </div>
        </div>
        <div className="swatches" role="group" aria-label="Color tokens">
          {(Object.keys(swatches) as Role[]).map((name) => (
            <button
              key={name}
              aria-label={swatches[name]}
              aria-pressed={token?.name === name}
              style={{ backgroundColor: "var(--" + name + ")" }}
              onClick={() => {
                const value = getComputedStyle(document.documentElement)
                  .getPropertyValue("--" + name)
                  .trim();
                setToken(token?.name === name ? null : { name, value });
              }}
            />
          ))}
        </div>
        <div className="inspect" aria-live="polite">
          {!token && <span>Select a color to inspect its value</span>}
          {token && (
            <>
              <span>{swatches[token.name]}</span>
              <code>{token.value}</code>
            </>
          )}
        </div>
        <a className="button" href={url("#work")}>
          View work
        </a>
      </div>
    </div>
  );
  return (
    <Tabs
      id="settings"
      label="Design system"
      panels={{
        Overview: overview,
        Foundations: <Foundations icons={icons} />,
        Tokens: <Tokens prefs={prefs} />,
        Themes: <Themes prefs={prefs} />,
        Components: children,
        Accessibility: <Accessibility />,
      }}
    />
  );
}
