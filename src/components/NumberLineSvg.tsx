import type { IntervalPiece } from '../types/inequalities';
import { formatNumber } from '../utils/mathEngine';

interface NumberLineSvgProps {
  intervals: IntervalPiece[];
  min?: number;
  max?: number;
  label?: string;
  accentColor?: string;
  excludedPoints?: number[];
  height?: number;
}

export function NumberLineSvg({
  intervals,
  min,
  max,
  label,
  accentColor,
  excludedPoints = [],
  height = 76,
}: NumberLineSvgProps) {
  // Auto-fit bounds cleanly around finite endpoints if min/max not provided
  const finitePts: number[] = [];
  for (const seg of intervals) {
    if (Number.isFinite(seg.left)) finitePts.push(seg.left);
    if (Number.isFinite(seg.right)) finitePts.push(seg.right);
  }
  for (const ep of excludedPoints) {
    if (Number.isFinite(ep)) finitePts.push(ep);
  }

  let lo = min ?? -6;
  let hi = max ?? 6;
  if (min === undefined && max === undefined && finitePts.length > 0) {
    const minPt = Math.min(...finitePts);
    const maxPt = Math.max(...finitePts);
    const span = Math.max(4, maxPt - minPt);
    lo = Math.floor(minPt - span * 0.45);
    hi = Math.ceil(maxPt + span * 0.45);
    if (hi - lo < 8) {
      const mid = (lo + hi) / 2;
      lo = Math.floor(mid - 4);
      hi = Math.ceil(mid + 4);
    }
  }

  const W = 520;
  const padL = 34;
  const padR = 34;
  const axisY = label ? 44 : 36;
  const plotW = W - padL - padR;

  const toX = (v: number) => {
    const clamped = Math.max(lo, Math.min(hi, v));
    return padL + ((clamped - lo) / (hi - lo)) * plotW;
  };

  // Generate clean integer ticks
  const range = hi - lo;
  const tickStep = range <= 14 ? 1 : range <= 28 ? 2 : range <= 60 ? 5 : 10;
  const ticks: number[] = [];
  const startTick = Math.ceil(lo / tickStep) * tickStep;
  for (let t = startTick; t <= hi + 1e-9; t += tickStep) {
    ticks.push(Math.round(t * 100) / 100);
  }

  const color = accentColor ?? 'var(--nl-accent)';

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      className="w-full h-auto block [--nl-accent:#1c2b8c] dark:[--nl-accent:#7c92ff]"
      role="img"
      aria-label={label ? `Recta real: ${label}` : 'Representación en la recta real'}
    >
      {label && (
        <text
          x={padL - 8}
          y={16}
          className="fill-stone-500 dark:fill-slate-400 text-[11px] font-medium"
        >
          {label}
        </text>
      )}

      {/* Base number line */}
      <line
        x1={padL - 16}
        y1={axisY}
        x2={W - padR + 16}
        y2={axisY}
        className="stroke-stone-300 dark:stroke-slate-700"
        strokeWidth="2"
      />
      {/* Axis end arrows */}
      <path
        d={`M${padL - 10} ${axisY - 4} L${padL - 17} ${axisY} L${padL - 10} ${axisY + 4}`}
        fill="none"
        className="stroke-stone-400 dark:stroke-slate-600"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${W - padR + 10} ${axisY - 4} L${W - padR + 17} ${axisY} L${W - padR + 10} ${axisY + 4}`}
        fill="none"
        className="stroke-stone-400 dark:stroke-slate-600"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ticks */}
      {ticks.map((t) => {
        const x = toX(t);
        const isZero = Math.abs(t) < 1e-6;
        return (
          <g key={t}>
            <line
              x1={x}
              y1={axisY - (isZero ? 6 : 4)}
              x2={x}
              y2={axisY + (isZero ? 6 : 4)}
              className={
                isZero
                  ? 'stroke-stone-500 dark:stroke-slate-400'
                  : 'stroke-stone-300 dark:stroke-slate-700'
              }
              strokeWidth={isZero ? 1.8 : 1.2}
            />
            <text
              x={x}
              y={axisY + 20}
              textAnchor="middle"
              className="fill-stone-500 dark:fill-slate-400 font-mono-math text-[10px]"
            >
              {t}
            </text>
          </g>
        );
      })}

      {/* Solution intervals */}
      {intervals.map((seg, idx) => {
        const isLeftInf = seg.left === -Infinity;
        const isRightInf = seg.right === Infinity;
        const x1 = isLeftInf ? padL - 14 : toX(seg.left);
        const x2 = isRightInf ? W - padR + 14 : toX(seg.right);
        const isSingleton = Number.isFinite(seg.left) && Math.abs(seg.left - seg.right) < 1e-5;

        return (
          <g key={idx}>
            {!isSingleton && (
              <line
                x1={x1}
                y1={axisY}
                x2={x2}
                y2={axisY}
                stroke={color}
                strokeWidth="5.5"
                strokeLinecap="round"
              />
            )}
            {/* Arrowheads for infinite rays */}
            {isLeftInf && (
              <path
                d={`M${padL - 8} ${axisY - 5} L${padL - 17} ${axisY} L${padL - 8} ${axisY + 5}`}
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {isRightInf && (
              <path
                d={`M${W - padR + 8} ${axisY - 5} L${W - padR + 17} ${axisY} L${W - padR + 8} ${axisY + 5}`}
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Left finite endpoint */}
            {!isLeftInf && (
              <g>
                <circle
                  cx={x1}
                  cy={axisY}
                  r={5.5}
                  fill={seg.leftClosed ? color : undefined}
                  className={seg.leftClosed ? '' : 'fill-white dark:fill-slate-900'}
                  stroke={color}
                  strokeWidth="2.4"
                />
                <text
                  x={x1}
                  y={axisY - 12}
                  textAnchor="middle"
                  fill={color}
                  className="font-mono-math text-[11px] font-semibold"
                >
                  {formatNumber(seg.left)}
                </text>
              </g>
            )}

            {/* Right finite endpoint */}
            {!isRightInf && !isSingleton && (
              <g>
                <circle
                  cx={x2}
                  cy={axisY}
                  r={5.5}
                  fill={seg.rightClosed ? color : undefined}
                  className={seg.rightClosed ? '' : 'fill-white dark:fill-slate-900'}
                  stroke={color}
                  strokeWidth="2.4"
                />
                <text
                  x={x2}
                  y={axisY - 12}
                  textAnchor="middle"
                  fill={color}
                  className="font-mono-math text-[11px] font-semibold"
                >
                  {formatNumber(seg.right)}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Explicitly excluded pole markers if not already drawn */}
      {excludedPoints.map((pt, i) => {
        const x = toX(pt);
        return (
          <g key={`pole-${i}`}>
            <circle
              cx={x}
              cy={axisY}
              r={5.5}
              className="fill-white dark:fill-slate-900 stroke-rose-600 dark:stroke-rose-400"
              strokeWidth="2.2"
            />
          </g>
        );
      })}
    </svg>
  );
}
