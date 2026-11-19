"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { latestYears, series, type Gender, type Subject, type YearCounts } from "@/lib/data/metrics";
import { BRUSH_MARKERS, BRUSH_SCALE, BRUSH_SEGMENTS, BRUSH_SEGMENT_THICKNESS } from "@/lib/chart/brush.generated";
import { SUBJECTS } from "@/lib/subjects";

const YEARS_SHOWN = 11;
/** Target line thickness in source px (about 3.5px at chart size); every brush shape is scaled to it. */
const LINE_THICKNESS = 1.7;

// Geometry from the Figma frame (px at design size, relative to the chart's top-left corner).
const W = 1190;
const H = 656;
const HEADER_H = 42;
const AXIS_Y = 649;
const PX_PER_PCT = 13.49;
const FIRST_X = 119;
const STEP = 94.6;
const CHIP_W = 64;
const CHIP_H = 28;

const yOf = (pct: number) => AXIS_Y - pct * PX_PER_PCT;
const xOf = (i: number) => FIRST_X + STEP * i;

type Props = { rows: YearCounts[]; authorityName: string };

type Chip = { id: Subject; color: string; value: number; pointY: number; y: number };

function spreadChips(chips: Omit<Chip, "y">[]): Chip[] {
  // Keep value chips from overlapping: walk top-down, pushing each below the previous one.
  const sorted = [...chips].sort((a, b) => a.pointY - b.pointY);
  const out: Chip[] = [];
  let floor = HEADER_H + 40;
  for (const chip of sorted) {
    const y = Math.max(chip.pointY - CHIP_H / 2, floor);
    out.push({ ...chip, y });
    floor = y + CHIP_H + 4;
  }
  return out;
}

