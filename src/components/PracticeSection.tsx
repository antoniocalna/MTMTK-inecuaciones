import { useRef, useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, RotateCcw } from 'lucide-react';
import type { AnswerEvaluation, Difficulty, Exercise, TopicId } from '../types/inequalities';
import { evaluateIntervalAnswer, evaluateNumericAnswer } from '../utils/mathEngine';
import { NumberLineSvg } from './NumberLineSvg';
import { MathDisplay } from './MathDisplay';
import { SignTable } from './SignTable';

interface PracticeSectionProps {
  topic: TopicId;
  exercises: Exercise[];
  solvedIds: string[];
  onMarkSolved: (exerciseId: string) => void;
}

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'basico', label: 'Básico' },
  { id: 'intermedio', label: 'Intermedio' },
  { id: 'avanzado', label: 'Avanzado' },
];

const MATH_SYMBOLS = ['-∞', '+∞', '∪', '(', ')', '[', ']', '∅', 'ℝ', '/'];

export function PracticeSection({
  topic,
  exercises,
  solvedIds,
  onMarkSolved,
}: PracticeSectionProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('basico');
  const [exerciseIdx, setExerciseIdx] = useState<number>(0);
  const [inputValue, setInputValue] = useState<string>('');
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<AnswerEvaluation | null>(null);
  const [lastTopic, setLastTopic] = useState<TopicId>(topic);

  const inputRef = useRef<HTMLInputElement | null>(null);

  if (lastTopic !== topic) {
    setLastTopic(topic);
    setDifficulty('basico');
    setExerciseIdx(0);
    setInputValue('');
    setSelectedChoice('');
    setShowHint(false);
    setEvaluation(null);
  }

  const filtered = exercises.filter((ex) => ex.difficulty === difficulty);
  const safeIndex = Math.min(exerciseIdx, Math.max(0, filtered.length - 1));
  const current = filtered[safeIndex];

  const topicSolvedCount = exercises.filter((ex) => solvedIds.includes(ex.id)).length;

  const selectDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    setExerciseIdx(0);
    setInputValue('');
    setSelectedChoice('');
    setShowHint(false);
    setEvaluation(null);
  };

  const selectExerciseIndex = (idx: number) => {
    setExerciseIdx(idx);
    setInputValue('');
    setSelectedChoice('');
    setShowHint(false);
    setEvaluation(null);
  };

  const insertSymbol = (sym: string) => {
    const el = inputRef.current;
    if (!el) {
      setInputValue((prev) => prev + sym);
      return;
    }
    const start = el.selectionStart ?? inputValue.length;
    const end = el.selectionEnd ?? inputValue.length;
    const next = inputValue.slice(0, start) + sym + inputValue.slice(end);
    setInputValue(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + sym.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;

    let result: AnswerEvaluation;
    if (current.answerType === 'interval' && current.expectedIntervals) {
      result = evaluateIntervalAnswer(inputValue, current.expectedIntervals, current.excludedPoles);
    } else if (current.answerType === 'number' && current.expectedNumber !== undefined) {
      result = evaluateNumericAnswer(inputValue, current.expectedNumber);
    } else if (current.answerType === 'choice') {
      if (!selectedChoice) {
        setEvaluation({
          isCorrect: false,
          diagnostic: 'Selecciona una de las opciones antes de comprobar.',
        });
        return;
      }
      const isCorrect = selectedChoice === current.correctChoiceId;
      result = {
        isCorrect,
        diagnostic: isCorrect
          ? undefined
          : 'La opción seleccionada no cumple todas las condiciones del enunciado. Revisa la resolución paso a paso.',
      };
    } else {
      return;
    }

    setEvaluation(result);
    if (result.isCorrect) {
      onMarkSolved(current.id);
    }
  };

  const handleNext = () => {
    if (safeIndex + 1 < filtered.length) {
      selectExerciseIndex(safeIndex + 1);
      return;
    }
    const currDiffIdx = DIFFICULTIES.findIndex((d) => d.id === difficulty);
    if (currDiffIdx < DIFFICULTIES.length - 1) {
      selectDifficulty(DIFFICULTIES[currDiffIdx + 1].id);
    } else {
      selectDifficulty('basico');
    }
  };

  const handleRetry = () => {
    setEvaluation(null);
    setInputValue('');
    setSelectedChoice('');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  if (!current) return null;

  const isCurrentSolved = solvedIds.includes(current.id);

  return (
    <section aria-labelledby="practice-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-mono-math text-[#1c2b8c] dark:text-[#96a9ff]">
            Práctica guiada · Corrección automática
          </span>
          <h2
            id="practice-heading"
            className="font-display text-2xl sm:text-[26px] font-bold text-[#1c1917] dark:text-[#f3f0ea] mt-0.5 text-balance"
          >
            Zona de ejercicios
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400 font-mono-math">
          <span>Progreso del apartado</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">
            {topicSolvedCount} / {exercises.length} resueltos
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm transition-colors duration-300 space-y-6">
        {/* Controls bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-slate-800">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#faf7f2] dark:bg-slate-800/80 border border-stone-200/90 dark:border-slate-700">
            {DIFFICULTIES.map((d) => {
              const active = difficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => selectDifficulty(d.id)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c2b8c] dark:focus-visible:ring-[#7c92ff] ${
                    active
                      ? 'bg-[#1c2b8c] dark:bg-[#4f67e8] text-white font-semibold shadow-sm'
                      : 'text-stone-600 dark:text-slate-300 font-medium hover:text-[#1c1917] dark:hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-stone-500 dark:text-slate-400 mr-1">Ejercicio:</span>
            {filtered.map((ex, idx) => {
              const active = idx === safeIndex;
              const solved = solvedIds.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExerciseIndex(idx)}
                  aria-label={`Ejercicio ${idx + 1}${solved ? ' (resuelto)' : ''}`}
                  className={`w-9 h-9 rounded-lg font-mono-math text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center ${
                    active
                      ? 'bg-[#1c2b8c] dark:bg-[#4f67e8] text-white border-[#1c2b8c] dark:border-[#4f67e8]'
                      : solved
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-[#1c2b8c]/40'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exercise Statement */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>Nivel {DIFFICULTIES.find((d) => d.id === difficulty)?.label}</span>
              {current.subcategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-stone-700 dark:text-slate-300">
                    {current.subcategory}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                Ejercicio {safeIndex + 1} de {filtered.length}
              </span>
            </div>
            {isCurrentSolved && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completado
              </span>
            )}
          </div>

          <p className="text-[15px] sm:text-base text-[#1c1917] dark:text-[#f3f0ea] leading-relaxed">
            {current.prompt}
          </p>

          {current.expression && (
            <div className="rounded-xl bg-[#faf7f2] dark:bg-slate-800/70 border border-stone-200/90 dark:border-slate-700/80 px-5 py-5 flex items-center justify-center overflow-x-auto">
              <MathDisplay
                expr={current.expression}
                className="text-lg sm:text-xl font-bold text-[#1c2b8c] dark:text-[#a0b2ff] justify-center"
              />
            </div>
          )}
        </div>

        {/* Answer Form */}
        <form onSubmit={handleCheck} className="space-y-4">
          {current.answerType === 'choice' && current.choices ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {current.choices.map((ch) => {
                const picked = selectedChoice === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setSelectedChoice(ch.id);
                      if (evaluation) setEvaluation(null);
                    }}
                    className={`px-4 py-3.5 rounded-xl border text-left font-mono-math text-sm transition-colors cursor-pointer ${
                      picked
                        ? 'border-[#1c2b8c] dark:border-[#7c92ff] bg-[#1c2b8c]/[0.07] dark:bg-[#4f67e8]/20 text-[#1c2b8c] dark:text-[#b4c3ff] font-semibold'
                        : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 text-stone-700 dark:text-slate-200 hover:border-stone-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              <label
                htmlFor="exercise-answer-input"
                className="block text-xs font-medium text-stone-600 dark:text-slate-400"
              >
                {current.answerType === 'interval'
                  ? 'Tu respuesta (notación de intervalo o desigualdad; para fracciones usa a/b)'
                  : `Tu respuesta numérica${current.expectedUnit ? ` (${current.expectedUnit})` : ''}`}
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={inputRef}
                  id="exercise-answer-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (evaluation) setEvaluation(null);
                  }}
                  placeholder={
                    current.answerType === 'interval'
                      ? 'Ej: (-∞, a], (a, b) ∪ [c, +∞), ℝ o ∅'
                      : 'Introduce tu respuesta numérica'
                  }
                  autoComplete="off"
                  spellCheck={false}
                  className="flex-1 h-11 px-4 rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-[#1c1917] dark:text-[#f3f0ea] font-mono-math text-sm sm:text-base placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1c2b8c] dark:focus:ring-[#7c92ff] focus:border-transparent"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[#1c2b8c] hover:bg-[#15216e] dark:bg-[#4f67e8] dark:hover:bg-[#3f57d6] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1c2b8c]"
                >
                  Comprobar solución
                </button>
              </div>

              {current.answerType === 'interval' && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-stone-500 dark:text-slate-400 mr-1">
                    Símbolos:
                  </span>
                  {MATH_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => insertSymbol(sym)}
                      className="min-w-[34px] h-8 px-2 rounded-lg border border-stone-200 dark:border-slate-700 bg-[#faf7f2] dark:bg-slate-800 hover:border-[#1c2b8c]/50 dark:hover:border-[#7c92ff]/60 text-stone-800 dark:text-slate-200 font-mono-math text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-400 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showHint ? 'Ocultar pista' : 'Ver pista'}
            </button>

            {current.answerType === 'choice' && (
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#1c2b8c] hover:bg-[#15216e] dark:bg-[#4f67e8] dark:hover:bg-[#3f57d6] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Comprobar solución
              </button>
            )}
          </div>
        </form>

        {/* Optional Hint */}
        {showHint && !evaluation && (
          <div className="rounded-xl border border-stone-200 dark:border-slate-700/80 bg-[#faf7f2] dark:bg-slate-800/50 px-4 py-3 text-sm text-stone-700 dark:text-slate-300">
            <span className="font-semibold text-[#1c2b8c] dark:text-[#96a9ff]">Pista: </span>
            {current.hint}
          </div>
        )}

        {/* Evaluation Feedback + Full Resolution + Sign Table */}
        {evaluation && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-5 space-y-4 transition-colors duration-200 ${
              evaluation.isCorrect
                ? 'border-emerald-300/90 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35'
                : 'border-rose-300/90 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {evaluation.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div
                  className={`text-sm font-bold ${
                    evaluation.isCorrect
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {evaluation.isCorrect ? '¡Respuesta correcta!' : 'Respuesta incorrecta'}
                </div>
                {evaluation.diagnostic && (
                  <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                    {evaluation.diagnostic}
                  </p>
                )}
                {evaluation.isCorrect && (
                  <div className="text-sm text-stone-700 dark:text-slate-300 flex flex-wrap items-center gap-1.5">
                    <span>Solución verificada:</span>
                    <MathDisplay
                      expr={current.expectedDisplay}
                      className="font-bold text-emerald-800 dark:text-emerald-300"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Step-by-step resolution */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-500 dark:text-slate-400">
                <span>Resolución paso a paso</span>
                <div className="flex items-center gap-1.5 text-[#1c2b8c] dark:text-[#96a9ff]">
                  <span>Solución:</span>
                  <MathDisplay expr={current.expectedDisplay} compact />
                </div>
              </div>

              <ol className="space-y-2.5">
                {current.resolutionSteps.map((st, idx) => (
                  <li key={idx} className="text-sm flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                    <span className="text-xs font-medium text-stone-500 dark:text-slate-400 shrink-0">
                      {idx + 1}. {st.label}:
                    </span>
                    <MathDisplay
                      expr={st.math}
                      className="text-[13px] sm:text-sm font-semibold text-[#1c1917] dark:text-[#f3f0ea]"
                    />
                  </li>
                ))}
              </ol>

              {current.signTable && (
                <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
                  <SignTable data={current.signTable} />
                </div>
              )}

              {current.visualIntervals && (
                <div className="pt-2 border-t border-stone-100 dark:border-slate-800 max-w-lg">
                  <NumberLineSvg
                    intervals={current.visualIntervals}
                    excludedPoints={current.excludedPoles}
                    height={60}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              {!evaluation.isCorrect && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-stone-700 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Intentar de nuevo
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1c2b8c] hover:bg-[#15216e] dark:bg-[#4f67e8] dark:hover:bg-[#3f57d6] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Siguiente ejercicio
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
