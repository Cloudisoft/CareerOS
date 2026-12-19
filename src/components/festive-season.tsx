"use client";

import * as React from "react";

/*
  A light holiday touch: a soft snowfall, a thin red-and-green garland line
  along the top edge, and a small greeting that can be dismissed.

  It shows only from 1 December to 6 January (by the visitor's own clock), so
  it switches itself off after the season with no deploy. Everything renders
  after mount, so the server HTML never differs from the first client render,
  and nothing here takes clicks except the greeting's close button.
*/

const DISMISS_KEY = "careeros-festive-greeting-dismissed";
const FLAKE_COUNT = 22;

function isFestiveSeason(now: Date) {
  const month = now.getMonth(); // 0-based
  return month === 11 || (month === 0 && now.getDate() <= 6);
}

// The season that started in December of this year (January belongs to last year's).
function seasonYear(now: Date) {
  return String(now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear());
}

interface Flake {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  glyph: string;
}

function makeFlakes(): Flake[] {
  return Array.from({ length: FLAKE_COUNT }, (_, i) => ({
    left: Math.random() * 100,
    size: 8 + Math.random() * 10,
    duration: 14 + Math.random() * 14,
    // Negative delays spread the flakes over the screen from the first frame.
    delay: -Math.random() * 28,
    drift: (Math.random() - 0.5) * 80,
    opacity: 0.35 + Math.random() * 0.45,
    glyph: i % 3 === 0 ? "❄" : "•",
  }));
}

export function FestiveSeason() {
  const [active, setActive] = React.useState(false);
  const [flakes, setFlakes] = React.useState<Flake[]>([]);
  const [showGreeting, setShowGreeting] = React.useState(false);

  React.useEffect(() => {
    if (!isFestiveSeason(new Date())) return;
    setActive(true);
    setFlakes(makeFlakes());
    try {
      // Remembered per season, so it comes back next December.
      setShowGreeting(window.localStorage.getItem(DISMISS_KEY) !== seasonYear(new Date()));
    } catch {
      setShowGreeting(true);
    }
  }, []);

  const dismiss = () => {
    setShowGreeting(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, seasonYear(new Date()));
    } catch {
      /* private mode: it just shows again next visit */
    }
  };

  if (!active) return null;

  return (
    <>
      <div aria-hidden className="festive-garland" />
      <div aria-hidden className="festive-snow">
        {flakes.map((f, i) => (
          <span
            key={i}
            className="festive-flake"
            style={
              {
                left: `${f.left}%`,
                fontSize: `${f.size}px`,
                opacity: f.opacity,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                "--festive-drift": `${f.drift}px`,
              } as React.CSSProperties
            }
          >
            {f.glyph}
          </span>
        ))}
      </div>
      {showGreeting && (
        <div role="status" className="festive-greeting">
          <span aria-hidden className="text-base leading-none">🎄</span>
          <span>Happy holidays from CareerOS</span>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss holiday greeting"
            className="ml-1 rounded-full px-1.5 leading-none text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
