import type { SignTableData } from '../types/inequalities';
import { MathDisplay } from './MathDisplay';

interface SignTableProps {
  data: SignTableData;
  title?: string;
}

export function SignTable({ data, title = 'Tabla de signos' }: SignTableProps) {
  const { points, intervals, rows, validIntervals } = data;
  const totalCols = intervals.length + points.length;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
          {title}
        </span>
        <span className="text-[11px] text-stone-500 dark:text-slate-400">
          <span className="font-mono-math font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">0</span> = anula ·{' '}
          <span className="font-mono-math font-semibold text-rose-600 dark:text-rose-400">∄</span> = no existe (polo)
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-[#faf7f2] dark:bg-slate-800/70 border-b border-stone-200 dark:border-slate-800 text-stone-600 dark:text-slate-300">
              <th className="text-left py-2 px-3 font-medium whitespace-nowrap border-r border-stone-200/80 dark:border-slate-800">
                Factor / Tramo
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
  );
}
