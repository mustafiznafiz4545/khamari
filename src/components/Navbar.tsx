import React from 'react';
import type { Language } from '../utils/advisory';

interface NavbarProps {
  lang: Language;
  onJumpToSimulator: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, onJumpToSimulator }) => {
  const navItems =
    lang === 'bn'
      ? [
          { href: '#channels', label: 'চ্যানেল' },
          { href: '#simulator', label: 'লাইভ ডেমো' },
          { href: '#calculators', label: 'হিসাবযন্ত্র' },
          { href: '#memory', label: 'ফার্ম মেমোরি' },
        ]
      : [
          { href: '#channels', label: 'Channels' },
          { href: '#simulator', label: 'Live Demo' },
          { href: '#calculators', label: 'Calculators' },
          { href: '#memory', label: 'Farm Memory' },
        ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#DEDBD0] bg-[#FAF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#14362D] focus:outline-none"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="5" fill="#14362D" />
            <path
              d="M7 15.5C9.2 15.5 10.5 11.5 12 8.5C13.5 11.5 14.8 15.5 17 15.5"
              stroke="#D8A444"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 6.5V17.5"
              stroke="#FAF9F5"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-xl font-bold tracking-tight text-[#14362D]">
            Khamari
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#52615B] transition-colors hover:text-[#14362D]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary CTA */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onJumpToSimulator}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#14362D] px-4 py-2 text-sm font-semibold text-[#FAF9F5] transition-colors hover:bg-[#1F4D40] focus:outline-none focus:ring-2 focus:ring-[#B87D1E] focus:ring-offset-2"
          >
            {lang === 'bn' ? 'ডেমো দেখুন' : 'Try Live Demo'}
          </button>
        </div>
      </div>
    </header>
  );
};
