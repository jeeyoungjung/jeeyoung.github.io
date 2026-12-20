import { type ReactNode, useState } from "react";
import tokens from "../system/tokens.json";
import { activeRoles, components, primitives, themes } from "../system/theme";
import { save, type Settings } from "../system/preferences";

const entries = Object.entries;
function ColorStrip({ names }: { names: (keyof typeof tokens.color)[] }) {
  return (
    <div className="strip">
      {names.map((name) => (
        <div key={name} title={name}>
          <div style={{ background: tokens.color[name] }} />
          <code>
            {name}
            <br />
            {tokens.color[name]}
          </code>
        </div>
      ))}
    </div>
  );
}
export function Foundations({ icons }: { icons: ReactNode }) {
  return (
    <div className="reference">
      <section>
        <h2>Color</h2>
        <p>
          Use International Orange for actions and small accents. For text, use
          the theme’s darker or lighter orange.
        </p>
        <ColorStrip
          names={[
            "orange-pale",
            "orange-light",
            "orange-hover",
            "international-orange",
            "orange-pressed",
            "orange-dark",
            "orange-deep",
          ]}
        />
        <ColorStrip
          names={[
            "white",
            "fog",
            "mist",
            "silver",
            "gray",
            "graphite",
            "charcoal",
            "black",
          ]}
        />
      </section>
      <section>
        <h2>Type</h2>
        <p>
          Headings, body copy and controls use Futuriora at {tokens.type.width}{" "}
          width. Geist Mono distinguishes values and labels.
        </p>
        {entries(tokens.font).map(([k, v]) => (
          <div key={k} className="scale">
            <code>--font-{k}</code>
            <span style={{ fontFamily: v }}>
              {v.split(",")[0].replaceAll("'", "")} · Aa 0123
            </span>
          </div>
        ))}
        {entries(tokens.size)
          .reverse()
          .map(([name, value]) => (
            <div className="scale" key={name}>
              <code>
                {name}
                <br />
                {value}
              </code>
              <span
                style={{
                  fontSize: value,
                  letterSpacing:
                    name === "display"
                      ? "var(--type-tracking-display)"
                      : name === "heading" || name === "title"
                        ? "var(--type-tracking-heading)"
                        : "normal",
                  lineHeight: 1.12,
                }}
              >
                Design systems
              </span>
            </div>
          ))}
      </section>
      <section>
        <h2>Weight and line height</h2>
        {entries(tokens.weight).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>
              {k} · {v}
            </code>
            <span style={{ fontWeight: v }}>Design systems</span>
          </div>
        ))}
        {entries(tokens.leading).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>
              {k} · {v}
            </code>
            <span style={{ lineHeight: v }}>
              One shared library
              <br />
              across product teams.
            </span>
          </div>
        ))}
      </section>
      <section>
        <h2>Icons</h2>
        <p>
          Navigation, theme and layout controls use a 24-unit grid and a
          1.7-unit stroke.
        </p>
        {icons}
      </section>
      <section>
        <h2>Spacing</h2>
        {entries(tokens.space).map(([name, value]) => (
          <div className="scale" key={name}>
            <code>
              {name} · {value}
            </code>
            <i style={{ width: value }} />
          </div>
        ))}
      </section>
      <section>
        <h2>Layout</h2>
        <p>
          Project cards use two columns up to a page width of{" "}
          {tokens.layout.wide}. At {tokens.layout.compact} and below they stack.
          The gutter narrows from {tokens.layout.gutter} to 14px on the smallest
          screens.
        </p>
        <div className="grid-demo" aria-hidden="true">
          <i />
          <i />
        </div>
        <p>
          Navigation switches to two rows at 620px. Case studies stack the
          summary above the media at 950px.
        </p>
        {entries(tokens.layout).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>--layout-{k}</code>
            <span>{v}</span>
          </div>
        ))}
      </section>
      <section>
        <h2>Controls and strokes</h2>
        {entries(tokens.control).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>
              --control-{k} · {v}
            </code>
            <span className="control-sample" style={{ height: v }}>
              Control
            </span>
          </div>
        ))}
        {entries(tokens.stroke).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>
              --stroke-{k} · {v}
            </code>
            <span style={{ borderTop: v + " solid var(--ink)" }} />
          </div>
        ))}
        <div className="scale">
          <code>--focus-ring</code>
          <span className="control-sample focus-sample">Keyboard focus</span>
        </div>
      </section>
      <section>
        <h2>Shape and elevation</h2>
        <p>
          Use a thin border for separation, a low shadow for selected controls
          and a higher shadow for project imagery.
        </p>
        <div className="shapes">
          {entries(tokens.curve).map(([k, v]) => (
            <code key={k} style={{ borderRadius: v }}>
              {k} · {v}
            </code>
          ))}
        </div>
      </section>
      <section>
        <h2>Shadows</h2>
        {entries(tokens.shadow).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>--shadow-{k}</code>
            <code className="shadow-sample" style={{ boxShadow: v }}>
              {v}
            </code>
          </div>
        ))}
      </section>
      <section>
        <h2>Motion</h2>
        {entries(tokens.ease).map(([k, v]) => (
          <div className="scale" key={k}>
            <code>--ease-{k}</code>
            <code>{v}</code>
          </div>
        ))}
        <p>
          Hover or focus a row to compare timings. Reduced motion follows the
          device setting.
        </p>
        {entries(tokens.time).map(([k, v]) => (
          <div key={k} className="scale timing" tabIndex={0}>
            <code>
              {k} · {v}
            </code>
            <div>
              <i style={{ transitionDuration: v }} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
export function Tokens({ prefs }: { prefs: Settings }) {
  const theme = prefs.theme;
  const [q, search] = useState(""),
    [copied, set] = useState("");
  const semantic = {
    ...activeRoles(prefs),
    ...Object.fromEntries(
      entries(themes[theme]).map(([k, v]) => [k, "var(--color-" + v + ")"]),
    ),
  };
  const groups = [
    ["Primitive", primitives],
    ["Semantic", semantic],
    ["Component", components],
  ] as const;
  const rows = groups.map(([label, values]) => ({
    label,
    items: entries(values).filter(([name, value]) =>
      (label + " --" + name + " " + value)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    ),
  }));
  return (
    <section>
      <h2>Token explorer</h2>
      <p>
        Follow a value from raw color to purpose to component. Select a row to
        copy its CSS variable.
      </p>
      <div className="chain">
        <code>--color-international-orange</code> → <code>--accent</code> →{" "}
        <code>--action</code> → <code>--button-bg</code>
      </div>
      <input
        type="search"
        className="field"
        aria-label="Search tokens"
        placeholder="Search names, layers or values"
        value={q}
        onChange={(e) => {
          search(e.target.value);
          set("");
        }}
      />
      <p role="status">
        {copied ||
          rows.reduce((n, r) => n + r.items.length, 0) +
            " tokens · " +
            theme +
            " theme"}
      </p>
      {rows.map(
        ({ label, items }) =>
          items.length > 0 && (
            <section key={label}>
              <h3>{label}</h3>
              {items.map(([name, value]) => (
                <button
                  className="token-row"
                  key={name}
                  onClick={async () => {
                    const v = "var(--" + name + ")";
                    try {
                      await navigator.clipboard.writeText(v);
                      set("Copied " + v);
                    } catch {
                      set("Copy manually — " + v);
                    }
                  }}
                >
                  <code>
                    {value.startsWith("#") && (
                      <b style={{ background: value }} />
                    )}
                    --{name}
                  </code>
                  <code>{value}</code>
                  <span>
                    {copied === "Copied var(--" + name + ")" ? "✓" : "Copy"}
                  </span>
                </button>
              ))}
            </section>
          ),
      )}
    </section>
  );
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function Accessibility() {
  return (
    <div className="reference">
      <section>
        <h2>Text contrast</h2>
        <p>
          WCAG AA requires at least 4.5 ∶ 1 for normal text. These ratios use
          the current design tokens.
        </p>
        {(["light", "dark"] as const).map((mode) => (
          <section key={mode}>
            <h3>{mode === "light" ? "Light" : "Dark"}</h3>
            {(
              [
                ["ink", "paper"],
                ["muted", "paper"],
                ["accent-text", "paper"],
                ["on-accent", "accent"],
                ["on-accent", "accent-pressed"],
              ] as const
            ).map(([a, b]) => {
              const color = tokens.color[themes[mode][a]],
                background = tokens.color[themes[mode][b]];
              const [x, y] = [luminance(color), luminance(background)].sort(
                (a, b) => b - a,
              );
              const score = (x + 0.05) / (y + 0.05);
              return (
                <div className="ratio" key={a + b}>
                  <strong style={{ color, background }}>Aa</strong>
                  <code>
                    {a} on {b}
                  </code>
                  <span>
                    {score.toFixed(2)} ∶ 1 · {score >= 4.5 ? "Pass" : "Review"}
                  </span>
                </div>
              );
            })}
          </section>
        ))}
      </section>
      <section>
        <h2>Keyboard</h2>
        <p>
          Tab to the skip link to bypass navigation. Use arrow keys within the
          Settings tabs, Enter to activate a link and Escape to close an image.
          Focus should return to the image.
        </p>
      </section>
      <section>
        <h2>Reading comfort</h2>
        <p>
          Choose Large and Loose in Overview to check wrapping. With reduced
          motion enabled, the timing samples and page transitions should stop
          animating.
        </p>
      </section>
    </div>
  );
}
export function Themes({ prefs }: { prefs: Settings }) {
  return (
    <section>
      <h2>Light and dark</h2>
      <p>
        Compare the same roles on both surfaces. Changing the theme keeps your
        text size, spacing and corners.
      </p>
      <div className="themes">
        {(["light", "dark"] as const).map((theme) => {
          const palette = themes[theme];
          const color = (name: keyof typeof palette) =>
            tokens.color[palette[name]];
          return (
            <div
              className="preview"
              key={theme}
              style={{ background: color("paper"), color: color("ink") }}
            >
              <h3>{theme === "light" ? "Light" : "Dark"}</h3>
              {entries(palette).map(([k, v]) => (
                <div
                  className="ratio"
                  key={k}
                  style={{ borderColor: color("line") }}
                >
                  <i
                    style={{
                      background: tokens.color[v],
                      borderColor: color("line"),
                    }}
                  />
                  <code>{k}</code>
                  <code style={{ color: color("muted") }}>
                    {tokens.color[v]}
                  </code>
                </div>
              ))}
              <button
                className="button"
                aria-pressed={theme === prefs.theme}
                onClick={() => save({ ...prefs, theme })}
              >
                {theme === prefs.theme ? "Using" : "Apply"} {theme} theme
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
