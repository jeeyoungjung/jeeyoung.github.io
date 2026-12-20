import { useEffect, useState } from "react";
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
export default function Lab() {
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
  return (
    <div className="bench">
      <div className="controls">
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
        <button className="reset" onClick={() => save(defaults)}>
          Reset
        </button>
      </div>
      <div className="sample">
        <div className="specimen">
          <div className="type" aria-hidden="true">
            Aa<span>.</span>
          </div>
          <h2>Inter</h2>
          <p>
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
            <br />
            abcdefghijklmnopqrstuvwxyz
            <br />
            0123456789
          </p>
          <a className="button" href={url("#work")}>
            View work
          </a>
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
          {token && (
            <>
              <span>{swatches[token.name]}</span>
              <code>{token.value}</code>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
