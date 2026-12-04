import React, { useState } from 'react';
import {
  SunMedium,
  Calculator,
  AlertCircle,
  Check,
  ShieldAlert,
  RotateCcw,
} from 'lucide-react';
import type {
  AreaUnit,
  CropFinanceInput,
  CropFinanceResult,
  DryingWindowInput,
  DryingWindowResult,
  Language,
  StorageMethod,
  WeightUnit,
  WhatIfDelta,
} from '../utils/advisory';
import {
  convertArea,
  convertWeight,
  runWhatIfScenario,
} from '../utils/advisory';

interface AdvisoryCalculatorsProps {
  lang: Language;
  dryingInput: DryingWindowInput;
  onChangeDryingInput: (next: DryingWindowInput) => void;
  dryingResult: DryingWindowResult;
  financeInput: CropFinanceInput;
  onChangeFinanceInput: (next: CropFinanceInput) => void;
  financeResult: CropFinanceResult;
  onSavePlanToMemory: () => void;
  planSavedFeedback: boolean;
}

export const AdvisoryCalculators: React.FC<AdvisoryCalculatorsProps> = ({
  lang,
  dryingInput,
  onChangeDryingInput,
  dryingResult,
  financeInput,
  onChangeFinanceInput,
  financeResult,
  onSavePlanToMemory,
  planSavedFeedback,
}) => {
  const [activeToolTab, setActiveToolTab] = useState<'drying' | 'finance'>('drying');

  // Unit converter interactive inputs
  const [areaVal, setAreaVal] = useState<number>(2);
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('bigha');
  const [weightVal, setWeightVal] = useState<number>(800);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');

  // Non-mutating What-If deltas
  const [whatIfDelta, setWhatIfDelta] = useState<WhatIfDelta>({
    yieldDeltaPct: -15,
    priceDeltaPct: -5,
    inputCostDeltaPct: 10,
  });

  const areaConv = convertArea(areaVal, areaUnit);
  const weightConv = convertWeight(weightVal, weightUnit);
  const whatIf = runWhatIfScenario(financeInput, whatIfDelta);

  const riskBadgeStyle =
    dryingResult.riskLevel === 'high'
      ? 'border-[#DC2626]/40 bg-[#FEF2F2] text-[#B91C1C]'
      : dryingResult.riskLevel === 'stale'
        ? 'border-[#D97706]/50 bg-[#FFFBEB] text-[#B45309]'
        : dryingResult.riskLevel === 'moderate'
          ? 'border-[#D97706]/40 bg-[#FFFBEB] text-[#B45309]'
          : 'border-[#16A34A]/40 bg-[#F0FDF4] text-[#15803D]';

  const riskLabel =
    lang === 'bn'
      ? dryingResult.riskLevel === 'high'
        ? 'উচ্চ বৃষ্টি ঝুঁকি'
        : dryingResult.riskLevel === 'stale'
          ? 'পুরোনো পূর্বাভাস · যাচাই প্রয়োজন'
          : dryingResult.riskLevel === 'moderate'
            ? 'মাঝারি ঝুঁকি'
            : 'নিরাপদ শুকানোর জানালা'
      : dryingResult.riskLevel === 'high'
        ? 'High Rain Risk'
        : dryingResult.riskLevel === 'stale'
          ? 'Stale Forecast · Verify First'
          : dryingResult.riskLevel === 'moderate'
            ? 'Moderate Caution'
            : 'Favorable Drying Window';

  return (
    <section
      id="calculators"
      className="border-b border-[#DEDBD0] bg-[#FAF9F5] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-[#B87D1E] uppercase">
              02. {lang === 'bn' ? 'নির্ভুল ক্যালকুলেটর ও ইউনিট রূপান্তর' : 'Deterministic Advisory Tools'}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#14362D] sm:text-3xl">
              {lang === 'bn'
                ? 'ধান শুকানোর ঝুঁকি, একক রূপান্তর ও What-If খরচ হিসাব'
                : 'Drying-window evaluator, local units, and What-If finance'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Calculator tool selector"
            className="inline-flex flex-wrap rounded-lg border border-[#DEDBD0] bg-[#FFFFFF] p-1 sm:flex-nowrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeToolTab === 'drying'}
              data-testid="tab-tool-drying"
              onClick={() => setActiveToolTab('drying')}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-75 sm:text-sm ${
                activeToolTab === 'drying'
                  ? 'bg-[#14362D] text-[#FAF9F5]'
                  : 'text-[#52615B] hover:text-[#14362D]'
              }`}
            >
              <SunMedium className="h-4 w-4 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'ধান শুকানো (MVP)'
                  : 'Paddy Drying (MVP)'}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeToolTab === 'finance'}
              data-testid="tab-tool-finance"
              onClick={() => setActiveToolTab('finance')}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-75 sm:text-sm ${
                activeToolTab === 'finance'
                  ? 'bg-[#14362D] text-[#FAF9F5]'
                  : 'text-[#52615B] hover:text-[#14362D]'
              }`}
            >
              <Calculator className="h-4 w-4 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'একক ও What-If হিসাব'
                  : 'Units & What-If Finance'}
              </span>
            </button>
          </div>
        </div>

        {activeToolTab === 'drying' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Inputs Column (5 cols) */}
            <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between border-b border-[#DEDBD0] pb-3">
                <h3 className="text-sm font-bold text-[#14362D]">
                  {lang === 'bn' ? 'ধান ও আবহাওয়ার তথ্য দিন' : 'Drying & Forecast Inputs'}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDryingInput({
                      paddyKg: 800,
                      rainProbPct: 60,
                      rainfallMm: 14,
                      humidityPct: 84,
                      sellPricePerTonneBdt: 12500,
                      storageMethod: 'hermetic',
                      storageAppreciationPct: 2,
                      forecastAgeMinutes: 45,
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#52615B] hover:text-[#14362D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{lang === 'bn' ? 'ডিফল্ট' : 'Reset'}</span>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="input-paddy-kg"
                      className="block text-xs font-semibold text-[#52615B]"
                    >
                      {lang === 'bn' ? 'ধানের পরিমাণ (কেজি)' : 'Paddy Weight (kg)'}
                    </label>
                    <input
                      id="input-paddy-kg"
                      data-testid="input-paddy-kg"
                      type="number"
                      min={0}
                      max={50000}
                      value={dryingInput.paddyKg}
                      onChange={(e) =>
                        onChangeDryingInput({
                          ...dryingInput,
                          paddyKg: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-2 text-sm font-semibold text-[#14362D] tabular-nums focus:border-[#14362D] focus:bg-white focus:outline-none"
                    />
                    <div className="font-mono mt-1 text-[11px] text-[#52615B] tabular-nums">
                      = {dryingResult.maundEquivalent} {lang === 'bn' ? 'মণ (৪০ কেজি/মণ)' : 'maund'}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="input-price-tonne"
                      className="block text-xs font-semibold text-[#52615B]"
                    >
                      {lang === 'bn' ? 'আজকের বাজার দর (৳/টন)' : 'Today Offer (BDT/tonne)'}
                    </label>
                    <input
                      id="input-price-tonne"
                      data-testid="input-price-tonne"
                      type="number"
                      min={0}
                      step={500}
                      value={dryingInput.sellPricePerTonneBdt}
                      onChange={(e) =>
                        onChangeDryingInput({
                          ...dryingInput,
                          sellPricePerTonneBdt: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-2 text-sm font-semibold text-[#14362D] tabular-nums focus:border-[#14362D] focus:bg-white focus:outline-none"
                    />
                    <div className="font-mono mt-1 text-[11px] text-[#52615B] tabular-nums">
                      ≈ ৳{Math.round(dryingInput.sellPricePerTonneBdt / 25)}/{lang === 'bn' ? 'মণ' : 'maund'}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="slider-rain-prob" className="text-[#52615B]">
                      {lang === 'bn' ? 'বৃষ্টির সম্ভাবনা (%)' : 'Forecast Rain Probability'}
                    </label>
                    <span className="font-mono text-[#14362D] tabular-nums">
                      {dryingInput.rainProbPct}%
                    </span>
                  </div>
                  <input
                    id="slider-rain-prob"
                    data-testid="slider-rain-prob"
                    type="range"
                    min={0}
                    max={100}
                    value={dryingInput.rainProbPct}
                    onChange={(e) =>
                      onChangeDryingInput({
                        ...dryingInput,
                        rainProbPct: Number(e.target.value),
                      })
                    }
                    className="mt-1.5 w-full accent-[#14362D]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <label htmlFor="slider-rain-mm" className="text-[#52615B]">
                        {lang === 'bn' ? 'বৃষ্টিপাত (মিমি)' : 'Rainfall (mm)'}
                      </label>
                      <span className="font-mono text-[#14362D] tabular-nums">
                        {dryingInput.rainfallMm} mm
                      </span>
                    </div>
                    <input
                      id="slider-rain-mm"
                      type="range"
                      min={0}
                      max={60}
                      value={dryingInput.rainfallMm}
                      onChange={(e) =>
                        onChangeDryingInput({
                          ...dryingInput,
                          rainfallMm: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 w-full accent-[#14362D]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <label htmlFor="slider-humidity" className="text-[#52615B]">
                        {lang === 'bn' ? 'আর্দ্রতা (%)' : 'Humidity (%)'}
                      </label>
                      <span className="font-mono text-[#14362D] tabular-nums">
                        {dryingInput.humidityPct}%
                      </span>
                    </div>
                    <input
                      id="slider-humidity"
                      type="range"
                      min={35}
                      max={100}
                      value={dryingInput.humidityPct}
                      onChange={(e) =>
                        onChangeDryingInput({
                          ...dryingInput,
                          humidityPct: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 w-full accent-[#14362D]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52615B]">
                    {lang === 'bn' ? '৩ মাসের সংরক্ষণ পদ্ধতি' : '3-Month Storage Method'}
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'hermetic', en: 'Hermetic (~1%)', bn: 'হারমেটিক (~১%)' },
                        { id: 'metal_bin', en: 'Metal Bin (~3%)', bn: 'ধাতব পাত্র (~৩%)' },
                        { id: 'jute_gola', en: 'Jute/Gola (~8%)', bn: 'চটের বস্তা (~৮%)' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          onChangeDryingInput({
                            ...dryingInput,
                            storageMethod: m.id as StorageMethod,
                          })
                        }
                        className={`cursor-pointer rounded-md border px-2 py-2 text-[11px] font-semibold transition-colors ${
                          dryingInput.storageMethod === m.id
                            ? 'border-[#14362D] bg-[#14362D] text-[#FAF9F5]'
                            : 'border-[#DEDBD0] bg-[#FAF9F5] text-[#52615B] hover:border-[#14362D]'
                        }`}
                      >
                        {lang === 'bn' ? m.bn : m.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Forecast Freshness Toggle */}
                <div className="flex items-center justify-between rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3.5 py-2.5">
                  <div>
                    <div className="text-xs font-semibold text-[#14362D]">
                      {lang === 'bn' ? 'আবহাওয়া তথ্যের বয়স' : 'Forecast Freshness Guardrail'}
                    </div>
                    <div className="font-mono text-[11px] text-[#52615B] tabular-nums">
                      {dryingResult.isForecastStale
                        ? 'Updated 8h ago (>6h threshold)'
                        : 'Updated 45 mins ago · BAMIS/Meteo Sample'}
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-stale-forecast"
                    onClick={() =>
                      onChangeDryingInput({
                        ...dryingInput,
                        forecastAgeMinutes: dryingResult.isForecastStale ? 45 : 480,
                      })
                    }
                    className="cursor-pointer rounded-md border border-[#DEDBD0] bg-white px-2.5 py-1 text-xs font-semibold text-[#14362D] hover:bg-[#EAF0EA]"
                  >
                    {dryingResult.isForecastStale
                      ? lang === 'bn'
                        ? 'তাজা তথ্য লোড'
                        : 'Restore Fresh'
                      : lang === 'bn'
                        ? 'পুরোনো তথ্য পরীক্ষা'
                        : 'Test Stale State'}
                  </button>
                </div>
              </div>
            </div>

            {/* Output & Sell-vs-Store Column (7 cols) */}
            <div className="flex flex-col justify-between rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDBD0] pb-4">
                  <div>
                    <div className="text-xs font-semibold text-[#52615B]">
                      {lang === 'bn' ? 'পরামর্শের সারসংক্ষেপ' : 'Deterministic Recommendation'}
                    </div>
                    <div className="font-mono mt-0.5 text-lg font-bold text-[#14362D] tabular-nums">
                      {dryingResult.dryingWindowHours}{' '}
                      {lang === 'bn' ? 'ঘণ্টা নিরাপদ রোদ জানালা' : 'hrs safe open-air drying window'}
                    </div>
                  </div>
                  <div
                    data-testid="drying-risk-status"
                    className={`rounded-md border px-3 py-1.5 text-xs font-bold ${riskBadgeStyle}`}
                  >
                    {riskLabel}
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <p className="font-bn text-base font-bold leading-snug text-[#14362D]">
                    {lang === 'bn' ? dryingResult.headlineBn : dryingResult.headlineEn}
                  </p>
                  <p className="font-bn text-sm leading-relaxed text-[#52615B]">
                    {lang === 'bn' ? dryingResult.reasonBn : dryingResult.reasonEn}
                  </p>
                  <div className="flex items-start gap-2 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-3 text-xs text-[#52615B]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D1E]" />
                    <span className="font-bn">
                      {lang === 'bn' ? dryingResult.uncertaintyBn : dryingResult.uncertaintyEn}
                    </span>
                  </div>
                </div>

                {/* Sell Now vs Store 3 Months Table */}
                <div className="mt-6">
                  <h4 className="mb-2.5 text-xs font-bold tracking-wide text-[#52615B] uppercase">
                    {lang === 'bn'
                      ? 'আজ বিক্রি বনাম ৩ মাস সংরক্ষণ (নমুনা হিসাব)'
                      : 'Sell Today vs. 3-Month Storage Comparison'}
                  </h4>
                  <div className="overflow-x-auto rounded-lg border border-[#DEDBD0]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#DEDBD0] bg-[#FAF9F5] text-[#52615B]">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">
                            {lang === 'bn' ? 'সিদ্ধান্ত' : 'Option'}
                          </th>
                          <th className="px-4 py-2.5 font-semibold">
                            {lang === 'bn' ? 'ধরা অনুমান' : 'Visible Assumptions'}
                          </th>
                          <th className="px-4 py-2.5 text-right font-semibold">
                            {lang === 'bn' ? 'সম্ভাব্য নিট প্রাপ্তি' : 'Estimated Net (BDT)'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DEDBD0]">
                        <tr
                          className={
                            dryingResult.sellVsStoreVerdict === 'sell_now' ? 'bg-[#EAF0EA]/55' : ''
                          }
                        >
                          <td className="px-4 py-3 font-semibold text-[#14362D]">
                            {lang === 'bn' ? 'আজই বিক্রি করুন' : 'Sell Today'}
                          </td>
                          <td className="px-4 py-3 text-[#52615B]">
                            {dryingInput.paddyKg} kg @ ৳
                            {dryingInput.sellPricePerTonneBdt.toLocaleString('en-US')}/t
                          </td>
                          <td
                            data-testid="sell-now-revenue"
                            className="font-mono px-4 py-3 text-right font-bold text-[#14362D] tabular-nums"
                          >
                            ৳{dryingResult.sellNowRevenueBdt.toLocaleString('en-US')}
                          </td>
                        </tr>
                        <tr
                          className={
                            dryingResult.sellVsStoreVerdict === 'store_protected'
                              ? 'bg-[#EAF0EA]/55'
                              : ''
                          }
                        >
                          <td className="px-4 py-3 font-semibold text-[#14362D]">
                            {lang === 'bn' ? '৩ মাস সংরক্ষণ' : 'Store 3 Months'}
                          </td>
                          <td className="px-4 py-3 text-[#52615B]">
                            -{dryingResult.storageLossPct}% loss · -৳{dryingResult.storageCostBdt} handling · +{dryingInput.storageAppreciationPct ?? 2}% price delta
                          </td>
                          <td
                            data-testid="store-net-revenue"
                            className="font-mono px-4 py-3 text-right font-bold text-[#14362D] tabular-nums"
                          >
                            ৳{dryingResult.store3MoNetBdt.toLocaleString('en-US')}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Save Plan Trigger */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DEDBD0] pt-4">
                <span className="text-xs text-[#52615B]">
                  {lang === 'bn'
                    ? 'ফলাফল সরাসরি ফার্ম মেমোরি ও SMS সারাংশে যুক্ত হবে।'
                    : 'Syncs directly with Farm Memory & SMS recap payload.'}
                </span>
                <button
                  type="button"
                  data-testid="btn-save-drying-plan"
                  onClick={onSavePlanToMemory}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#14362D] px-4 py-2.5 text-xs font-semibold text-[#FAF9F5] transition-colors hover:bg-[#1F4D40]"
                >
                  {planSavedFeedback ? (
                    <>
                      <Check className="h-4 w-4 text-[#86EFAC]" />
                      <span>
                        {lang === 'bn' ? 'ফার্ম মেমোরিতে সংরক্ষিত' : 'Saved to Farm Memory'}
                      </span>
                    </>
                  ) : (
                    <span>
                      {lang === 'bn' ? 'পরিকল্পনা সংরক্ষণ করুন' : 'Save Action Plan to Memory'}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: LOCAL UNIT CONVERTER & CROP FINANCE WHAT-IF LAB */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Unit Converter + Baseline Finance Inputs (5 cols) */}
            <div className="space-y-6 lg:col-span-5">
              {/* Local BD Unit Converter */}
              <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-5">
                <h3 className="border-b border-[#DEDBD0] pb-2.5 text-sm font-bold text-[#14362D]">
                  {lang === 'bn'
                    ? 'স্থানীয় একক রূপান্তর (বিঘা · শতক · মণ · কেজি)'
                    : 'Bangladesh Local Unit Converter'}
                </h3>
                <div className="mt-3.5 space-y-3">
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={areaVal}
                      onChange={(e) => setAreaVal(Math.max(0, Number(e.target.value) || 0))}
                      aria-label="Land area value"
                      className="font-mono col-span-5 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-2 text-sm font-semibold tabular-nums focus:border-[#14362D] focus:outline-none"
                    />
                    <select
                      value={areaUnit}
                      onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                      aria-label="Land area unit"
                      className="col-span-7 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold text-[#14362D] focus:border-[#14362D] focus:outline-none"
                    >
                      <option value="bigha">Bigha (বিঘা · 33 decimal)</option>
                      <option value="decimal">Decimal (শতক)</option>
                      <option value="acre">Acre (একর)</option>
                    </select>
                  </div>
                  <div className="font-mono rounded-lg bg-[#FAF9F5] px-3 py-2 text-xs text-[#14362D] tabular-nums">
                    {areaConv.bigha} bigha = {areaConv.decimal} decimal = {areaConv.acre} acre
                  </div>

                  <div className="grid grid-cols-12 gap-2 pt-1">
                    <input
                      type="number"
                      min={0}
                      step="10"
                      value={weightVal}
                      onChange={(e) => setWeightVal(Math.max(0, Number(e.target.value) || 0))}
                      aria-label="Grain weight value"
                      className="font-mono col-span-5 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-2 text-sm font-semibold tabular-nums focus:border-[#14362D] focus:outline-none"
                    />
                    <select
                      value={weightUnit}
                      onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                      aria-label="Grain weight unit"
                      className="col-span-7 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold text-[#14362D] focus:border-[#14362D] focus:outline-none"
                    >
                      <option value="kg">Kilogram (কেজি)</option>
                      <option value="maund">Maund (মণ · 40 kg)</option>
                    </select>
                  </div>
                  <div className="font-mono rounded-lg bg-[#FAF9F5] px-3 py-2 text-xs text-[#14362D] tabular-nums">
                    {weightConv.kg} kg = {weightConv.maund} maund = {weightConv.tonnes} tonnes
                  </div>
                </div>
              </div>

              {/* Crop Finance Baseline Inputs */}
              <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-5">
                <h3 className="border-b border-[#DEDBD0] pb-2.5 text-sm font-bold text-[#14362D]">
                  {lang === 'bn' ? 'ফসলের মূল বাজেট ও খরচ' : 'Baseline Crop Budget Inputs'}
                </h3>
                <div className="mt-3.5 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52615B]">
                      {lang === 'bn' ? 'জমি (বিঘা)' : 'Plot Size (Bigha)'}
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={financeInput.areaBigha}
                      onChange={(e) =>
                        onChangeFinanceInput({
                          ...financeInput,
                          areaBigha: Math.max(0.5, Number(e.target.value) || 0.5),
                        })
                      }
                      className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-1.5 text-sm font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52615B]">
                      {lang === 'bn' ? 'হাতের বাজেট (৳)' : 'Available Budget (৳)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={financeInput.budgetBdt}
                      onChange={(e) =>
                        onChangeFinanceInput({
                          ...financeInput,
                          budgetBdt: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-1.5 text-sm font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52615B]">
                      {lang === 'bn' ? 'ফলন/বিঘা (কেজি)' : 'Yield / Bigha (kg)'}
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={50}
                      value={financeInput.expectedYieldKgPerBigha}
                      onChange={(e) =>
                        onChangeFinanceInput({
                          ...financeInput,
                          expectedYieldKgPerBigha: Math.max(100, Number(e.target.value) || 100),
                        })
                      }
                      className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-1.5 text-sm font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52615B]">
                      {lang === 'bn' ? 'বিক্রয় মূল্য (৳/কেজি)' : 'Price / kg (BDT)'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={financeInput.marketPricePerKgBdt}
                      onChange={(e) =>
                        onChangeFinanceInput({
                          ...financeInput,
                          marketPricePerKgBdt: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3 py-1.5 text-sm font-semibold tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Isolated What-If Comparison Matrix (7 cols) */}
            <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-6 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD0] pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#14362D]">
                    {lang === 'bn'
                      ? 'What-If ঝুঁকি বিশ্লেষণ (মূল পরিকল্পনা অপরিবর্তিত থাকে)'
                      : 'Isolated What-If Stress Test (Saved Plan Remains Untouched)'}
                  </h3>
                  <p className="text-xs text-[#52615B]">
                    {lang === 'bn'
                      ? 'বৃষ্টি বা বাজারদর বদলালে লাভ ও ব্রেক-ইভেন কীভাবে বদলায় তা দেখুন।'
                      : 'Adjust shocks below to see impact on profit, ROI, and break-even price.'}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#B87D1E] tabular-nums">
                  Break-even: ৳{financeResult.breakEvenPricePerKgBdt}/kg
                </span>
              </div>

              {/* 3 What-If Sliders */}
              <div className="mb-5 grid grid-cols-1 gap-4 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-4 sm:grid-cols-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{lang === 'bn' ? 'ফলন পরিবর্তন' : 'Yield Delta'}</span>
                    <span className="font-mono tabular-nums">
                      {whatIfDelta.yieldDeltaPct > 0 ? '+' : ''}
                      {whatIfDelta.yieldDeltaPct}%
                    </span>
                  </div>
                  <input
                    data-testid="slider-whatif-yield"
                    type="range"
                    min={-40}
                    max={30}
                    value={whatIfDelta.yieldDeltaPct}
                    onChange={(e) =>
                      setWhatIfDelta({ ...whatIfDelta, yieldDeltaPct: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-[#B87D1E]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{lang === 'bn' ? 'বাজারদর পরিবর্তন' : 'Price Delta'}</span>
                    <span className="font-mono tabular-nums">
                      {whatIfDelta.priceDeltaPct > 0 ? '+' : ''}
                      {whatIfDelta.priceDeltaPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-30}
                    max={30}
                    value={whatIfDelta.priceDeltaPct}
                    onChange={(e) =>
                      setWhatIfDelta({ ...whatIfDelta, priceDeltaPct: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-[#B87D1E]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{lang === 'bn' ? 'খরচ পরিবর্তন' : 'Input Cost Delta'}</span>
                    <span className="font-mono tabular-nums">
                      {whatIfDelta.inputCostDeltaPct > 0 ? '+' : ''}
                      {whatIfDelta.inputCostDeltaPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-20}
                    max={40}
                    value={whatIfDelta.inputCostDeltaPct}
                    onChange={(e) =>
                      setWhatIfDelta({ ...whatIfDelta, inputCostDeltaPct: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-[#B87D1E]"
                  />
                </div>
              </div>

              {/* Comparison Table */}
              <div className="overflow-x-auto rounded-lg border border-[#DEDBD0]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#DEDBD0] bg-[#FAF9F5] text-[#52615B]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">
                        {lang === 'bn' ? 'হিসাব সূচক' : 'Metric'}
                      </th>
                      <th className="px-4 py-2.5 text-right font-semibold">
                        {lang === 'bn' ? 'সংরক্ষিত পরিকল্পনা' : 'Saved Baseline'}
                      </th>
                      <th className="px-4 py-2.5 text-right font-semibold">
                        {lang === 'bn' ? 'What-If পরিস্থিতি' : 'What-If Scenario'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DEDBD0]">
                    <tr>
                      <td className="px-4 py-2.5 font-medium">
                        {lang === 'bn' ? 'মোট উৎপাদন খরচ' : 'Total Production Cost'}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        ৳{whatIf.baseline.totalCostBdt.toLocaleString('en-US')}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        ৳{whatIf.scenario.totalCostBdt.toLocaleString('en-US')}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">
                        {lang === 'bn' ? 'সম্ভাব্য মোট আয়' : 'Gross Crop Revenue'}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        ৳{whatIf.baseline.grossRevenueBdt.toLocaleString('en-US')}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        ৳{whatIf.scenario.grossRevenueBdt.toLocaleString('en-US')}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#14362D]">
                        {lang === 'bn' ? 'নিট লাভ / ক্ষতি' : 'Net Margin'}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right font-bold text-[#14362D] tabular-nums">
                        ৳{whatIf.baseline.netProfitBdt.toLocaleString('en-US')}
                      </td>
                      <td
                        data-testid="whatif-net-profit"
                        className={`font-mono px-4 py-2.5 text-right font-bold tabular-nums ${
                          whatIf.scenario.netProfitBdt >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'
                        }`}
                      >
                        ৳{whatIf.scenario.netProfitBdt.toLocaleString('en-US')}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">
                        {lang === 'bn' ? 'বিনিয়োগের ওপর রিটার্ন (ROI)' : 'Return on Cost (ROI)'}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        {whatIf.baseline.roiPct}%
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right font-semibold tabular-nums">
                        {whatIf.scenario.roiPct}%
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">
                        {lang === 'bn' ? 'ব্রেক-ইভেন বিক্রয় দর' : 'Break-Even Price'}
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        ৳{whatIf.baseline.breakEvenPricePerKgBdt}/kg
                      </td>
                      <td className="font-mono px-4 py-2.5 text-right tabular-nums">
                        ৳{whatIf.scenario.breakEvenPricePerKgBdt}/kg
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Safety & Non-Goal Escalation Footer Note */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] px-5 py-4 text-xs leading-relaxed text-[#52615B]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D1E]" />
          <div>
            <strong className="text-[#14362D]">
              {lang === 'bn' ? 'নিরাপত্তা ও তথ্যসূত্র নীতি:' : 'Safety & Source Discipline:'}
            </strong>{' '}
            {lang === 'bn'
              ? 'খামারি কোনো অনুমানভিত্তিক কীটনাশকের ডোজ, রোগ নির্ণয় বা নিশ্চিত মুনাফার গ্যারান্টি দেয় না। উচ্চ ঝুঁকিপূর্ণ রোগ বা তথ্যবিরোধের ক্ষেত্রে সরাসরি উপজেলা কৃষি কর্মকর্তা অথবা ১৬১২৩ নম্বরে রেফার করা হয়।'
              : 'Khamari never fabricates pesticide dosages, diagnoses livestock/crop diseases autonomously, or guarantees market profit. Severe or conflicting queries escalate directly to Upazila Officers or AIS 16123.'}
          </div>
        </div>
      </div>
    </section>
  );
};
