import { useEffect, useState, type ReactNode } from "react";
export function Tabs({
  panels,
  label,
  id,
}: {
  panels: Record<string, ReactNode>;
  label: string;
  id: string;
}) {
  const names = Object.keys(panels);
  const [active, select] = useState(names[0]);
  useEffect(() => {
    function sync() {
      select(
        names.find((n) => "#" + n.toLowerCase() === location.hash) || names[0],
      );
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function activate(name: string) {
    select(name);
    history.replaceState(history.state, "", "#" + name.toLowerCase());
  }
  return (
    <>
      <div className="tabs" role="tablist" aria-label={label}>
        {names.map((name, i) => (
          <button
            key={name}
            role="tab"
            aria-selected={name === active}
            id={id + i}
            aria-controls={id + "panel" + i}
            tabIndex={active === name ? 0 : -1}
            onClick={() => activate(name)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: i + 1,
                  ArrowLeft: i - 1,
                  Home: 0,
                  End: names.length - 1,
                } as Record<string, number>
              )[e.key];
              if (next === undefined) return;
              e.preventDefault();
              const j = (next + names.length) % names.length;
              activate(names[j]);
              document.getElementById(id + j)?.focus();
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {names.map((name, i) => (
        <div
          key={name}
          className="panel"
          role="tabpanel"
          id={id + "panel" + i}
          aria-labelledby={id + i}
          hidden={name !== active}
          tabIndex={0}
        >
          {panels[name]}
        </div>
      ))}
    </>
  );
}
