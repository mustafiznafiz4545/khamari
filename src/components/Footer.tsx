import React from 'react';
import type { Language } from '../utils/advisory';

interface FooterProps {
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  return (
    <footer className="bg-[#FAF9F5] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <span className="font-display text-lg font-bold text-[#14362D]">
            Khamari (খামারি)
          </span>
          <p className="mt-1 text-xs text-[#52615B]">
            {lang === 'bn'
              ? 'প্রাথমিক প্রদর্শনী ফ্রন্টএন্ড প্রোটোটাইপ · সকল নমুনা হিসাব ব্রাউজারে চলে'
              : 'Preliminary Showup Frontend Prototype · Deterministic client-side simulation'}
          </p>
        </div>

        <nav className="flex flex-wrap gap-6 text-xs font-medium text-[#52615B]">
          <a href="#channels" className="hover:text-[#14362D]">
            {lang === 'bn' ? 'চ্যানেল' : 'Channels'}
          </a>
          <a href="#simulator" className="hover:text-[#14362D]">
            {lang === 'bn' ? 'লাইভ ডেমো' : 'Live Demo'}
          </a>
          <a href="#calculators" className="hover:text-[#14362D]">
            {lang === 'bn' ? 'হিসাবযন্ত্র' : 'Calculators'}
          </a>
          <a href="#memory" className="hover:text-[#14362D]">
            {lang === 'bn' ? 'ফার্ম মেমোরি' : 'Farm Memory'}
          </a>
          <a href="#evidence" className="hover:text-[#14362D]">
            {lang === 'bn' ? 'তথ্যসূত্র' : 'Evidence'}
          </a>
        </nav>
      </div>
    </footer>
  );
};
