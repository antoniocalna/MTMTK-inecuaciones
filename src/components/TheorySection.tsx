import { useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';
import type { TopicTheory } from '../types/inequalities';
import { NumberLineSvg } from './NumberLineSvg';
import { MathDisplay } from './MathDisplay';
import { SignTable } from './SignTable';

interface TheorySectionProps {
  theory: TopicTheory;
}

export function TheorySection({ theory }: TheorySectionProps) {
  const [openExampleId, setOpenExampleId] = useState<string>(theory.examples[0]?.id ?? '');

  const activeId = theory.examples.some((ex) => ex.id === openExampleId)
    ? openExampleId
    : theory.examples[0]?.id ?? '';

  return (
    <section aria-labelledby="theory-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-xs font-mono-math text-[#1c2b8c] dark:text-[#96a9ff]">
            Guía conceptual · Paso a paso
          </span>
          <h2
            id="theory-heading"
            className="font-display text-2xl sm:text-[26px] font-bold text-[#1c1917] dark:text-[#f3f0ea] mt-0.5 text-balance"
          >
            Claves y ejemplos resueltos
          </h2>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-sm transition-colors duration-300 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[15px] leading-relaxed text-stone-700 dark:text-slate-300">
              {theory.overview}
            </p>
            <div className="rounded-xl bg-[#faf7f2] dark:bg-slate-800/60 border border-stone-200/80 dark:border-slate-700/80 p-4">
              <div className="text-xs font-semibold text-[#1c2b8c] dark:text-[#96a9ff] mb-1">
                {theory.keyRuleTitle}
              </div>
              <p className="text-sm leading-relaxed text-stone-700 dark:text-slate-300">
                {theory.keyRuleBody}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-stone-200/80 lg:dark:border-slate-800 lg:pl-6">
            <h3 className="text-sm font-semibold text-[#1c1917] dark:text-[#f3f0ea] mb-3">
              Procedimiento habitual
            </h3>
            <ol className="space-y-2.5">
              {theory.methodSteps.map((step, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm text-stone-600 dark:text-slate-300 leading-snug">
                  <span className="font-mono-math text-xs font-bold text-[#1c2b8c] dark:text-[#96a9ff] mt-0.5 shrink-0 w-4">
                    {index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Worked examples accordion */}
        <div className="pt-5 border-t border-stone-200/80 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-slate-400">
            <BookOpen className="w-3.5 h-3.5 text-[#1c2b8c] dark:text-[#96a9ff]" />
            <span>Ejemplos resueltos paso a paso</span>
          </div>

          <div className="divide-y divide-stone-200/80 dark:divide-slate-800 border border-stone-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            {theory.examples.map((ex) => {
              const isOpen = ex.id === activeId;
              return (
                <div key={ex.id} className="bg-[#faf7f2]/45 dark:bg-slate-900/60">
                  <button
                    type="button"
                    onClick={() => setOpenExampleId(isOpen ? '' : ex.id)}
                    aria-expanded={isOpen}
                    className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-stone-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-semibold text-[#1c1917] dark:text-[#f3f0ea]">
                        {ex.title}
                      </div>
                      <div className="text-xs sm:text-sm text-[#1c2b8c] dark:text-[#96a9ff] overflow-x-auto">
                        <MathDisplay expr={ex.statement} compact />
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-3 bg-white dark:bg-slate-900/95 space-y-4">
                      <div className="text-sm text-stone-800 dark:text-slate-200 font-medium leading-relaxed">
                        <MathDisplay expr={ex.statement} className="font-sans" />
                      </div>

                      <ol className="space-y-3">
                        {ex.steps.map((s, idx) => (
                          <li
                            key={idx}
                            className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm"
                          >
                            <span className="font-mono-math text-xs font-semibold text-stone-500 dark:text-slate-400 shrink-0">
                              Paso {idx + 1} · {s.label}:
                            </span>
                            <div className="space-y-1">
                              <div className="text-[13px] sm:text-sm font-semibold text-[#1c1917] dark:text-[#f3f0ea]">
                                <MathDisplay expr={s.math} />
                              </div>
                              {s.note && (
                                <p className="text-xs text-stone-500 dark:text-slate-400">
                                  {s.note}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>

                      {ex.signTable && (
                        <div className="pt-1">
                          <SignTable data={ex.signTable} />
                        </div>
                      )}

                      {ex.intervals && (
                        <div className="max-w-lg pt-1">
                          <NumberLineSvg
                            intervals={ex.intervals}
                            excludedPoints={ex.excludedPoles}
                            height={62}
                          />
                        </div>
                      )}

                      <div className="pt-2 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between text-sm">
                        <span className="text-stone-500 dark:text-slate-400">Resultado final</span>
                        <MathDisplay
                          expr={ex.finalAnswer}
                          className="font-bold text-[#1c2b8c] dark:text-[#9eb0ff]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
