import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { MathSvgLab } from './components/MathSvgLab';
import { TheorySection } from './components/TheorySection';
import { PracticeSection } from './components/PracticeSection';
import { EXERCISES, TOPIC_ORDER, TOPICS_THEORY } from './data/topicsData';
import type { TopicId } from './types/inequalities';

const THEME_KEY = 'lamatemateca-theme';
const SOLVED_KEY = 'lamatemateca-inecuaciones-solved';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === 'dark') return true;
      if (stored === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const [activeTopic, setActiveTopic] = useState<TopicId>('primer-grado');

  const [solvedIds, setSolvedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SOLVED_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [isDark]);

  const handleMarkSolved = (exerciseId: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(exerciseId)) return prev;
      const next = [...prev, exerciseId];
      try {
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleSelectTopic = (topic: TopicId) => {
    setActiveTopic(topic);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentTheory = TOPICS_THEORY[activeTopic];
  const topicExercises = EXERCISES.filter((ex) => ex.topic === activeTopic);
  const currentIdx = TOPIC_ORDER.indexOf(activeTopic);
  const prevTopic = currentIdx > 0 ? TOPIC_ORDER[currentIdx - 1] : null;
  const nextTopic = currentIdx < TOPIC_ORDER.length - 1 ? TOPIC_ORDER[currentIdx + 1] : null;

  const totalSolved = EXERCISES.filter((ex) => solvedIds.includes(ex.id)).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2] text-[#1c1917] dark:bg-[#0e1117] dark:text-[#f3f0ea] transition-colors duration-300">
      <Navbar
        activeTopic={activeTopic}
        onSelectTopic={handleSelectTopic}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* Compact Themed Gradient Banner */}
        <section className="rounded-2xl bg-gradient-to-br from-[#1c2b8c] via-[#2336ab] to-[#121c5e] text-white px-6 py-6 sm:px-8 sm:py-7 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="font-mono-math text-xs text-indigo-200/90 tracking-wide">
                VOL. IV / ÁLGEBRA · Actividad interactiva
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                Inecuaciones
              </h1>
              <p className="text-sm sm:text-[15px] text-indigo-100/90 leading-snug">
                Explora visualmente intervalos, parábolas, tablas de signos, semiplanos y problemas reales paso a paso.
              </p>
            </div>
            <div className="font-mono-math text-xs text-indigo-100/85 shrink-0">
              {totalSolved} / {EXERCISES.length} ejercicios completados
            </div>
          </div>
        </section>

        {/* Responsive Topic Switcher (visible on mobile/tablet & quick chapter strip) */}
        <div
          role="tablist"
          aria-label="Seleccionar apartado de inecuaciones"
          className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 shadow-sm overflow-x-auto"
        >
          {TOPIC_ORDER.map((topicId, idx) => {
            const meta = TOPICS_THEORY[topicId];
            const active = topicId === activeTopic;
            return (
              <button
                key={topicId}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTopic(topicId)}
                className={`flex-1 min-w-fit px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c2b8c] dark:focus-visible:ring-[#7c92ff] ${
                  active
                    ? 'bg-[#1c2b8c] dark:bg-[#4f67e8] text-white font-semibold shadow-sm'
                    : 'text-stone-600 dark:text-slate-300 font-medium hover:bg-stone-100 dark:hover:bg-slate-800 hover:text-[#1c1917] dark:hover:text-white'
                }`}
              >
                <span className="font-mono-math opacity-75 mr-1.5">0{idx + 1}.</span>
                {meta.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Active Topic Header */}
        <div className="space-y-1">
          <div className="font-mono-math text-xs text-[#1c2b8c] dark:text-[#96a9ff]">
            Apartado 0{currentIdx + 1} de 0{TOPIC_ORDER.length} · Laboratorio interactivo
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1c1917] dark:text-[#f3f0ea] text-balance">
            {currentTheory.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-stone-600 dark:text-slate-400">
            {currentTheory.subtitle}
          </p>
        </div>

        {/* 1. Interactive SVG Laboratory */}
        <MathSvgLab topic={activeTopic} />

        {/* 2. Concise Theory + Step-by-Step Worked Examples */}
        <TheorySection theory={currentTheory} />

        {/* 3. Graded Interactive Exercises with Diagnostic Feedback */}
        <PracticeSection
          topic={activeTopic}
          exercises={topicExercises}
          solvedIds={solvedIds}
          onMarkSolved={handleMarkSolved}
        />

        {/* Chapter Navigation */}
        <nav
          aria-label="Navegación entre apartados"
          className="pt-4 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between gap-4"
        >
          {prevTopic ? (
            <button
              type="button"
              onClick={() => handleSelectTopic(prevTopic)}
              className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 dark:text-slate-300 hover:text-[#1c2b8c] dark:hover:text-[#96a9ff] py-2 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">{TOPICS_THEORY[prevTopic].title}</span>
            </button>
          ) : (
            <div />
          )}

          {nextTopic && (
            <button
              type="button"
              onClick={() => handleSelectTopic(nextTopic)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1c2b8c] dark:text-[#96a9ff] hover:underline py-2 transition-colors cursor-pointer text-right"
            >
              <span className="truncate">{TOPICS_THEORY[nextTopic].title}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </nav>
      </main>

      <footer className="mt-10 border-t border-stone-200/80 dark:border-slate-800/80 py-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
          <span className="font-brand font-black uppercase tracking-tight text-stone-700 dark:text-slate-300">
            LA MATEMATECA
          </span>
          <span>Colección de actividades interactivas · Bloque de Álgebra</span>
        </div>
      </footer>
    </div>
  );
}
