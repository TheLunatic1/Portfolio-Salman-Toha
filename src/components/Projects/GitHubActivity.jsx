import { useEffect, useMemo, useRef, useState } from "react";
import { FiGithub, FiExternalLink, FiPause, FiPlay } from "react-icons/fi";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Fixed steps, so a handful of very busy days do not flatten the rest of the year.
const levelFor = (count) => (count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 10 ? 3 : 4);

const LEVEL_COLOURS = [
  "var(--neo-surface-muted)",
  "color-mix(in srgb, var(--neo-accent) 30%, var(--neo-surface))",
  "color-mix(in srgb, var(--neo-accent) 55%, var(--neo-surface))",
  "color-mix(in srgb, var(--neo-accent) 80%, var(--neo-surface))",
  "var(--neo-accent)",
];

// Dates are plain calendar days; parsing them as UTC keeps them from shifting by time zone.
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const readable = (iso) => toDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function summarise(days) {
  let longest = 0;
  let run = 0;
  const perMonth = new Map();
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    if (run > longest) longest = run;
    const month = day.date.slice(0, 7);
    perMonth.set(month, (perMonth.get(month) || 0) + day.count);
  }
  const [busiestMonth, busiestCount] = [...perMonth].sort((a, b) => b[1] - a[1])[0];
  return { activeDays: days.filter((day) => day.count > 0).length, longest, busiestMonth, busiestCount };
}

// Columns are weeks running Sunday to Saturday, the same layout GitHub uses.
function toWeeks(days) {
  const weeks = [];
  let week = new Array(toDate(days[0].date).getUTCDay()).fill(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}

// Counts a number up from zero once the chart scrolls into view.
function CountUp({ value, run }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!run) return undefined;
    // With reduced motion the number is simply shown, without counting.
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1400;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, run]);
  return shown.toLocaleString("en-US");
}

// Grid geometry in pixels, shared by the chart and the snake that crawls over it.
const CELL = 13;
const PITCH = CELL + 3;
const LABEL_ROW = 16 + 3;
const SNAKE_LENGTH = 7;
const STEP_MS = 140;
// The year the GitHub account was opened: there is nothing to show before it.
const FIRST_YEAR = 2022;

