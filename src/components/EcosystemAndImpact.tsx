import React from 'react';
import type { Language } from '../utils/advisory';
import { CENSUS_STATS, ECOSYSTEM_ROWS } from '../data/khamariData';

interface EcosystemAndImpactProps {
  lang: Language;
}

export const EcosystemAndImpact: React.FC<EcosystemAndImpactProps> = ({ lang }) => {
  return (
    <section id="evidence" className="border-b border-[#DEDBD0] bg-[#FAF9F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-bold tracking-[0.12em] text-[#B87D1E] uppercase">
            04. {lang === 'bn' ? 'যাচাইকৃত প্রেক্ষাপট ও বিদ্যমান সেবা' : 'Verified Context & Differentiation'}
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#14362D] sm:text-3xl">
            {lang === 'bn'
              ? 'সরকারি কৃষি সেবার বিকল্প নয় — কৃষকের ব্যক্তিগত সহায়ক সেতু'
              : 'Connecting public agricultural data to farmer-specific continuity'}
          </h2>
        </div>

        {/* 3 Verified Census & SDG Anchor Columns */}
        <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {CENSUS_STATS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-5"
            >
              <div className="font-mono text-xl font-bold text-[#14362D] tabular-nums sm:text-2xl">
                {item.value}
              </div>
              <p className="font-bn mt-2 text-xs leading-relaxed font-medium text-[#17231E]">
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </p>
              <p className="mt-2 border-t border-[#DEDBD0] pt-2 text-[11px] text-[#52615B]">
                {item.source}
              </p>
            </div>
          ))}
        </div>

        {/* Ecosystem Comparison Table */}
        <div className="overflow-x-auto rounded-xl border border-[#DEDBD0] bg-[#FFFFFF]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DEDBD0] bg-[#14362D] text-[#FAF9F5]">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  {lang === 'bn' ? 'সেবা / প্ল্যাটফর্ম' : 'Service'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {lang === 'bn' ? 'বর্তমান কাঠামো' : 'Primary Role'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {lang === 'bn' ? 'যাচাইকৃত তথ্য' : 'Verified Parameters'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {lang === 'bn' ? 'খামারির অবস্থান ও সংযোগ' : 'Continuity & Khamari Role'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DEDBD0]">
              {ECOSYSTEM_ROWS.map((row) => (
                <tr
                  key={row.service}
                  className={row.service.startsWith('Khamari') ? 'bg-[#EAF0EA]/60' : ''}
                >
                  <td className="px-4 py-3.5 font-bold text-[#14362D]">{row.service}</td>
                  <td className="font-bn px-4 py-3.5 text-[#17231E]">
                    {lang === 'bn' ? row.scopeBn : row.scopeEn}
                  </td>
                  <td className="font-bn px-4 py-3.5 text-[#52615B]">
                    {lang === 'bn' ? row.verifiedFactsBn : row.verifiedFactsEn}
                  </td>
                  <td className="font-bn px-4 py-3.5 text-[#17231E]">
                    {lang === 'bn' ? row.khamariGapBn : row.khamariGapEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