export function LineChart({ rows, authorityName }: Props) {
  const uid = useId().replace(/:/g, "");
  const scroller = useRef<HTMLDivElement>(null);
  const [subjects, setSubjects] = useState<Record<Subject, boolean>>({ math: true, tech: true, physics: true, cs: true });
  const [boys, setBoys] = useState(true);
  const [girls, setGirls] = useState(true);
  const [active, setActive] = useState<number | null>(null);

  const gender: Gender = boys && !girls ? "boys" : girls && !boys ? "girls" : "all";
  const years = useMemo(() => latestYears(rows, YEARS_SHOWN), [rows]);
  const lastIndex = years.length - 1;

  const data = useMemo(
    () =>
      SUBJECTS.map((s) => {
        const byYear = new Map(series(rows, s.id, gender).map((p) => [p.year, p.value]));
        return { ...s, points: years.map((y) => byYear.get(y) ?? null) };
      }),
    [rows, years, gender],
  );
  const visible = data.filter((s) => subjects[s.id]);

  // Mobile: the chart scrolls horizontally; start at the latest years.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round((x - FIRST_X) / STEP);
    setActive(Math.max(0, Math.min(lastIndex, i)));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft") setActive((i) => Math.max(0, (i ?? lastIndex + 1) - 1));
    else if (e.key === "ArrowRight") setActive((i) => Math.min(lastIndex, (i ?? -1) + 1));
    else if (e.key === "Escape") setActive(null);
  }

  const chips =
    active === null
      ? []
      : spreadChips(
          visible.flatMap((s) => {
            const v = s.points[active];
            return v === null ? [] : [{ id: s.id, color: s.color, value: v, pointY: yOf(v) }];
          }),
        );
  const activeX = active === null ? 0 : xOf(active);
  const yearChipY = chips.length ? Math.max(HEADER_H + 6, Math.min(...chips.map((c) => c.y)) - 38) : HEADER_H + 6;

  return (
    <div className="lg:w-[1190px]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <fieldset className="flex flex-wrap gap-x-8 gap-y-3">
          <legend className="sr-only">מקצועות להצגה</legend>
          {SUBJECTS.map((s) => (
            <Check
              key={s.id}
              checked={subjects[s.id]}
              onChange={(v) => setSubjects((prev) => ({ ...prev, [s.id]: v }))}
              color={s.color}
              label={s.label}
              display
            />
          ))}
        </fieldset>
        <fieldset className="flex gap-8">
          <legend className="sr-only">פילוח לפי מגדר</legend>
          <Check checked={girls} onChange={(v) => (v || boys) && setGirls(v)} color="#333333" label="תלמידות" />
          <Check checked={boys} onChange={(v) => (v || girls) && setBoys(v)} color="#333333" label="תלמידים" />
        </fieldset>
      </div>

      <div ref={scroller} dir="ltr" className="mt-6 overflow-x-auto">
        <div
          tabIndex={0}
          role="group"
          aria-label={`גרף שיעור הזכאים בבגרות ב${authorityName}. חיצים ימינה ושמאלה מציגים את הערכים לכל שנה.`}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((i) => i ?? lastIndex)}
          onBlur={() => setActive(null)}
          className="min-w-[620px] outline-none focus-visible:ring-2 focus-visible:ring-royal/40"
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full touch-pan-y select-none"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerMove}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            aria-hidden="true"
          >
            <defs>
              {/* Hand-drawn brush artwork taken from the 2024 print chart (see scripts/brush/extract.py) */}
              {BRUSH_SEGMENTS.map((d, k) => (
                <path key={`s${k}`} id={`${uid}-seg${k}`} d={d} />
              ))}
              {BRUSH_MARKERS.map((d, k) => (
                <path key={`m${k}`} id={`${uid}-mk${k}`} d={d} />
              ))}
              <filter id={`${uid}-shadow`} x="-20%" y="-30%" width="140%" height="180%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.25" />
              </filter>
            </defs>

            {/* column bands: alternate grey, last year highlighted */}
            {years.map((y, i) => {
              const x = xOf(i) - STEP / 2;
              if (i === lastIndex) return <rect key={y} x={x} y={HEADER_H} width={W - x} height={AXIS_Y - HEADER_H} fill="#f7f7e1" />;
              return i % 2 === 1 ? <rect key={y} x={x} y={HEADER_H} width={STEP} height={AXIS_Y - HEADER_H} fill="#f0f0f0" /> : null;
            })}
            <line x1={W - 1} x2={W - 1} y1={HEADER_H} y2={AXIS_Y} stroke="#e3dfb0" strokeWidth="2" />

            {/* grid + y labels */}
            {[0, 5, 10, 15, 20, 25, 30, 35, 40].map((v) => (
              <g key={v}>
                {v > 0 && <line x1="0" x2={W} y1={yOf(v)} y2={yOf(v)} stroke="#d7d7d7" strokeWidth="2" strokeDasharray="12 9" />}
                <text x="0" y={yOf(v) - 8} fill="#b3b3b3" fontSize="24" fontWeight="400" style={{ fontFamily: "var(--font-body)", letterSpacing: 0 }}>
                  {v}%
                </text>
              </g>
            ))}
            <rect x="0" y={AXIS_Y - 2} width={W} height="5" fill="#3c3e4a" />

            {/* year header */}
            <rect x="0" y="0" width={W} height={HEADER_H} fill="#3c3e4a" />
            {years.map((y, i) => (
              <text
                key={y}
                x={i === lastIndex ? (xOf(i) - STEP / 2 + W) / 2 : xOf(i)}
                y={HEADER_H / 2 + 1}
                fill="#fff"
                fontSize="28"
                fontWeight="400"
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-display"
              >
                {y}
              </text>
            ))}

            {/* active column marker */}
            {active !== null && <line x1={activeX} x2={activeX} y1={yearChipY + CHIP_H} y2={AXIS_Y} stroke="#8c8f9c" strokeWidth="1.5" />}

            {/* series */}
            <g>
              {visible.map((s, si) => (
                <g key={s.id} fill={s.color}>
                  {pairs(s.points).map(([i, a, b]) => {
                    const [x1, y1, x2, y2] = [xOf(i), yOf(a), xOf(i + 1), yOf(b)];
                    const len = Math.hypot(x2 - x1, y2 - y1);
                    const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
                    const shape = (i + si * 3) % BRUSH_SEGMENTS.length;
                    return <use key={i} href={`#${uid}-seg${shape}`} transform={`translate(${x1} ${y1}) rotate(${deg}) scale(${len} ${(BRUSH_SCALE * LINE_THICKNESS) / BRUSH_SEGMENT_THICKNESS[shape]})`} />;
                  })}
                  {s.points.map((v, i) =>
                    v === null ? null : (
                      <g key={i} transform={`translate(${xOf(i)} ${yOf(v)}) scale(${BRUSH_SCALE})`}>
                        <ellipse rx="2.8" ry="3" fill="#fff" />
                        <use href={`#${uid}-mk${(i + si * 4) % BRUSH_MARKERS.length}`} />
                      </g>
                    ),
                  )}
                </g>
              ))}
            </g>

            {/* tooltip chips */}
            {active !== null && (
              <g>
                <g filter={`url(#${uid}-shadow)`}>
                  <rect x={activeX - 27} y={yearChipY} width="54" height={CHIP_H} rx="6" fill="#3c3e4a" />
                  {chips.map((c) => (
                    <rect key={c.id} x={activeX - 16 - CHIP_W} y={c.y} width={CHIP_W} height={CHIP_H} rx="6" fill={c.color} />
                  ))}
                </g>
                <text x={activeX} y={yearChipY + CHIP_H / 2 + 1} fill="#fff" fontSize="16" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
                  {years[active]}
                </text>
                {chips.map((c) => (
                  <text
                    key={c.id}
                    x={activeX - 16 - CHIP_W / 2}
                    y={c.y + CHIP_H / 2 + 1}
                    fill="#fff"
                    fontSize="15"
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {c.value.toFixed(1)}%
                  </text>
                ))}
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Same numbers as a table, for screen readers and keyboard users (visually hidden). */}
      <table className="sr-only">
        <caption>שיעור הזכאים לתעודת בגרות הכוללת 5 יח״ל, {authorityName}</caption>
        <thead>
          <tr>
            <th>שנה</th>
            {visible.map((s) => (
              <th key={s.id}>{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {years.map((y, i) => (
            <tr key={y}>
              <th>{y}</th>
              {visible.map((s) => (
                <td key={s.id}>{s.points[i] === null ? "אין נתונים" : `${s.points[i]!.toFixed(1)}%`}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Consecutive pairs of known values as [index of first, first, second]; a missing year breaks the line. */
function pairs(points: (number | null)[]): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (a !== null && b !== null) out.push([i, a, b]);
  }
  return out;
}

function Check({
  checked,
  onChange,
  color,
  label,
  display = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  color: string;
  label: string;
  display?: boolean;
}) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-2.5">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="grid size-[22px] place-items-center rounded-[6px] border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-royal/50"
        style={{ borderColor: color, background: checked ? color : "#fff" }}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 6.5 4.8 9 10 3.2" />
          </svg>
        )}
      </span>
      <span className={display ? "font-display text-[24px] font-normal tracking-normal" : "text-[20px]"} style={display ? { color } : undefined}>
        {label}
      </span>
    </label>
  );
}