// A game-style snake that lives inside the chart. Empty days are open ground:
// it crawls through them, and when filled squares are in the way it eats into
// them, lightest first, tunnelling through the year. Eaten squares shrink to a
// dot of their own colour, so the data stays readable. When the whole chart is
// eaten it grows back and the snake starts again.
// It works directly on the rendered squares, so React does not re-render per step.
function useSnake({ gridRef, snakeRef, counterRef, enabled, resetKey }) {
  useEffect(() => {
    const grid = gridRef.current;
    const snake = snakeRef.current;
    if (!enabled || !grid || !snake) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const keyOf = (col, row) => col * 7 + row;
    const cells = new Map();
    for (const el of grid.querySelectorAll(".gh-cell")) {
      const col = Number(el.dataset.col);
      const row = Number(el.dataset.row);
      const count = Number(el.dataset.count);
      cells.set(keyOf(col, row), { el, col, row, count, level: levelFor(count), key: keyOf(col, row) });
    }
    const allFood = [...cells.values()].filter((cell) => cell.count > 0);
    if (!allFood.length) return undefined;

    const segments = [...snake.children];
    const timers = new Set();
    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };

    // Squares the snake can move through: empty days, plus whatever it has eaten.
    let open = new Set();
    let food = new Set();
    let eaten = 0;
    let path = [];
    let resting = false;
    let facing = [1, 0];

    const showCount = () => {
      if (counterRef.current) counterRef.current.textContent = eaten.toLocaleString("en-US");
    };
    const eat = (cell) => {
      food.delete(cell);
      open.add(cell.key);
      eaten += cell.count;
      cell.el.classList.add("gh-eaten");
      showCount();
    };
    const fill = () => {
      open = new Set();
      food = new Set(allFood);
      eaten = 0;
      path = [];
      for (const cell of cells.values()) {
        cell.el.classList.remove("gh-eaten");
        if (cell.count === 0) open.add(cell.key);
      }
      showCount();
    };
    fill();

    // Start on an empty day near the middle of the chart, or bite one open.
    const middle = [...cells.values()].sort((a, b) => Math.abs(a.row - 3) - Math.abs(b.row - 3) || a.col - b.col);
    const start = middle.find((cell) => cell.count === 0) || middle[0];
    if (start.count > 0) eat(start);
    const body = segments.map(() => [start.col, start.row]);

    const draw = () => {
      // The head turns to face where it is going; the body tapers towards the tail.
      const turn = Math.atan2(facing[1], facing[0]) * (180 / Math.PI) + 90;
      segments.forEach((segment, index) => {
        const place = `translate(${body[index][0] * PITCH}px, ${LABEL_ROW + body[index][1] * PITCH}px)`;
        segment.style.transform = index === 0 ? `${place} rotate(${turn}deg)` : `${place} scale(${1 - index * 0.05})`;
      });
    };

    const neighbours = (cell) =>
      [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([dc, dr]) => (cell.row + dr < 0 || cell.row + dr > 6 ? null : cells.get(keyOf(cell.col + dc, cell.row + dr))))
        .filter(Boolean);

    // Walk the open ground from the head, then pick the filled square on its
    // edge that is cheapest to reach. Paler squares are preferred, so busy
    // stretches of the year are eaten into from the outside.
    // The snake does not cross itself: a square is closed while a body segment
    // will still be on it at the moment the head would arrive. If that ever
    // leaves no way forward, the rule is dropped for one move rather than stalling.
    const plan = (avoidBody = true) => {
      const head = cells.get(keyOf(body[0][0], body[0][1]));
      const leavesAfter = new Map();
      if (avoidBody) body.forEach(([col, row], index) => leavesAfter.set(keyOf(col, row), Math.max(leavesAfter.get(keyOf(col, row)) || 0, body.length - index)));
      const blocked = (cell, arrival) => arrival < (leavesAfter.get(cell.key) || 0);
      const cameFrom = new Map([[head.key, null]]);
      const distance = new Map([[head.key, 0]]);
      const queue = [head];
      let best = null;
      let bestCost = Infinity;
      for (let i = 0; i < queue.length; i += 1) {
        const cell = queue[i];
        for (const next of neighbours(cell)) {
          if (blocked(next, distance.get(cell.key) + 1)) continue;
          if (open.has(next.key)) {
            if (!cameFrom.has(next.key)) {
              cameFrom.set(next.key, cell);
              distance.set(next.key, distance.get(cell.key) + 1);
              queue.push(next);
            }
          } else if (food.has(next)) {
            const cost = distance.get(cell.key) + 1 + next.level * 5;
            if (cost < bestCost) {
              bestCost = cost;
              best = { target: next, from: cell };
            }
          }
        }
      }
      if (!best) return avoidBody && food.size ? plan(false) : [];
      const route = [best.target];
      for (let cell = best.from; cell && cell !== head; cell = cameFrom.get(cell.key)) route.unshift(cell);
      return route;
    };

    const step = () => {
      if (resting) return;
      if (!path.length) path = plan();
      const next = path.shift();
      if (!next) {
        // Nothing left to eat: pause, let the chart grow back, and go again.
        resting = true;
        later(() => {
          fill();
          const head = cells.get(keyOf(body[0][0], body[0][1]));
          if (food.has(head)) eat(head);
          resting = false;
        }, 3000);
        return;
      }
      facing = [next.col - body[0][0], next.row - body[0][1]];
      body.unshift([next.col, next.row]);
      body.pop();
      draw();
      if (food.has(next)) eat(next);
    };

    draw();
    let interval;
    // Wait for the squares to finish popping in before the snake appears.
    later(() => {
      snake.classList.add("gh-snake-on");
      interval = setInterval(step, STEP_MS);
    }, 2200);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
      snake.classList.remove("gh-snake-on");
      cells.forEach((cell) => cell.el.classList.remove("gh-eaten"));
    };
  }, [gridRef, snakeRef, counterRef, enabled, resetKey]);
}

