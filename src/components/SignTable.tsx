import type { SignTableData } from '../types/inequalities';
import { MathDisplay } from './MathDisplay';

interface SignTableProps {
  data: SignTableData;
  title?: string;
}

export function SignTable({ data, title = 'Tabla de signos' }: SignTableProps) {
  const { points, intervals, rows, validIntervals } = data;
  const totalCols = intervals.length + points.length;
  const hasPoles = points.some((pt) => pt.kind === 'pole' || pt.kind === 'both');

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
          {title}
        </span>
        <span className="text-[11px] text-stone-500 dark:text-slate-400">
          <span className="font-mono-math font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">0</span> = anula
          {hasPoles && (
            <>
              {' · '}
              <span className="font-mono-math font-semibold text-rose-600 dark:text-rose-400">∄</span> = no existe (polo)
            </>
          )}
        </span>
      </div>

      <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              {/* Row 1: Real number line aligned column-by-column directly above the table points (points only, no solution shading) */}
              <tr
                className="bg-[#faf7f2]/75 dark:bg-slate-800/45 border-b border-stone-200 dark:border-slate-800 select-none"
                aria-label="Recta real con los puntos que dividen los intervalos"
              >
                <th className="text-left align-bottom py-2.5 px-3 font-medium whitespace-nowrap border-r border-stone-200/80 dark:border-slate-800 text-[11px] text-stone-500 dark:text-slate-400">
                  Recta real
                </th>

                {Array.from({ length: totalCols }).map((_, colIdx) => {
                  const isInterval = colIdx % 2 === 0;
                  const isFirst = colIdx === 0;
                  const isLast = colIdx === totalCols - 1;

                  if (isInterval) {
                    return (
                      <th
                        key={`nl-int-${colIdx}`}
                        className="p-0 align-bottom min-w-[68px]"
                      >
                        <div className="relative min-h-[52px] w-full flex flex-col justify-end items-center pb-[28px] pt-1.5">
                          {points.length === 0 && (
                            <span className="text-[10px] font-normal text-stone-400 dark:text-slate-500 whitespace-nowrap px-2">
                              Sin puntos de corte en ℝ
                            </span>
                          )}

                          {/* Continuous horizontal number line segment */}
                          <span
                            aria-hidden="true"
                            className={`absolute bottom-[18px] h-[2px] bg-stone-400 dark:bg-slate-500 ${
                              isFirst ? 'left-[10px]' : '-left-[1px]'
                            } ${isLast ? 'right-[10px]' : '-right-[1px]'}`}
                          />

                          {/* Left arrowhead + -∞ */}
                          {isFirst && (
                            <>
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 10 10"
                                className="absolute left-[6px] bottom-[14px] overflow-visible"
                                aria-hidden="true"
                              >
                                <path
                                  d="M7 1.5 L2 5 L7 8.5"
                                  fill="none"
                                  className="stroke-stone-500 dark:stroke-slate-400"
                                  strokeWidth="1.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span className="absolute left-1.5 bottom-[1px] font-mono-math text-[10px] font-semibold text-stone-400 dark:text-slate-500">
                                -∞
                              </span>
                            </>
                          )}

                          {/* Right arrowhead + +∞ */}
                          {isLast && (
                            <>
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 10 10"
                                className="absolute right-[6px] bottom-[14px] overflow-visible"
                                aria-hidden="true"
                              >
                                <path
                                  d="M3 1.5 L8 5 L3 8.5"
                                  fill="none"
                                  className="stroke-stone-500 dark:stroke-slate-400"
                                  strokeWidth="1.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span className="absolute right-1.5 bottom-[1px] font-mono-math text-[10px] font-semibold text-stone-400 dark:text-slate-500">
                                +∞
                              </span>
                            </>
                          )}
                        </div>
                      </th>
                    );
                  }

                  const ptIdx = (colIdx - 1) / 2;
                  const pt = points[ptIdx];
                  const isPole = pt.kind === 'pole' || pt.kind === 'both';
                  const isClosed = !isPole && pt.included;

                  return (
                    <th
                      key={`nl-pt-${ptIdx}`}
                      className="p-0 align-bottom min-w-[34px]"
                    >
                      <div className="relative min-h-[52px] w-full flex flex-col justify-end items-center pb-[28px] pt-1.5 px-1">
                        {/* Point value centered directly above its table column */}
                        <div
                          className={`text-[11px] font-bold leading-none whitespace-nowrap ${
                            isPole
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-[#1c1917] dark:text-[#f3f0ea]'
                          }`}
                        >
                          <MathDisplay expr={pt.value} compact className="justify-center" />
                        </div>

                        {/* Continuous horizontal axis behind the dot */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-[18px] -left-[1px] -right-[1px] h-[2px] bg-stone-400 dark:bg-slate-500"
                        />

                        {/* Vertical dashed guide dropping straight into the point column below */}
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[18px] border-l border-dashed border-stone-300 dark:border-slate-600"
                        />

                        {/* Open or closed point marker according to inclusion / pole */}
                        <span
                          title={
                            isPole
                              ? 'Punto abierto (anula el denominador, no incluido)'
                              : isClosed
                              ? 'Punto cerrado (incluido)'
                              : 'Punto abierto (no incluido)'
                          }
                          className={`absolute left-1/2 -translate-x-1/2 bottom-[13px] w-3 h-3 rounded-full border-2 ${
                            isPole
                              ? 'bg-white dark:bg-slate-900 border-rose-600 dark:border-rose-400'
                              : isClosed
                              ? 'bg-[#1c2b8c] dark:bg-[#7c92ff] border-[#1c2b8c] dark:border-[#7c92ff]'
                              : 'bg-white dark:bg-slate-900 border-[#1c2b8c] dark:border-[#7c92ff]'
                          }`}
                        />
                      </div>
                    </th>
                  );
                })}
              </tr>

              {/* Row 2: Intervals and critical points header */}
              <tr className="bg-[#faf7f2]/50 dark:bg-slate-800/70 border-b border-stone-200 dark:border-slate-800 text-stone-600 dark:text-slate-300">
                <th className="text-left py-2 px-3 font-medium whitespace-nowrap border-r border-stone-200/80 dark:border-slate-800">
                  Expresión / Tramo
                </th>
                {Array.from({ length: totalCols }).map((_, colIdx) => {
                  const isInterval = colIdx % 2 === 0;
                  if (isInterval) {
                    const intIdx = colIdx / 2;
                    const isValid = validIntervals.includes(intIdx);
                    return (
                      <th
                        key={`h-int-${intIdx}`}
                        className={`py-2 px-2.5 text-center font-medium whitespace-nowrap ${
                          isValid
                            ? 'bg-[#1c2b8c]/[0.08] dark:bg-[#4f67e8]/22 text-[#1c2b8c] dark:text-[#b4c3ff]'
                            : ''
                        }`}
                      >
                        <MathDisplay expr={intervals[intIdx]} compact className="justify-center" />
                      </th>
                    );
                  } else {
                    const ptIdx = (colIdx - 1) / 2;
                    const pt = points[ptIdx];
                    const isPole = pt.kind === 'pole' || pt.kind === 'both';
                    return (
                      <th
                        key={`h-pt-${ptIdx}`}
                        className={`py-2 px-1.5 text-center border-x border-stone-200/70 dark:border-slate-800 whitespace-nowrap ${
                          isPole
                            ? 'bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                            : pt.included
                            ? 'bg-[#1c2b8c]/[0.08] dark:bg-[#4f67e8]/22 text-[#1c2b8c] dark:text-[#b4c3ff]'
                            : 'bg-stone-100/70 dark:bg-slate-800/40 text-stone-600 dark:text-slate-300'
                        }`}
                      >
                        <MathDisplay expr={pt.value} compact className="justify-center font-bold" />
                      </th>
                    );
                  }
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-100 dark:divide-slate-800/80">
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    row.isResult
                      ? 'bg-stone-50/90 dark:bg-slate-800/50 border-t-2 border-stone-200 dark:border-slate-700'
                      : ''
                  }
                >
                  <td
                    className={`py-2 px-3 border-r border-stone-200/80 dark:border-slate-800 whitespace-nowrap ${
                      row.isResult
                        ? 'font-semibold text-[#1c1917] dark:text-[#f3f0ea]'
                        : 'text-stone-700 dark:text-slate-300'
                    }`}
                  >
                    <MathDisplay expr={row.label} compact />
                  </td>

                  {Array.from({ length: totalCols }).map((_, colIdx) => {
                    const isInterval = colIdx % 2 === 0;
                    if (isInterval) {
                      const intIdx = colIdx / 2;
                      const sign = row.signs[intIdx] ?? '';
                      const isValid = row.isResult && validIntervals.includes(intIdx);
                      return (
                        <td
                          key={`c-${rIdx}-${colIdx}`}
                          className={`py-2 px-2 text-center font-mono-math ${
                            isValid
                              ? 'bg-[#1c2b8c]/[0.11] dark:bg-[#4f67e8]/25 text-[#1c2b8c] dark:text-[#b4c3ff] font-bold'
                              : row.isResult
                              ? 'text-stone-400 dark:text-slate-500 font-semibold'
                              : 'text-stone-700 dark:text-slate-200 font-semibold'
                          }`}
                        >
                          <span>{sign}</span>
                          {isValid && (
                            <span className="ml-1 text-[11px]" aria-label="Intervalo válido">
                              ✓
                            </span>
                          )}
                        </td>
                      );
                    } else {
                      const ptIdx = (colIdx - 1) / 2;
                      const pt = points[ptIdx];
                      const mark = row.pointMarks?.[ptIdx] ?? '·';
                      const isPoleMark = mark === '∄';
                      const isZeroMark = mark === '0';
                      return (
                        <td
                          key={`p-${rIdx}-${colIdx}`}
                          className={`py-2 px-1.5 text-center font-mono-math border-x border-stone-200/70 dark:border-slate-800 ${
                            isPoleMark
                              ? 'bg-rose-50/75 dark:bg-rose-950/35 text-rose-700 dark:text-rose-400 font-bold'
                              : isZeroMark && row.isResult && pt.included
                              ? 'bg-[#1c2b8c]/[0.11] dark:bg-[#4f67e8]/25 text-[#1c2b8c] dark:text-[#b4c3ff] font-bold'
                              : isZeroMark
                              ? 'text-stone-700 dark:text-slate-200 font-bold'
                              : 'text-stone-400 dark:text-slate-500'
                          }`}
                        >
                          {mark}
                        </td>
                      );
                    }
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
