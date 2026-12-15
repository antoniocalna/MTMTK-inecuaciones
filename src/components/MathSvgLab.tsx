import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { InequalityOp, TopicId } from '../types/inequalities';
import {
  buildQuadraticSignTable,
  buildRationalSignTable,
  computeFeasibleRegion2D,
  evalOp,
  formatDecimalShort,
  formatIntervalsCompact,
  formatIntervalsLatex,
  formatLinearExpr,
  formatNumber,
  formatNumberLatex,
  formatQuadExpr,
  intersectIntervals,
  isStrictOp,
  solveLinearInequality,
  solveQuadraticInequality,
  solveRationalInequality,
  type HalfPlane2D,
} from '../utils/mathEngine';
import { NumberLineSvg } from './NumberLineSvg';
import { MathDisplay } from './MathDisplay';
import { SignTable } from './SignTable';

interface MathSvgLabProps {
  topic: TopicId;
}

const OPS: InequalityOp[] = ['<', '≤', '>', '≥'];

function OpSelector({
  value,
  onChange,
  label = 'Signo de desigualdad',
}: {
  value: InequalityOp;
  onChange: (op: InequalityOp) => void;
  label?: string;
}) {
  return (
    <div>
      <span className="block text-xs font-medium text-stone-600 dark:text-slate-300 mb-2">
        {label}
      </span>
      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-[#1c2b8c]/15 dark:border-slate-700">
        {OPS.map((op) => {
          const active = value === op;
          return (
            <button
              key={op}
              type="button"
              onClick={() => onChange(op)}
              className={`h-9 rounded-lg font-mono-math text-sm font-semibold transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c2b8c] dark:focus-visible:ring-[#7c92ff] ${
                active
                  ? 'bg-[#1c2b8c] dark:bg-[#4f67e8] text-white shadow-sm'
                  : 'text-stone-700 dark:text-slate-300 hover:bg-[#1c2b8c]/8 dark:hover:bg-slate-800'
              }`}
            >
              {op}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SliderControl({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <label htmlFor={id} className="font-medium text-stone-700 dark:text-slate-300">
          {label}
        </label>
        <span className="font-mono-math font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
          {formatDecimalShort(value)}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-lg bg-stone-200 dark:bg-slate-700 cursor-pointer math-slider"
      />
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  highlight = false,
  isMath = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  isMath?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 transition-colors duration-200 ${
        highlight
          ? 'bg-[#1c2b8c]/[0.07] dark:bg-[#4f67e8]/20 border-[#1c2b8c]/25 dark:border-[#7c92ff]/35'
          : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800'
      }`}
    >
      <div className="text-[11px] font-medium text-stone-500 dark:text-slate-400 truncate">
        {label}
      </div>
      <div
        className={`font-mono-math text-sm sm:text-[15px] font-semibold mt-1 overflow-x-auto ${
          highlight
            ? 'text-[#1c2b8c] dark:text-[#9eb0ff]'
            : 'text-[#1c1917] dark:text-[#f3f0ea]'
        }`}
      >
        {isMath ? <MathDisplay expr={value} compact /> : value}
      </div>
    </div>
  );
}

/* ============================================================================
   1. PRIMER GRADO LAB: ax + b (op) c
============================================================================ */
function LinearLab() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(1);
  const [op, setOp] = useState<InequalityOp>('≥');

  const reset = () => {
    setA(2);
    setB(-3);
    setC(1);
    setOp('≥');
  };

  const sol = solveLinearInequality(a, b, op, c);
  const W = 520;
  const H = 220;
  const xMin = -8;
  const xMax = 8;
  const yMin = -8;
  const yMax = 8;
  const padL = 38;
  const padR = 20;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const despejeLatex =
    sol.boundary !== null
      ? `x ${sol.effectiveOp} ${formatNumberLatex(sol.boundary)}`
      : sol.inequalityForm;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-colors duration-300">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Interpretación gráfica y recta real
            </span>
            <MathDisplay
              expr={`${formatLinearExpr(a, b)} ${op} ${formatDecimalShort(c)}`}
              className="text-sm sm:text-base font-semibold text-[#1c2b8c] dark:text-[#96a9ff]"
            />
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Gráfica lineal de la inecuación de primer grado">
            <defs>
              <clipPath id="linPlotClip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
              <g key={`gx-${gx}`}>
                <line
                  x1={toSvgX(gx)}
                  y1={padT}
                  x2={toSvgX(gx)}
                  y2={padT + plotH}
                  className={gx === 0 ? 'stroke-stone-400 dark:stroke-slate-600' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gx === 0 ? 1.4 : 1}
                />
                <text x={toSvgX(gx)} y={padT + plotH + 15} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gx}
                </text>
              </g>
            ))}
            {[-6, -4, -2, 0, 2, 4, 6].map((gy) => (
              <g key={`gy-${gy}`}>
                <line
                  x1={padL}
                  y1={toSvgY(gy)}
                  x2={padL + plotW}
                  y2={toSvgY(gy)}
                  className={gy === 0 ? 'stroke-stone-400 dark:stroke-slate-600' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gy === 0 ? 1.4 : 1}
                />
                <text x={padL - 8} y={toSvgY(gy) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath="url(#linPlotClip)">
              {sol.intervals.map((seg, i) => {
                const sx1 = seg.left === -Infinity ? padL : toSvgX(seg.left);
                const sx2 = seg.right === Infinity ? padL + plotW : toSvgX(seg.right);
                return (
                  <rect
                    key={i}
                    x={Math.min(sx1, sx2)}
                    y={padT}
                    width={Math.max(0, Math.abs(sx2 - sx1))}
                    height={plotH}
                    className="fill-[#1c2b8c]/10 dark:fill-[#7c92ff]/15"
                  />
                );
              })}

              <line
                x1={padL}
                y1={toSvgY(c)}
                x2={padL + plotW}
                y2={toSvgY(c)}
                className="stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />

              <line
                x1={toSvgX(xMin)}
                y1={toSvgY(a * xMin + b)}
                x2={toSvgX(xMax)}
                y2={toSvgY(a * xMax + b)}
                className="stroke-[#1c2b8c] dark:stroke-[#8ba0ff]"
                strokeWidth="2.6"
              />

              {sol.boundary !== null && sol.boundary >= xMin && sol.boundary <= xMax && (
                <>
                  <line
                    x1={toSvgX(sol.boundary)}
                    y1={toSvgY(c)}
                    x2={toSvgX(sol.boundary)}
                    y2={padT + plotH}
                    className="stroke-[#1c2b8c]/45 dark:stroke-[#8ba0ff]/45"
                    strokeWidth="1.3"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={toSvgX(sol.boundary)}
                    cy={toSvgY(c)}
                    r={5.5}
                    className={
                      isStrictOp(op)
                        ? 'fill-white dark:fill-slate-900 stroke-[#1c2b8c] dark:stroke-[#8ba0ff]'
                        : 'fill-[#1c2b8c] dark:fill-[#8ba0ff] stroke-white dark:stroke-slate-900'
                    }
                    strokeWidth="2.2"
                  />
                </>
              )}
            </g>

            <text x={padL + 8} y={padT + 14} className="fill-[#1c2b8c] dark:fill-[#8ba0ff] font-mono-math text-[10px] font-semibold">
              y = {formatLinearExpr(a, b)}
            </text>
            <text x={padL + plotW - 6} y={Math.max(padT + 14, Math.min(padT + plotH - 6, toSvgY(c) - 6))} textAnchor="end" className="fill-amber-700 dark:fill-amber-400 font-mono-math text-[10px] font-semibold">
              y = {formatDecimalShort(c)}
            </text>
          </svg>

          <div className="pt-3 mt-2 border-t border-stone-100 dark:border-slate-800">
            <NumberLineSvg intervals={sol.intervals} min={-8} max={8} height={64} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryMetric label="Despeje" value={despejeLatex} isMath />
          <SummaryMetric
            label={sol.flipped ? 'Signo invertido (a < 0)' : 'Sentido del signo'}
            value={sol.flipped ? `${op} → ${sol.effectiveOp}` : `Se mantiene (${op})`}
          />
          <SummaryMetric
            label="Conjunto solución"
            value={formatIntervalsLatex(sol.intervals)}
            isMath
            highlight
          />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-[#1c1917] dark:text-[#f3f0ea]">
            Parámetros de ax + b {op} c
          </h3>
          <button
            type="button"
            onClick={reset}
            title="Reiniciar valores"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2.5 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <SliderControl id="lin-a" label="Coeficiente a (pendiente)" value={a} min={-5} max={5} onChange={setA} />
        <SliderControl id="lin-b" label="Término independiente b" value={b} min={-6} max={6} onChange={setB} />
        <SliderControl id="lin-c" label="Cota derecha c" value={c} min={-6} max={6} onChange={setC} />

        <OpSelector value={op} onChange={setOp} />

        <div className="pt-2 border-t border-[#1c2b8c]/10 dark:border-[#748bff]/20 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
          {a < 0 ? (
            <span>
              Como <span className="font-mono-math font-semibold">a = {a} &lt; 0</span>, al dividir ambos lados entre <span className="font-mono-math">{a}</span> el sentido de la desigualdad se invierte a <span className="font-mono-math font-semibold">{sol.effectiveOp}</span>.
            </span>
          ) : a === 0 ? (
            <span>
              Con <span className="font-mono-math font-semibold">a = 0</span> la incógnita desaparece: queda <span className="font-mono-math">{b} {op} {c}</span>, que es {sol.alwaysTrue ? 'siempre cierta (ℝ)' : 'siempre falsa (∅)'}.
            </span>
          ) : (
            <span>
              Mueve <span className="font-mono-math">a</span> a un valor negativo para observar cómo la recta decrece y el intervalo solución cambia de lado.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. SEGUNDO GRADO LAB: ax^2 + bx + c (op) 0 + TABLA DE SIGNOS EN VIVO
============================================================================ */
function QuadraticLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const [op, setOp] = useState<InequalityOp>('≤');

  const reset = () => {
    setA(1);
    setB(-2);
    setC(-3);
    setOp('≤');
  };

  const sol = solveQuadraticInequality(a, b, c, op);
  const signTable = buildQuadraticSignTable(a, b, c, op);

  const W = 520;
  const H = 200;
  const xMin = -7;
  const xMax = 7;
  const yMin = -8;
  const yMax = 8;
  const padL = 38;
  const padR = 20;
  const padT = 16;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const samples = 140;
  const pathPts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const x = xMin + (i / samples) * (xMax - xMin);
    const y = a * x * x + b * x + c;
    const clampedY = Math.max(yMin - 4, Math.min(yMax + 4, y));
    pathPts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(clampedY).toFixed(1)}`);
  }

  const shadedPaths = sol.intervals
    .filter((seg) => !(Number.isFinite(seg.left) && Math.abs(seg.left - seg.right) < 1e-5))
    .map((seg) => {
      const startX = Math.max(xMin, seg.left);
      const endX = Math.min(xMax, seg.right);
      if (startX >= endX) return '';
      const steps = 60;
      const pts: string[] = [`M ${toSvgX(startX).toFixed(1)} ${toSvgY(0).toFixed(1)}`];
      for (let i = 0; i <= steps; i++) {
        const x = startX + (i / steps) * (endX - startX);
        const y = Math.max(yMin - 2, Math.min(yMax + 2, a * x * x + b * x + c));
        pts.push(`L ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
      }
      pts.push(`L ${toSvgX(endX).toFixed(1)} ${toSvgY(0).toFixed(1)} Z`);
      return pts.join(' ');
    })
    .filter(Boolean);

  const rootsLatex =
    sol.roots.length === 0
      ? 'Sin raíces reales'
      : sol.roots.length === 1
      ? `x = ${formatNumberLatex(sol.roots[0])}`
      : `x₁ = ${formatNumberLatex(sol.roots[0])}, x₂ = ${formatNumberLatex(sol.roots[1])}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-colors duration-300 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Parábola y tabla de signos en tiempo real
            </span>
            <MathDisplay
              expr={`${formatQuadExpr(a, b, c)} ${op} 0`}
              className="text-sm sm:text-base font-semibold text-[#1c2b8c] dark:text-[#96a9ff]"
            />
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Gráfica parabólica de la inecuación de segundo grado">
            <defs>
              <clipPath id="quadPlotClip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
              <g key={`qgx-${gx}`}>
                <line
                  x1={toSvgX(gx)}
                  y1={padT}
                  x2={toSvgX(gx)}
                  y2={padT + plotH}
                  className={gx === 0 ? 'stroke-stone-400 dark:stroke-slate-600' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gx === 0 ? 1.4 : 1}
                />
                <text x={toSvgX(gx)} y={padT + plotH + 15} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gx}
                </text>
              </g>
            ))}
            {[-6, -4, -2, 0, 2, 4, 6].map((gy) => (
              <g key={`qgy-${gy}`}>
                <line
                  x1={padL}
                  y1={toSvgY(gy)}
                  x2={padL + plotW}
                  y2={toSvgY(gy)}
                  className={gy === 0 ? 'stroke-stone-500 dark:stroke-slate-500' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gy === 0 ? 1.8 : 1}
                />
                <text x={padL - 8} y={toSvgY(gy) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath="url(#quadPlotClip)">
              {shadedPaths.map((d, i) => (
                <path key={i} d={d} className="fill-[#1c2b8c]/18 dark:fill-[#7c92ff]/24" />
              ))}

              <path
                d={pathPts.join(' ')}
                fill="none"
                className="stroke-[#1c2b8c] dark:stroke-[#8ba0ff]"
                strokeWidth="2.6"
              />

              {sol.vertex && sol.vertex.x >= xMin && sol.vertex.x <= xMax && sol.vertex.y >= yMin && sol.vertex.y <= yMax && (
                <circle cx={toSvgX(sol.vertex.x)} cy={toSvgY(sol.vertex.y)} r={3.5} className="fill-amber-600 dark:fill-amber-400" />
              )}

              {sol.roots.map((r, i) =>
                r >= xMin && r <= xMax ? (
                  <circle
                    key={`root-${i}`}
                    cx={toSvgX(r)}
                    cy={toSvgY(0)}
                    r={5.2}
                    className={
                      isStrictOp(op)
                        ? 'fill-white dark:fill-slate-900 stroke-[#1c2b8c] dark:stroke-[#8ba0ff]'
                        : 'fill-[#1c2b8c] dark:fill-[#8ba0ff] stroke-white dark:stroke-slate-900'
                    }
                    strokeWidth="2.2"
                  />
                ) : null
              )}
            </g>
          </svg>

          {/* Live Sign Table for Quadratic Inequality */}
          <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
            <SignTable data={signTable} title="Tabla de signos (2.º grado)" />
          </div>

          <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
            <NumberLineSvg intervals={sol.intervals} min={-7} max={7} height={60} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryMetric label="Discriminante (Δ = b² − 4ac)" value={`Δ = ${formatDecimalShort(sol.discriminant)}`} />
          <SummaryMetric label="Raíces reales" value={rootsLatex} isMath />
          <SummaryMetric label="Conjunto solución" value={formatIntervalsLatex(sol.intervals)} isMath highlight />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-[#1c1917] dark:text-[#f3f0ea]">
            Parámetros de ax² + bx + c {op} 0
          </h3>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2.5 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <SliderControl id="quad-a" label="Coeficiente cuadrático a" value={a} min={-3} max={3} step={0.5} onChange={setA} />
        <SliderControl id="quad-b" label="Coeficiente lineal b" value={b} min={-6} max={6} onChange={setB} />
        <SliderControl id="quad-c" label="Término independiente c" value={c} min={-6} max={6} onChange={setC} />

        <OpSelector value={op} onChange={setOp} />

        <div className="pt-2 border-t border-[#1c2b8c]/10 dark:border-[#748bff]/20 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
          {sol.discriminant < 0 ? (
            <span>
              Con <span className="font-mono-math font-semibold">Δ &lt; 0</span> no hay raíces reales: la tabla tiene un solo tramo con el signo de <span className="font-mono-math">a</span> ({a > 0 ? '+' : '−'}).
            </span>
          ) : Math.abs(sol.discriminant) < 1e-6 && a !== 0 ? (
            <span>
              Con <span className="font-mono-math font-semibold">Δ = 0</span> aparece una raíz doble: el factor cuadrado <span className="font-mono-math">(x − r)²</span> es siempre positivo salvo en el punto de tangencia donde vale 0.
            </span>
          ) : (
            <span>
              Observa cómo la tabla multiplica el signo de cada factor lineal en cada intervalo; donde coincide con <span className="font-mono-math font-semibold">{op} 0</span> se marca con ✓.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. FRACCIONES ALGEBRAICAS LAB: \frac{ax + b}{cx + d} (op) 0
============================================================================ */
function RationalLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(1);
  const [op, setOp] = useState<InequalityOp>('≥');

  const reset = () => {
    setA(1);
    setB(-2);
    setC(1);
    setD(1);
    setOp('≥');
  };

  const sol = solveRationalInequality(a, b, c, d, op);
  const signTable = buildRationalSignTable(a, b, c, d, op);

  const W = 520;
  const H = 185;
  const xMin = -7;
  const xMax = 7;
  const yMin = -6;
  const yMax = 6;
  const padL = 38;
  const padR = 20;
  const padT = 16;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const branches: string[] = [];
  let currentPts: string[] = [];
  const samples = 220;
  for (let i = 0; i <= samples; i++) {
    const x = xMin + (i / samples) * (xMax - xMin);
    const den = c * x + d;
    if (Math.abs(den) < 0.08) {
      if (currentPts.length > 1) branches.push(currentPts.join(' '));
      currentPts = [];
      continue;
    }
    const y = (a * x + b) / den;
    if (y < yMin - 6 || y > yMax + 6) {
      if (currentPts.length > 1) branches.push(currentPts.join(' '));
      currentPts = [];
      continue;
    }
    currentPts.push(`${currentPts.length === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
  }
  if (currentPts.length > 1) branches.push(currentPts.join(' '));

  const exprLatex = `\\frac{${formatLinearExpr(a, b)}}{${formatLinearExpr(c, d)}} ${op} 0`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-colors duration-300 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Gráfica racional y tabla de signos
            </span>
            <MathDisplay
              expr={exprLatex}
              className="text-sm sm:text-base font-semibold text-[#1c2b8c] dark:text-[#96a9ff]"
            />
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Gráfica de inecuación con fracción algebraica">
            <defs>
              <clipPath id="ratPlotClip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
              <g key={`rgx-${gx}`}>
                <line
                  x1={toSvgX(gx)}
                  y1={padT}
                  x2={toSvgX(gx)}
                  y2={padT + plotH}
                  className={gx === 0 ? 'stroke-stone-400 dark:stroke-slate-600' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gx === 0 ? 1.4 : 1}
                />
                <text x={toSvgX(gx)} y={padT + plotH + 15} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gx}
                </text>
              </g>
            ))}
            {[-4, -2, 0, 2, 4].map((gy) => (
              <g key={`rgy-${gy}`}>
                <line
                  x1={padL}
                  y1={toSvgY(gy)}
                  x2={padL + plotW}
                  y2={toSvgY(gy)}
                  className={gy === 0 ? 'stroke-stone-500 dark:stroke-slate-500' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gy === 0 ? 1.6 : 1}
                />
                <text x={padL - 8} y={toSvgY(gy) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath="url(#ratPlotClip)">
              {sol.intervals.map((seg, i) => {
                const sx1 = seg.left === -Infinity ? padL : toSvgX(seg.left);
                const sx2 = seg.right === Infinity ? padL + plotW : toSvgX(seg.right);
                return (
                  <rect
                    key={i}
                    x={Math.min(sx1, sx2)}
                    y={padT}
                    width={Math.max(0, Math.abs(sx2 - sx1))}
                    height={plotH}
                    className="fill-[#1c2b8c]/10 dark:fill-[#7c92ff]/16"
                  />
                );
              })}

              {sol.pole !== null && sol.pole >= xMin && sol.pole <= xMax && (
                <>
                  <line
                    x1={toSvgX(sol.pole)}
                    y1={padT}
                    x2={toSvgX(sol.pole)}
                    y2={padT + plotH}
                    className="stroke-rose-600 dark:stroke-rose-400"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                  <text
                    x={toSvgX(sol.pole) + 5}
                    y={padT + 13}
                    className="fill-rose-600 dark:fill-rose-400 font-mono-math text-[10px] font-semibold"
                  >
                    x ≠ {formatNumber(sol.pole)}
                  </text>
                </>
              )}

              {branches.map((dPath, i) => (
                <path key={i} d={dPath} fill="none" className="stroke-[#1c2b8c] dark:stroke-[#8ba0ff]" strokeWidth="2.4" />
              ))}

              {sol.zero !== null &&
                (sol.pole === null || Math.abs(sol.zero - sol.pole) > 1e-4) &&
                sol.zero >= xMin &&
                sol.zero <= xMax && (
                  <circle
                    cx={toSvgX(sol.zero)}
                    cy={toSvgY(0)}
                    r={5}
                    className={
                      isStrictOp(op)
                        ? 'fill-white dark:fill-slate-900 stroke-[#1c2b8c] dark:stroke-[#8ba0ff]'
                        : 'fill-[#1c2b8c] dark:fill-[#8ba0ff] stroke-white dark:stroke-slate-900'
                    }
                    strokeWidth="2.2"
                  />
                )}
            </g>
          </svg>

          {signTable.intervals.length > 0 && (
            <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
              <SignTable data={signTable} title="Tabla de signos del cociente" />
            </div>
          )}

          <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
            <NumberLineSvg
              intervals={sol.intervals}
              min={-7}
              max={7}
              excludedPoints={sol.pole !== null ? [sol.pole] : []}
              height={60}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryMetric
            label="Cero del numerador"
            value={sol.zero !== null ? `x = ${formatNumberLatex(sol.zero)}` : 'Ninguno'}
            isMath
          />
          <SummaryMetric
            label="Polo denominador (∄)"
            value={sol.pole !== null ? `x ≠ ${formatNumberLatex(sol.pole)}` : 'Ninguno'}
            isMath
          />
          <SummaryMetric
            label="Conjunto solución"
            value={formatIntervalsLatex(sol.intervals)}
            isMath
            highlight
          />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-[#1c1917] dark:text-[#f3f0ea]">
            Numerador y denominador
          </h3>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2.5 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SliderControl id="rat-a" label="Num: a" value={a} min={-4} max={4} onChange={setA} />
          <SliderControl id="rat-b" label="Num: b" value={b} min={-6} max={6} onChange={setB} />
          <SliderControl id="rat-c" label="Den: c" value={c} min={-4} max={4} onChange={setC} />
          <SliderControl id="rat-d" label="Den: d" value={d} min={-6} max={6} onChange={setD} />
        </div>

        <OpSelector value={op} onChange={setOp} />

        <div className="pt-2 border-t border-[#1c2b8c]/10 dark:border-[#748bff]/20 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
          Aunque el signo sea <span className="font-mono-math font-semibold">≤</span> o <span className="font-mono-math font-semibold">≥</span>, el valor que anula el denominador aparece con <span className="font-mono-math font-semibold text-rose-600 dark:text-rose-400">∄</span> en la tabla y siempre queda abierto en el resultado.
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. DOMINIOS CON RAÍCES Y LOGARITMOS LAB
============================================================================ */
function DomainsLab() {
  const [kind, setKind] = useState<'sqrt' | 'invSqrt' | 'log'>('sqrt');
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [c, setC] = useState(-1);
  const [d, setD] = useState(3);

  const reset = () => {
    setA(1);
    setB(2);
    setC(-1);
    setD(3);
  };

  // sqrt requires >= 0; 1/sqrt and log require strictly > 0
  const reqOp: InequalityOp = kind === 'sqrt' ? '≥' : '>';
  const sol = solveRationalInequality(a, b, c, d, reqOp);
  const signTable = buildRationalSignTable(a, b, c, d, reqOp);

  const innerFrac = `\\frac{${formatLinearExpr(a, b)}}{${formatLinearExpr(c, d)}}`;
  const fullExpr =
    kind === 'sqrt'
      ? `f(x) = \\sqrt{${innerFrac}}`
      : kind === 'invSqrt'
      ? `f(x) = \\frac{1}{\\sqrt{${innerFrac}}}`
      : `f(x) = \\log\\left(${innerFrac}\\right)`.replace('\\left(', '(').replace('\\right)', ')');

  const conditionLatex = `${innerFrac} ${reqOp} 0`;

  const W = 520;
  const H = 175;
  const xMin = -7;
  const xMax = 7;
  const yMin = -5;
  const yMax = 5;
  const padL = 38;
  const padR = 20;
  const padT = 16;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  // Plot actual f(x) only where defined!
  const branches: string[] = [];
  let pts: string[] = [];
  const samples = 240;
  for (let i = 0; i <= samples; i++) {
    const x = xMin + (i / samples) * (xMax - xMin);
    const den = c * x + d;
    if (Math.abs(den) < 0.06) {
      if (pts.length > 1) branches.push(pts.join(' '));
      pts = [];
      continue;
    }
    const q = (a * x + b) / den;
    let y: number | null = null;
    if (kind === 'sqrt' && q >= 0) y = Math.sqrt(q);
    else if (kind === 'invSqrt' && q > 0.01) y = 1 / Math.sqrt(q);
    else if (kind === 'log' && q > 0.01) y = Math.log10(q) * 2;

    if (y === null || !Number.isFinite(y) || y < yMin - 3 || y > yMax + 3) {
      if (pts.length > 1) branches.push(pts.join(' '));
      pts = [];
      continue;
    }
    pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
  }
  if (pts.length > 1) branches.push(pts.join(' '));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-colors duration-300 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Zona real donde la expresión está definida
            </span>
            <MathDisplay
              expr={fullExpr}
              className="text-sm sm:text-base font-semibold text-[#1c2b8c] dark:text-[#96a9ff]"
            />
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Dominio de definición de la función">
            <defs>
              <clipPath id="domPlotClip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
              <g key={`dgx-${gx}`}>
                <line
                  x1={toSvgX(gx)}
                  y1={padT}
                  x2={toSvgX(gx)}
                  y2={padT + plotH}
                  className={gx === 0 ? 'stroke-stone-400 dark:stroke-slate-600' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gx === 0 ? 1.4 : 1}
                />
                <text x={toSvgX(gx)} y={padT + plotH + 15} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gx}
                </text>
              </g>
            ))}
            {[-4, -2, 0, 2, 4].map((gy) => (
              <g key={`dgy-${gy}`}>
                <line
                  x1={padL}
                  y1={toSvgY(gy)}
                  x2={padL + plotW}
                  y2={toSvgY(gy)}
                  className={gy === 0 ? 'stroke-stone-500 dark:stroke-slate-500' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={gy === 0 ? 1.6 : 1}
                />
                <text x={padL - 8} y={toSvgY(gy) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath="url(#domPlotClip)">
              {sol.intervals.map((seg, i) => {
                const sx1 = seg.left === -Infinity ? padL : toSvgX(seg.left);
                const sx2 = seg.right === Infinity ? padL + plotW : toSvgX(seg.right);
                return (
                  <rect
                    key={i}
                    x={Math.min(sx1, sx2)}
                    y={padT}
                    width={Math.max(0, Math.abs(sx2 - sx1))}
                    height={plotH}
                    className="fill-[#1c2b8c]/12 dark:fill-[#7c92ff]/18"
                  />
                );
              })}

              {sol.pole !== null && sol.pole >= xMin && sol.pole <= xMax && (
                <line
                  x1={toSvgX(sol.pole)}
                  y1={padT}
                  x2={toSvgX(sol.pole)}
                  y2={padT + plotH}
                  className="stroke-rose-600 dark:stroke-rose-400"
                  strokeWidth="1.6"
                  strokeDasharray="5 4"
                />
              )}

              {branches.map((dPath, i) => (
                <path key={i} d={dPath} fill="none" className="stroke-[#1c2b8c] dark:stroke-[#8ba0ff]" strokeWidth="2.5" />
              ))}
            </g>
          </svg>

          {signTable.intervals.length > 0 && (
            <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
              <SignTable data={signTable} title={`Tabla de signos para ${kind === 'sqrt' ? 'radicando ≥ 0' : 'argumento > 0'}`} />
            </div>
          )}

          <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
            <NumberLineSvg
              intervals={sol.intervals}
              min={-7}
              max={7}
              excludedPoints={sol.pole !== null ? [sol.pole] : []}
              height={60}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryMetric label="Condición exigida" value={conditionLatex} isMath />
          <SummaryMetric
            label="Restricción en cero"
            value={kind === 'sqrt' ? 'Se incluye (√0 = 0)' : 'Excluido (estricto > 0)'}
          />
          <SummaryMetric label="Dominio Dom(f)" value={formatIntervalsLatex(sol.intervals)} isMath highlight />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-[#1c1917] dark:text-[#f3f0ea]">
            Tipo de expresión
          </h3>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2.5 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-[#1c2b8c]/15 dark:border-slate-700">
          {[
            { id: 'sqrt' as const, expr: '\\sqrt{\\frac{P}{Q}}' },
            { id: 'invSqrt' as const, expr: '\\frac{1}{\\sqrt{P/Q}}'.replace('P/Q', '\\frac{P}{Q}') },
            { id: 'log' as const, expr: 'log(\\frac{P}{Q})' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setKind(item.id)}
              className={`min-h-[44px] py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer flex items-center justify-center ${
                kind === item.id
                  ? 'bg-[#1c2b8c] dark:bg-[#4f67e8] text-white shadow-sm'
                  : 'text-stone-700 dark:text-slate-300 hover:bg-[#1c2b8c]/8 dark:hover:bg-slate-800'
              }`}
            >
              <MathDisplay expr={item.expr} compact className="justify-center" />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SliderControl id="dom-a" label="Num: a" value={a} min={-4} max={4} onChange={setA} />
          <SliderControl id="dom-b" label="Num: b" value={b} min={-6} max={6} onChange={setB} />
          <SliderControl id="dom-c" label="Den: c" value={c} min={-4} max={4} onChange={setC} />
          <SliderControl id="dom-d" label="Den: d" value={d} min={-6} max={6} onChange={setD} />
        </div>

        <div className="pt-2 border-t border-[#1c2b8c]/10 dark:border-[#748bff]/20 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
          {kind === 'sqrt' && (
            <span>
              En una raíz cuadrada en el numerador, el radicando puede ser cero (<span className="font-mono-math font-semibold">≥ 0</span>), pero el denominador sigue estando excluido.
            </span>
          )}
          {kind === 'invSqrt' && (
            <span>
              Si la raíz cuadrada está en el denominador, no puede anularse: exigimos radicando estrictamente positivo (<span className="font-mono-math font-semibold">&gt; 0</span>).
            </span>
          )}
          {kind === 'log' && (
            <span>
              El logaritmo real solo existe para argumentos estrictamente positivos (<span className="font-mono-math font-semibold">&gt; 0</span>): ni ceros ni polos se incluyen.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. SISTEMAS DE INECUACIONES LAB (1D recta real & 2D semiplano)
============================================================================ */
function SystemsLab() {
  const [mode, setMode] = useState<'1d' | '2d'>('1d');

  const [a1, setA1] = useState(1);
  const [b1, setB1] = useState(2);
  const [op1, setOp1] = useState<InequalityOp>('≥');
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-3);
  const [op2, setOp2] = useState<InequalityOp>('<');

  const [m1, setM1] = useState(-1);
  const [n1, setN1] = useState(5);
  const [op2d1, setOp2d1] = useState<InequalityOp>('≤');
  const [m2, setM2] = useState(1);
  const [n2, setN2] = useState(-1);
  const [op2d2, setOp2d2] = useState<InequalityOp>('≥');
  const [firstQuad, setFirstQuad] = useState(true);
  const [testX, setTestX] = useState(2);
  const [testY, setTestY] = useState(2);

  const reset = () => {
    if (mode === '1d') {
      setA1(1);
      setB1(2);
      setOp1('≥');
      setA2(1);
      setB2(-3);
      setOp2('<');
    } else {
      setM1(-1);
      setN1(5);
      setOp2d1('≤');
      setM2(1);
      setN2(-1);
      setOp2d2('≥');
      setFirstQuad(true);
      setTestX(2);
      setTestY(2);
    }
  };

  if (mode === '1d') {
    const s1 = solveLinearInequality(a1, b1, op1, 0);
    const s2 = solveLinearInequality(a2, b2, op2, 0);
    const inter = intersectIntervals(s1.intervals, s2.intervals);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-colors duration-300 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                Intersección de conjuntos en la recta real
              </span>
              <span className="font-mono-math text-xs sm:text-sm font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
                {`{ ${formatLinearExpr(a1, b1)} ${op1} 0 ; ${formatLinearExpr(a2, b2)} ${op2} 0 }`}
              </span>
            </div>

            <NumberLineSvg
              intervals={s1.intervals}
              min={-7}
              max={7}
              label={`S₁ : ${formatLinearExpr(a1, b1)} ${op1} 0  ⇒  ${formatIntervalsCompact(s1.intervals)}`}
              accentColor="#0284c7"
              height={70}
            />
            <NumberLineSvg
              intervals={s2.intervals}
              min={-7}
              max={7}
              label={`S₂ : ${formatLinearExpr(a2, b2)} ${op2} 0  ⇒  ${formatIntervalsCompact(s2.intervals)}`}
              accentColor="#d97706"
              height={70}
            />
            <div className="pt-2 border-t border-stone-200 dark:border-slate-800">
              <NumberLineSvg
                intervals={inter}
                min={-7}
                max={7}
                label={`Solución común (S₁ ∩ S₂) : ${formatIntervalsCompact(inter)}`}
                height={72}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SummaryMetric label="Solución 1 (S₁)" value={formatIntervalsLatex(s1.intervals)} isMath />
            <SummaryMetric label="Solución 2 (S₂)" value={formatIntervalsLatex(s2.intervals)} isMath />
            <SummaryMetric label="Intersección (S₁ ∩ S₂)" value={formatIntervalsLatex(inter)} isMath highlight />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-[#1c2b8c]/15 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setMode('1d')}
                className="px-3 py-1 text-xs font-semibold rounded-md bg-[#1c2b8c] dark:bg-[#4f67e8] text-white cursor-pointer whitespace-nowrap"
              >
                1 incógnita
              </button>
              <button
                type="button"
                onClick={() => setMode('2d')}
                className="px-3 py-1 text-xs font-medium rounded-md text-stone-600 dark:text-slate-300 hover:text-[#1c1917] dark:hover:text-white cursor-pointer whitespace-nowrap"
              >
                2 incógnitas
              </button>
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
              Inecuación 1: {formatLinearExpr(a1, b1)} {op1} 0
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SliderControl id="s1-a" label="a₁" value={a1} min={-4} max={4} onChange={setA1} />
              <SliderControl id="s1-b" label="b₁" value={b1} min={-6} max={6} onChange={setB1} />
            </div>
            <OpSelector value={op1} onChange={setOp1} label="Signo 1" />
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#1c2b8c]/10 dark:border-[#748bff]/20">
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              Inecuación 2: {formatLinearExpr(a2, b2)} {op2} 0
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SliderControl id="s2-a" label="a₂" value={a2} min={-4} max={4} onChange={setA2} />
              <SliderControl id="s2-b" label="b₂" value={b2} min={-6} max={6} onChange={setB2} />
            </div>
            <OpSelector value={op2} onChange={setOp2} label="Signo 2" />
          </div>
        </div>
      </div>
    );
  }

  const bounds = { minX: -2, maxX: 8, minY: -2, maxY: 8 };
  const constraints: HalfPlane2D[] = [
    { a: -m1, b: 1, op: op2d1, c: n1 },
    { a: -m2, b: 1, op: op2d2, c: n2 },
  ];
  if (firstQuad) {
    constraints.push({ a: 1, b: 0, op: '≥', c: 0 });
    constraints.push({ a: 0, b: 1, op: '≥', c: 0 });
  }

  const poly = computeFeasibleRegion2D(constraints, bounds);
  const W = 520;
  const H = 265;
  const padL = 38;
  const padR = 20;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toSvgX = (x: number) => padL + ((x - bounds.minX) / (bounds.maxX - bounds.minX)) * plotW;
  const toSvgY = (y: number) => padT + ((bounds.maxY - y) / (bounds.maxY - bounds.minY)) * plotH;

  const polyPoints = poly.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`).join(' ');

  const inter2D =
    Math.abs(m1 - m2) > 1e-5
      ? { x: (n2 - n1) / (m1 - m2), y: m1 * ((n2 - n1) / (m1 - m2)) + n1 }
      : null;

  const pSatisfies1 = evalOp(testY, op2d1, m1 * testX + n1);
  const pSatisfies2 = evalOp(testY, op2d2, m2 * testX + n2);
  const pSatisfiesQuad = !firstQuad || (testX >= 0 && testY >= 0);
  const pointInside = pSatisfies1 && pSatisfies2 && pSatisfiesQuad;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-colors duration-300">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Región factible en el plano cartesiano
            </span>
            <span className="font-mono-math text-xs sm:text-sm font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
              y {op2d1} {formatLinearExpr(m1, n1)} · y {op2d2} {formatLinearExpr(m2, n2)}
            </span>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Región factible de sistema de inecuaciones con dos incógnitas">
            <defs>
              <clipPath id="sys2dClip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {[-2, 0, 2, 4, 6, 8].map((g) => (
              <g key={`g2-${g}`}>
                <line
                  x1={toSvgX(g)}
                  y1={padT}
                  x2={toSvgX(g)}
                  y2={padT + plotH}
                  className={g === 0 ? 'stroke-stone-500 dark:stroke-slate-500' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={g === 0 ? 1.6 : 1}
                />
                <text x={toSvgX(g)} y={padT + plotH + 15} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {g}
                </text>
                <line
                  x1={padL}
                  y1={toSvgY(g)}
                  x2={padL + plotW}
                  y2={toSvgY(g)}
                  className={g === 0 ? 'stroke-stone-500 dark:stroke-slate-500' : 'stroke-stone-200/75 dark:stroke-slate-800'}
                  strokeWidth={g === 0 ? 1.6 : 1}
                />
                <text x={padL - 8} y={toSvgY(g) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {g}
                </text>
              </g>
            ))}

            <g clipPath="url(#sys2dClip)">
              {poly.length >= 3 && (
                <polygon
                  points={polyPoints}
                  className="fill-[#1c2b8c]/22 dark:fill-[#7c92ff]/28 stroke-[#1c2b8c]/50 dark:stroke-[#7c92ff]/50"
                  strokeWidth="1"
                />
              )}

              <line
                x1={toSvgX(bounds.minX)}
                y1={toSvgY(m1 * bounds.minX + n1)}
                x2={toSvgX(bounds.maxX)}
                y2={toSvgY(m1 * bounds.maxX + n1)}
                stroke="#0284c7"
                strokeWidth="2.4"
                strokeDasharray={isStrictOp(op2d1) ? '6 4' : undefined}
              />

              <line
                x1={toSvgX(bounds.minX)}
                y1={toSvgY(m2 * bounds.minX + n2)}
                x2={toSvgX(bounds.maxX)}
                y2={toSvgY(m2 * bounds.maxX + n2)}
                stroke="#d97706"
                strokeWidth="2.4"
                strokeDasharray={isStrictOp(op2d2) ? '6 4' : undefined}
              />

              {inter2D &&
                inter2D.x >= bounds.minX &&
                inter2D.x <= bounds.maxX &&
                inter2D.y >= bounds.minY &&
                inter2D.y <= bounds.maxY && (
                  <g>
                    <circle
                      cx={toSvgX(inter2D.x)}
                      cy={toSvgY(inter2D.y)}
                      r={4.5}
                      className="fill-[#1c2b8c] dark:fill-[#96a9ff] stroke-white dark:stroke-slate-900"
                      strokeWidth="1.8"
                    />
                    <text
                      x={toSvgX(inter2D.x) + 8}
                      y={toSvgY(inter2D.y) - 6}
                      className="fill-[#1c1917] dark:fill-slate-200 font-mono-math text-[10px] font-semibold"
                    >
                      ({formatNumber(inter2D.x)}, {formatNumber(inter2D.y)})
                    </text>
                  </g>
                )}

              <g>
                <circle
                  cx={toSvgX(testX)}
                  cy={toSvgY(testY)}
                  r={6}
                  className={
                    pointInside
                      ? 'fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-slate-900'
                      : 'fill-rose-600 dark:fill-rose-400 stroke-white dark:stroke-slate-900'
                  }
                  strokeWidth="2.2"
                />
                <text
                  x={toSvgX(testX) + 9}
                  y={toSvgY(testY) + 4}
                  className={`font-mono-math text-[11px] font-bold ${
                    pointInside ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300'
                  }`}
                >
                  P({testX}, {testY})
                </text>
              </g>
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryMetric
            label="Corte entre rectas"
            value={inter2D ? `(${formatNumberLatex(inter2D.x)}, ${formatNumberLatex(inter2D.y)})` : 'Paralelas'}
            isMath={Boolean(inter2D)}
          />
          <SummaryMetric label="Punto de prueba P" value={`P(${testX}, ${testY})`} />
          <SummaryMetric
            label="¿Pertenece a la región?"
            value={pointInside ? '✓ Sí cumple el sistema' : '✕ Fuera de la región'}
            highlight={pointInside}
          />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-[#1c2b8c]/15 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setMode('1d')}
              className="px-3 py-1 text-xs font-medium rounded-md text-stone-600 dark:text-slate-300 hover:text-[#1c1917] dark:hover:text-white cursor-pointer whitespace-nowrap"
            >
              1 incógnita
            </button>
            <button
              type="button"
              onClick={() => setMode('2d')}
              className="px-3 py-1 text-xs font-semibold rounded-md bg-[#1c2b8c] dark:bg-[#4f67e8] text-white cursor-pointer whitespace-nowrap"
            >
              2 incógnitas
            </button>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SliderControl id="m1" label="Recta 1: m₁" value={m1} min={-2} max={2} step={0.5} onChange={setM1} />
          <SliderControl id="n1" label="Recta 1: n₁" value={n1} min={-2} max={7} onChange={setN1} />
          <SliderControl id="m2" label="Recta 2: m₂" value={m2} min={-2} max={2} step={0.5} onChange={setM2} />
          <SliderControl id="n2" label="Recta 2: n₂" value={n2} min={-3} max={6} onChange={setN2} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <OpSelector value={op2d1} onChange={setOp2d1} label="Signo Recta 1" />
          <OpSelector value={op2d2} onChange={setOp2d2} label="Signo Recta 2" />
        </div>

        <div className="pt-2 border-t border-[#1c2b8c]/10 dark:border-[#748bff]/20 space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            <SliderControl id="px" label="Punto prueba x₀" value={testX} min={-1} max={7} step={0.5} onChange={setTestX} />
            <SliderControl id="py" label="Punto prueba y₀" value={testY} min={-1} max={7} step={0.5} onChange={setTestY} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={firstQuad}
              onChange={(e) => setFirstQuad(e.target.checked)}
              className="rounded accent-[#1c2b8c] dark:accent-[#7c92ff] w-4 h-4"
            />
            Restringir al primer cuadrante (x ≥ 0, y ≥ 0)
          </label>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6. PROBLEMAS APLICADOS LAB (3 Escenarios Interactivos)
============================================================================ */
function ProblemsLab() {
  const [scenario, setScenario] = useState<'tarifas' | 'taller' | 'dron'>('tarifas');

  const [fijaA, setFijaA] = useState(18);
  const [rateA, setRateA] = useState(1.5);
  const [fijaB, setFijaB] = useState(8);
  const [rateB, setRateB] = useState(3.5);

  const [horasMadera, setHorasMadera] = useState(10);
  const [horasPintura, setHorasPintura] = useState(10);
  const [mesas, setMesas] = useState(2);
  const [sillas, setSillas] = useState(3);

  const [v0, setV0] = useState(25);
  const [h0, setH0] = useState(5);
  const [hMin, setHMin] = useState(25);

  const reset = () => {
    if (scenario === 'tarifas') {
      setFijaA(18);
      setRateA(1.5);
      setFijaB(8);
      setRateB(3.5);
    } else if (scenario === 'taller') {
      setHorasMadera(10);
      setHorasPintura(10);
      setMesas(2);
      setSillas(3);
    } else {
      setV0(25);
      setH0(5);
      setHMin(25);
    }
  };

  const ScenarioSwitcher = (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1 p-1 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-[#1c2b8c]/15 dark:border-slate-700 overflow-x-auto">
        {[
          { id: 'tarifas' as const, label: 'Tarifas' },
          { id: 'taller' as const, label: 'Producción 2D' },
          { id: 'dron' as const, label: 'Altura (2.º)' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setScenario(item.id)}
            className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              scenario === item.id
                ? 'bg-[#1c2b8c] dark:bg-[#4f67e8] text-white font-semibold'
                : 'text-stone-600 dark:text-slate-300 font-medium hover:text-[#1c1917] dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={reset}
        className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] px-2 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  if (scenario === 'tarifas') {
    const solRaw = solveLinearInequality(rateA - rateB, fijaA - fijaB, '<', 0);
    const validForPos = intersectIntervals(solRaw.intervals, [
      { left: 0, right: Infinity, leftClosed: true, rightClosed: false },
    ]);
    const breakEven = Math.abs(rateA - rateB) > 1e-5 ? (fijaB - fijaA) / (rateA - rateB) : null;

    const W = 520;
    const H = 220;
    const padL = 44;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xMax = 15;
    const yMax = 65;
    const toSvgX = (x: number) => padL + (x / xMax) * plotW;
    const toSvgY = (y: number) => padT + ((yMax - y) / yMax) * plotH;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
              <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                ¿Cuándo compensa la Tarifa A frente a la Tarifa B?
              </span>
              <span className="font-mono-math text-xs sm:text-sm font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
                {fijaA} + {formatDecimalShort(rateA)}x &lt; {fijaB} + {formatDecimalShort(rateB)}x
              </span>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Comparativa gráfica de tarifas">
              <defs>
                <clipPath id="tarifaClip">
                  <rect x={padL} y={padT} width={plotW} height={plotH} />
                </clipPath>
              </defs>

              {[0, 3, 6, 9, 12, 15].map((gx) => (
                <g key={gx}>
                  <line x1={toSvgX(gx)} y1={padT} x2={toSvgX(gx)} y2={padT + plotH} className="stroke-stone-200/75 dark:stroke-slate-800" />
                  <text x={toSvgX(gx)} y={padT + plotH + 16} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                    {gx} GB
                  </text>
                </g>
              ))}
              {[0, 20, 40, 60].map((gy) => (
                <g key={gy}>
                  <line x1={padL} y1={toSvgY(gy)} x2={padL + plotW} y2={toSvgY(gy)} className="stroke-stone-200/75 dark:stroke-slate-800" />
                  <text x={padL - 8} y={toSvgY(gy) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                    {gy}€
                  </text>
                </g>
              ))}

              <g clipPath="url(#tarifaClip)">
                {validForPos.map((seg, i) => {
                  const sx1 = toSvgX(Math.max(0, seg.left));
                  const sx2 = toSvgX(Math.min(xMax, seg.right));
                  return (
                    <rect
                      key={i}
                      x={sx1}
                      y={padT}
                      width={Math.max(0, sx2 - sx1)}
                      height={plotH}
                      className="fill-[#1c2b8c]/10 dark:fill-[#7c92ff]/16"
                    />
                  );
                })}

                <line x1={toSvgX(0)} y1={toSvgY(fijaA)} x2={toSvgX(xMax)} y2={toSvgY(fijaA + rateA * xMax)} className="stroke-[#1c2b8c] dark:stroke-[#8ba0ff]" strokeWidth="2.5" />
                <line x1={toSvgX(0)} y1={toSvgY(fijaB)} x2={toSvgX(xMax)} y2={toSvgY(fijaB + rateB * xMax)} stroke="#d97706" strokeWidth="2.5" />

                {breakEven !== null && breakEven >= 0 && breakEven <= xMax && (
                  <>
                    <line x1={toSvgX(breakEven)} y1={toSvgY(fijaA + rateA * breakEven)} x2={toSvgX(breakEven)} y2={padT + plotH} className="stroke-[#1c2b8c]/45 dark:stroke-[#8ba0ff]/45" strokeDasharray="4 3" />
                    <circle cx={toSvgX(breakEven)} cy={toSvgY(fijaA + rateA * breakEven)} r={5} className="fill-white dark:fill-slate-900 stroke-[#1c2b8c] dark:stroke-[#8ba0ff]" strokeWidth="2.2" />
                  </>
                )}
              </g>

              <text x={padL + 8} y={padT + 14} className="fill-[#1c2b8c] dark:fill-[#8ba0ff] font-mono-math text-[10px] font-semibold">
                Tarifa A: {fijaA} + {formatDecimalShort(rateA)}x
              </text>
              <text x={padL + 8} y={padT + 28} className="fill-amber-700 dark:fill-amber-400 font-mono-math text-[10px] font-semibold">
                Tarifa B: {fijaB} + {formatDecimalShort(rateB)}x
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SummaryMetric
              label="Punto de equilibrio"
              value={breakEven !== null && breakEven >= 0 ? `${formatNumberLatex(breakEven)} GB` : 'Sin cruce (x ≥ 0)'}
              isMath={breakEven !== null && breakEven >= 0}
            />
            <SummaryMetric
              label="Coste en el cruce"
              value={breakEven !== null && breakEven >= 0 ? `${formatDecimalShort(fijaA + rateA * breakEven)} €` : '—'}
            />
            <SummaryMetric
              label="Tarifa A más barata"
              value={validForPos.length === 0 ? 'Nunca (∅)' : `${formatIntervalsLatex(validForPos)} GB`}
              isMath={validForPos.length > 0}
              highlight
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-3.5">
          {ScenarioSwitcher}
          <SliderControl id="fa" label="Tarifa A · Cuota fija" value={fijaA} min={5} max={30} unit="€" onChange={setFijaA} />
          <SliderControl id="ra" label="Tarifa A · Precio por GB" value={rateA} min={0.5} max={4} step={0.5} unit="€/GB" onChange={setRateA} />
          <SliderControl id="fb" label="Tarifa B · Cuota fija" value={fijaB} min={0} max={25} unit="€" onChange={setFijaB} />
          <SliderControl id="rb" label="Tarifa B · Precio por GB" value={rateB} min={0.5} max={5} step={0.5} unit="€/GB" onChange={setRateB} />
        </div>
      </div>
    );
  }

  if (scenario === 'taller') {
    const bounds = { minX: 0, maxX: 10, minY: 0, maxY: 10 };
    const constraints: HalfPlane2D[] = [
      { a: 2, b: 1, op: '≤', c: horasMadera },
      { a: 1, b: 2, op: '≤', c: horasPintura },
      { a: 1, b: 0, op: '≥', c: 0 },
      { a: 0, b: 1, op: '≥', c: 0 },
    ];
    const poly = computeFeasibleRegion2D(constraints, bounds);
    const W = 520;
    const H = 225;
    const padL = 42;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const toSvgX = (x: number) => padL + (x / 10) * plotW;
    const toSvgY = (y: number) => padT + ((10 - y) / 10) * plotH;

    const okMadera = 2 * mesas + sillas <= horasMadera;
    const okPintura = mesas + 2 * sillas <= horasPintura;
    const feasible = okMadera && okPintura;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
              <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                Región de producción factible (x mesas, y sillas)
              </span>
              <span className="font-mono-math text-xs sm:text-sm font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
                2x + y ≤ {horasMadera} · x + 2y ≤ {horasPintura}
              </span>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Región factible de producción en taller">
              <defs>
                <clipPath id="tallerClip">
                  <rect x={padL} y={padT} width={plotW} height={plotH} />
                </clipPath>
              </defs>

              {[0, 2, 4, 6, 8, 10].map((g) => (
                <g key={g}>
                  <line x1={toSvgX(g)} y1={padT} x2={toSvgX(g)} y2={padT + plotH} className="stroke-stone-200/75 dark:stroke-slate-800" />
                  <text x={toSvgX(g)} y={padT + plotH + 16} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                    {g}
                  </text>
                  <line x1={padL} y1={toSvgY(g)} x2={padL + plotW} y2={toSvgY(g)} className="stroke-stone-200/75 dark:stroke-slate-800" />
                  <text x={padL - 8} y={toSvgY(g) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                    {g}
                  </text>
                </g>
              ))}

              <g clipPath="url(#tallerClip)">
                {poly.length >= 3 && (
                  <polygon
                    points={poly.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`).join(' ')}
                    className="fill-[#1c2b8c]/20 dark:fill-[#7c92ff]/28 stroke-[#1c2b8c] dark:stroke-[#8ba0ff]"
                    strokeWidth="1.5"
                  />
                )}
                <line x1={toSvgX(0)} y1={toSvgY(horasMadera)} x2={toSvgX(horasMadera / 2)} y2={toSvgY(0)} stroke="#0284c7" strokeWidth="2.2" />
                <line x1={toSvgX(0)} y1={toSvgY(horasPintura / 2)} x2={toSvgX(horasPintura)} y2={toSvgY(0)} stroke="#d97706" strokeWidth="2.2" />

                <circle
                  cx={toSvgX(mesas)}
                  cy={toSvgY(sillas)}
                  r={6}
                  className={
                    feasible
                      ? 'fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-slate-900'
                      : 'fill-rose-600 dark:fill-rose-400 stroke-white dark:stroke-slate-900'
                  }
                  strokeWidth="2.2"
                />
                <text
                  x={toSvgX(mesas) + 8}
                  y={toSvgY(sillas) - 6}
                  className={`font-mono-math text-[11px] font-bold ${
                    feasible ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300'
                  }`}
                >
                  ({mesas}, {sillas})
                </text>
              </g>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SummaryMetric label="Horas carpintería" value={`${2 * mesas + sillas} / ${horasMadera} h`} />
            <SummaryMetric label="Horas barniz" value={`${mesas + 2 * sillas} / ${horasPintura} h`} />
            <SummaryMetric
              label="Plan de producción"
              value={feasible ? '✓ Factible' : '✕ Supera capacidad'}
              highlight={feasible}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-3.5">
          {ScenarioSwitcher}
          <SliderControl id="hm" label="Límite carpintería (2x + y)" value={horasMadera} min={4} max={16} unit="h" onChange={setHorasMadera} />
          <SliderControl id="hp" label="Límite barniz (x + 2y)" value={horasPintura} min={4} max={16} unit="h" onChange={setHorasPintura} />
          <SliderControl id="mx" label="Mesas a fabricar (x)" value={mesas} min={0} max={8} onChange={setMesas} />
          <SliderControl id="sy" label="Sillas a fabricar (y)" value={sillas} min={0} max={8} onChange={setSillas} />
        </div>
      </div>
    );
  }

  const sol = solveQuadraticInequality(-5, v0, h0 - hMin, '≥');
  const posSol = intersectIntervals(sol.intervals, [
    { left: 0, right: Infinity, leftClosed: true, rightClosed: false },
  ]);
  const duration =
    posSol.length === 1 && Number.isFinite(posSol[0].right)
      ? Math.max(0, posSol[0].right - posSol[0].left)
      : 0;
  const maxHeight = h0 + (v0 * v0) / 20;

  const W = 520;
  const H = 220;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const tMax = 7;
  const yMax = 65;
  const toSvgX = (t: number) => padL + (t / tMax) * plotW;
  const toSvgY = (h: number) => padT + ((yMax - h) / yMax) * plotH;

  const curvePts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const t = (i / 100) * tMax;
    const h = -5 * t * t + v0 * t + h0;
    if (h >= -5) {
      curvePts.push(`${curvePts.length === 0 ? 'M' : 'L'} ${toSvgX(t).toFixed(1)} ${toSvgY(Math.max(0, Math.min(yMax, h))).toFixed(1)}`);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
            <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Tiempo en que la altura supera el umbral mínimo
            </span>
            <span className="font-mono-math text-xs sm:text-sm font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
              -5t² + {v0}t + {h0} ≥ {hMin}
            </span>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Trayectoria parabólica respecto a una altura mínima">
            <defs>
              <clipPath id="dronClip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {[0, 1, 2, 3, 4, 5, 6, 7].map((t) => (
              <g key={t}>
                <line x1={toSvgX(t)} y1={padT} x2={toSvgX(t)} y2={padT + plotH} className="stroke-stone-200/75 dark:stroke-slate-800" />
                <text x={toSvgX(t)} y={padT + plotH + 16} textAnchor="middle" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {t}s
                </text>
              </g>
            ))}
            {[0, 20, 40, 60].map((gy) => (
              <g key={gy}>
                <line x1={padL} y1={toSvgY(gy)} x2={padL + plotW} y2={toSvgY(gy)} className="stroke-stone-200/75 dark:stroke-slate-800" />
                <text x={padL - 8} y={toSvgY(gy) + 3.5} textAnchor="end" className="fill-stone-400 dark:fill-slate-500 font-mono-math text-[10px]">
                  {gy}m
                </text>
              </g>
            ))}

            <g clipPath="url(#dronClip)">
              {posSol.map((seg, idx) => (
                <rect
                  key={idx}
                  x={toSvgX(seg.left)}
                  y={padT}
                  width={Math.max(0, toSvgX(Math.min(tMax, seg.right)) - toSvgX(seg.left))}
                  height={plotH}
                  className="fill-[#1c2b8c]/10 dark:fill-[#7c92ff]/16"
                />
              ))}

              <line x1={padL} y1={toSvgY(hMin)} x2={padL + plotW} y2={toSvgY(hMin)} stroke="#d97706" strokeWidth="1.8" strokeDasharray="6 4" />
              <path d={curvePts.join(' ')} fill="none" className="stroke-[#1c2b8c] dark:stroke-[#8ba0ff]" strokeWidth="2.6" />
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryMetric label="Altura máxima" value={`${formatDecimalShort(maxHeight)} m`} />
          <SummaryMetric label="Duración sobre umbral" value={`${formatDecimalShort(duration)} s`} />
          <SummaryMetric
            label="Intervalo válido"
            value={posSol.length === 0 ? 'No alcanza (∅)' : `${formatIntervalsLatex(posSol)} s`}
            isMath={posSol.length > 0}
            highlight
          />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#1c2b8c]/[0.05] dark:bg-[#1c2b8c]/[0.18] border border-[#1c2b8c]/15 dark:border-[#748bff]/25 p-5 space-y-3.5">
        {ScenarioSwitcher}
        <SliderControl id="v0" label="Velocidad inicial v₀" value={v0} min={10} max={35} unit="m/s" onChange={setV0} />
        <SliderControl id="h0" label="Altura inicial h₀" value={h0} min={0} max={20} unit="m" onChange={setH0} />
        <SliderControl id="hm2" label="Altura mínima objetivo" value={hMin} min={10} max={55} unit="m" onChange={setHMin} />
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN WRAPPER CONTAINER
============================================================================ */
export function MathSvgLab({ topic }: MathSvgLabProps) {
  return (
    <section
      aria-label="Laboratorio interactivo"
      className="rounded-2xl border border-[#1c2b8c]/15 dark:border-[#748bff]/25 bg-[#1c2b8c]/[0.035] dark:bg-[#1c2b8c]/[0.12] p-5 sm:p-8 shadow-sm transition-colors duration-300"
    >
      {topic === 'primer-grado' && <LinearLab />}
      {topic === 'segundo-grado' && <QuadraticLab />}
      {topic === 'fracciones' && <RationalLab />}
      {topic === 'dominios' && <DomainsLab />}
      {topic === 'sistemas' && <SystemsLab />}
      {topic === 'problemas' && <ProblemsLab />}
    </section>
  );
}