export default function GitHubActivity() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("last");
  const [loading, setLoading] = useState(false);
  const [inView, setInView] = useState(false);
  const [snakeOn, setSnakeOn] = useState(true);
  const scrollRef = useRef(null);
  const gridRef = useRef(null);
  const snakeRef = useRef(null);
  const counterRef = useRef(null);
  // Periods already fetched, so switching back and forth is instant.
  const loaded = useRef(new Map());

  useEffect(() => {
    let cancelled = false;
    const url = period === "last" ? "/api/contributions?v=2" : `/api/contributions?year=${period}`;
    const request = loaded.current.has(period)
      ? Promise.resolve(loaded.current.get(period))
      : fetch(url, { headers: { Accept: "application/json" } }).then((response) => (response.ok ? response.json() : null));
    request
      .then((json) => {
        if (cancelled || !json || !Array.isArray(json.days) || !json.days.length) return;
        loaded.current.set(period, json);
        setData(json);
      })
      .catch(() => {
        // The chart is an extra: if it cannot load, the section simply does not show.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  const choosePeriod = (next) => {
    if (next === period) return;
    setLoading(!loaded.current.has(next));
    setPeriod(next);
  };

  useSnake({ gridRef, snakeRef, counterRef, enabled: snakeOn && inView && Boolean(data), resetKey: data });

  const weeks = useMemo(() => (data ? toWeeks(data.days) : []), [data]);
  const stats = useMemo(() => (data ? summarise(data.days) : null), [data]);

  // On narrow screens the chart scrolls sideways; start at the most recent weeks.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
  }, [weeks]);

  // The year fills in week by week the first time the chart is scrolled into view.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node || inView) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [weeks, inView]);

  if (!data || !stats) return null;

  // A month label sits above the first week that starts in that month. The very
  // first week gets one too, unless the next label would sit right on top of it.
  const monthOf = (week) => toDate(week.find(Boolean).date).getUTCMonth();
  const monthLabels = weeks.map((week, index) =>
    index > 0 && monthOf(week) !== monthOf(weeks[index - 1]) ? MONTHS[monthOf(week)] : ""
  );
  const firstLabel = monthLabels.findIndex(Boolean);
  if (firstLabel === -1 || firstLabel >= 3) monthLabels[0] = MONTHS[monthOf(weeks[0])];

  // Older cached responses carry no period; they are always the last 12 months.
  const shownPeriod = data.period ?? "last";
  const isLast = shownPeriod === "last";
  const when = isLast ? "in the last 12 months" : `in ${shownPeriod}`;
  const periods = ["last"];
  for (let year = new Date().getFullYear(); year >= FIRST_YEAR; year -= 1) periods.push(year);

  const tiles = [
    { label: "Contributions", value: <CountUp value={data.total} run={inView} />, note: when },
    { label: "Active days", value: <CountUp value={stats.activeDays} run={inView} />, note: `out of ${data.days.length}` },
    { label: "Longest streak", value: <CountUp value={stats.longest} run={inView} />, note: stats.longest === 1 ? "day in a row" : "days in a row" },
    {
      label: "Busiest month",
      value: toDate(`${stats.busiestMonth}-01`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }),
      note: `${stats.busiestCount.toLocaleString("en-US")} contributions`,
    },
  ];

  return (
    <div className="neo-box rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 mt-10 sm:mt-16">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5 sm:mb-6">
        <div>
          <h3 className="font-display font-black text-lg sm:text-2xl text-[var(--neo-text)] tracking-tight flex items-center gap-2">
            <FiGithub aria-hidden="true" /> GitHub Activity
          </h3>
          <p className="text-xs sm:text-sm text-[var(--neo-text-muted)] mt-1">
            My public GitHub contribution calendar: commits, pull requests and reviews, day by day.
          </p>
        </div>
        <a
          href={`https://github.com/${data.user}`}
          target="_blank"
          rel="noopener noreferrer"
          className="neo-btn neo-btn-surface rounded-xl px-3 py-2 text-xs"
        >
          <span>@{data.user}</span> <FiExternalLink aria-hidden="true" />
        </a>
      </div>

      <div role="group" aria-label="Period shown" className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-5">
        {periods.map((option) => (
          <button
            key={option}
            onClick={() => choosePeriod(option)}
            aria-pressed={option === period}
            className={`neo-btn rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs ${option === period ? "neo-btn-primary" : "neo-btn-surface"}`}
          >
            {option === "last" ? "Last 12 months" : option}
          </button>
        ))}
      </div>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-5 sm:mb-6">
        {tiles.map((tile) => (
          <div key={tile.label} className="bg-[var(--neo-surface-subtle)] border-2 border-[var(--neo-border)] rounded-xl px-3 py-2.5 sm:px-4 sm:py-3">
            <dt className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-[var(--neo-text-muted)]">{tile.label}</dt>
            <dd className="font-display font-black text-xl sm:text-3xl text-[var(--neo-text)] leading-tight">{tile.value}</dd>
            <dd className="font-mono text-[10px] sm:text-[11px] text-[var(--neo-text-muted)]">{tile.note}</dd>
          </div>
        ))}
      </dl>

      <div ref={scrollRef} className={`overflow-x-auto overflow-y-hidden py-2 transition-opacity ${loading ? "opacity-50" : ""}`}>
        <div
          key={shownPeriod}
          ref={gridRef}
          role="img"
          aria-label={`Contribution calendar: ${data.total.toLocaleString("en-US")} contributions on ${stats.activeDays} days ${when}.`}
          className={`relative grid gap-[3px] w-max mx-auto ${inView ? "gh-visible" : ""}`}
          style={{ gridTemplateColumns: `repeat(${weeks.length}, 13px)`, gridTemplateRows: "16px repeat(7, 13px)", gridAutoFlow: "column" }}
        >
          {weeks.map((week, w) => (
            <div key={w} className="contents">
              <span className="font-mono text-[10px] leading-none text-[var(--neo-text-muted)] whitespace-nowrap overflow-visible">{monthLabels[w]}</span>
              {Array.from({ length: 7 }, (_, d) => {
                const day = week[d];
                if (!day) return <span key={d} />;
                return (
                  <span
                    key={d}
                    title={`${day.count === 0 ? "No" : day.count} contribution${day.count === 1 ? "" : "s"} on ${readable(day.date)}`}
                    data-col={w}
                    data-row={d}
                    data-count={day.count}
                    className="gh-cell rounded-[3px] border border-[var(--neo-border-subtle)]"
                    style={{ backgroundColor: LEVEL_COLOURS[levelFor(day.count)], animationDelay: `${w * 22 + d * 14}ms` }}
                  />
                );
              })}
            </div>
          ))}
          <div ref={snakeRef} className="gh-snake" aria-hidden="true">
            {Array.from({ length: SNAKE_LENGTH }, (_, index) => (
              <span key={index} className={index === 0 ? "gh-snake-head" : ""} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-3 font-mono text-[10px] sm:text-[11px] text-[var(--neo-text-muted)]">
        <div className="flex items-center gap-2 motion-reduce:hidden">
          <button
            onClick={() => setSnakeOn(!snakeOn)}
            aria-pressed={snakeOn}
            className="neo-btn neo-btn-surface rounded-lg px-2 py-1 text-[10px] sm:text-[11px]"
          >
            {snakeOn ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
            <span>{snakeOn ? "Pause snake" : "Release snake"}</span>
          </button>
          {snakeOn && (
            <span>
              eaten: <span ref={counterRef} className="font-bold text-[var(--neo-text)]">0</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 ml-auto" aria-hidden="true">
          <span>Less</span>
          {LEVEL_COLOURS.map((colour) => (
            <span key={colour} className="w-[13px] h-[13px] rounded-[3px] border border-[var(--neo-border-subtle)]" style={{ backgroundColor: colour }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
