import type { TopicId } from '../types/inequalities';

interface NavbarProps {
  activeTopic: TopicId;
  onSelectTopic: (topic: TopicId) => void;
  isDark: boolean;
  onToggleDark: () => void;
}

const NAV_ITEMS: { id: TopicId; label: string }[] = [
  { id: 'primer-grado', label: '1.er grado' },
  { id: 'segundo-grado', label: '2.º grado' },
  { id: 'fracciones', label: 'Fracciones' },
  { id: 'dominios', label: 'Dominios' },
  { id: 'sistemas', label: 'Sistemas' },
  { id: 'problemas', label: 'Problemas' },
];

export function Navbar({ activeTopic, onSelectTopic, isDark, onToggleDark }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-sm bg-[#faf7f2]/88 dark:bg-[#0e1117]/88 border-b border-stone-200/80 dark:border-slate-800/80 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand emblem (Open Book) + LA MATEMATECA */}
        <button
          type="button"
          onClick={() => onSelectTopic('primer-grado')}
          className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c2b8c] dark:focus-visible:ring-[#7c92ff] rounded-lg py-1 whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="La matemateca · Inicio"
        >
          <svg
            width="28"
            height="24"
            viewBox="0 0 32 26"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-[#1c2b8c] dark:text-[#869aff] transition-colors duration-300"
          >
            {/* Open book spine and pages */}
            <path
              d="M16 6.2C13.4 4.2 9.2 3.4 4.5 4.2C3.7 4.3 3 5 3 5.9V19.6C3 20.5 3.8 21.2 4.7 21C9.2 20.3 13.1 21 16 22.8C18.9 21 22.8 20.3 27.3 21C28.2 21.2 29 20.5 29 19.6V5.9C29 5 28.3 4.3 27.5 4.2C22.8 3.4 18.6 4.2 16 6.2Z"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 6.2V22.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M7.5 9.5H12.2M7.5 13.2H12.2M19.8 9.5H24.5M19.8 13.2H24.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
          <span className="font-brand font-black uppercase tracking-tight text-lg sm:text-xl text-[#1c1917] dark:text-[#f3f0ea] leading-none">
            LA MATEMATECA
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Apartados de inecuaciones"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTopic === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTopic(item.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c2b8c] dark:focus-visible:ring-[#7c92ff] rounded ${
                  active
                    ? 'text-[#1c2b8c] dark:text-[#8fa2ff] font-semibold'
                    : 'text-stone-600 dark:text-slate-400 hover:text-[#1c1917] dark:hover:text-[#f3f0ea]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#1c2b8c] dark:bg-[#8fa2ff] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Clickable Green & Brass Library Desk Lamp for Light/Dark toggle */}
        <button
          type="button"
          onClick={onToggleDark}
          title={isDark ? 'Encender lámpara (modo claro)' : 'Apagar lámpara (modo oscuro)'}
          aria-label={isDark ? 'Encender lámpara para activar el modo claro' : 'Apagar lámpara para activar el modo oscuro'}
          className="group relative flex items-center justify-center w-11 h-11 rounded-xl border border-stone-200/90 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/90 hover:border-stone-300 dark:hover:border-slate-600 transition-colors duration-200 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1c2b8c] dark:focus-visible:ring-[#7c92ff]"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="overflow-visible"
          >
            {/* Warm desk light cone when lamp is ON (light mode) */}
            {!isDark && (
              <path
                d="M10 14L6 27H26L22 14H10Z"
                fill="url(#lampGlow)"
                className="transition-opacity duration-300"
              />
            )}
            <defs>
              <linearGradient id="lampGlow" x1="16" y1="13" x2="16" y2="27" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f59e0b" stopOpacity="0.34" />
                <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Brass base */}
            <path
              d="M10 27.5H22C22 26 20.5 25 18.5 25H13.5C11.5 25 10 26 10 27.5Z"
              fill={isDark ? '#8c733d' : '#c69a3b'}
              stroke={isDark ? '#a88c4f' : '#8f6920'}
              strokeWidth="1.1"
            />
            {/* Brass stem */}
            <path
              d="M16 25V14.5"
              stroke={isDark ? '#a88c4f' : '#b88b2e'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Pull chain */}
            <path
              d="M19.2 14.5V18.8"
              stroke={isDark ? '#9e844a' : '#b88b2e'}
              strokeWidth="1"
              strokeLinecap="round"
            />
            <circle
              cx="19.2"
              cy="19.4"
              r="1.1"
              fill={isDark ? '#c6a75e' : '#d6aa46'}
            />
            {/* Bulb underside */}
            <ellipse
              cx="16"
              cy="14.5"
              rx="4.2"
              ry="1.3"
              fill={isDark ? '#334155' : '#fef3c7'}
            />
            {/* Classic emerald banker's shade */}
            <path
              d="M7.5 14C7.5 9.8 11.1 7.2 16 7.2C20.9 7.2 24.5 9.8 24.5 14H7.5Z"
              fill={isDark ? '#14532d' : '#15803d'}
              stroke={isDark ? '#166534' : '#14532d'}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Subtle highlight on green glass shade */}
            <path
              d="M11 11.2C12.2 9.8 14 9.2 16 9.2"
              stroke={isDark ? '#4ade80' : '#bbf7d0'}
              strokeOpacity={isDark ? '0.28' : '0.65'}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            {/* Brass finial on top */}
            <circle
              cx="16"
              cy="6.3"
              r="1.4"
              fill={isDark ? '#9e844a' : '#c69a3b'}
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
