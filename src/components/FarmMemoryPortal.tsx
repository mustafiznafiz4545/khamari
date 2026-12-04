import React, { useState } from 'react';
import {
  Sprout,
  Bell,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import type {
  FarmProject,
  Language,
  SmsSummaryResult,
} from '../utils/advisory';
import { validateBdPhone } from '../utils/advisory';

interface FarmMemoryPortalProps {
  lang: Language;
  projects: FarmProject[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  farmerPhone: string;
  farmerName: string;
  onBindSubscription: (params: {
    phone: string;
    name: string;
    tierLabel: string;
    paymentMethod: string;
  }) => void;
  smsSummary: SmsSummaryResult;
}

const PLAN_TIERS = [
  {
    id: 'basic',
    titleEn: 'Basic',
    titleBn: 'বেসিক',
    priceBdt: 49,
    limitEn: '2 Farm Projects · Inbound + SMS',
    limitBn: '২টি ফার্ম প্রজেক্ট · কল + SMS',
  },
  {
    id: 'pro',
    titleEn: 'Pro',
    titleBn: 'প্রো',
    priceBdt: 99,
    limitEn: '5 Farm Projects · Opt-in Alerts',
    limitBn: '৫টি প্রজেক্ট · আবহাওয়া সতর্কতা',
  },
  {
    id: 'coop',
    titleEn: 'Co-op / NGO',
    titleBn: 'সমিতি / এনজিও',
    priceBdt: 249,
    limitEn: 'Up to 15 Projects · Group Plan',
    limitBn: '১৫টি প্রজেক্ট · দলগত প্যাক',
  },
];

export const FarmMemoryPortal: React.FC<FarmMemoryPortalProps> = ({
  lang,
  projects,
  activeProjectId,
  onSelectProject,
  farmerPhone,
  farmerName,
  onBindSubscription,
  smsSummary,
}) => {
  const [phoneInput, setPhoneInput] = useState<string>(farmerPhone);
  const [nameInput, setNameInput] = useState<string>(farmerName);
  const [selectedTier, setSelectedTier] = useState<string>('pro');
  const [paymentMethod, setPaymentMethod] = useState<string>('bKash');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [subConfirmed, setSubConfirmed] = useState<string | null>(null);

  // Opt-in consent & quiet hours state
  const [optInAlerts, setOptInAlerts] = useState<boolean>(true);
  const [quietHours, setQuietHours] = useState<boolean>(true);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateBdPhone(phoneInput);
    if (!check.valid) {
      setPhoneError(lang === 'bn' ? check.errorBn ?? 'সঠিক নম্বর দিন' : check.errorEn ?? 'Invalid phone');
      setSubConfirmed(null);
      return;
    }

    const trimmedName = nameInput.trim() || 'মোঃ রহিম উদ্দিন';
    const tierObj = PLAN_TIERS.find((t) => t.id === selectedTier) ?? PLAN_TIERS[1];
    const tierLabel = `${tierObj.titleEn} (৳${tierObj.priceBdt}/mo)`;

    setPhoneError(null);
    setPhoneInput(check.normalized);
    onBindSubscription({
      phone: check.normalized,
      name: trimmedName,
      tierLabel,
      paymentMethod,
    });

    setSubConfirmed(
      lang === 'bn'
        ? `সক্রিয় হয়েছে: ${trimmedName} (${check.normalized}) — ${tierLabel} (${paymentMethod})`
        : `Bound & active preview: ${trimmedName} (${check.normalized}) on ${tierLabel} via ${paymentMethod}.`
    );
  };

  return (
    <section
      id="memory"
      className="border-b border-[#DEDBD0] bg-[#F2F0E6]/65 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-[0.12em] text-[#B87D1E] uppercase">
            03. {lang === 'bn' ? 'ফার্ম মেমোরি, সম্মতি ও সাবস্ক্রিপশন' : 'Shared Farm Memory & Account Binding'}
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#14362D] sm:text-3xl">
            {lang === 'bn'
              ? 'একটি +880 নম্বরের অধীনে আলাদা প্রজেক্ট ও অপ্ট-ইন সতর্কতা'
              : 'Isolated farm projects, consent controls, and phone binding'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Multi-Project Farm Memory + Consent + SMS Recap (7 cols) */}
          <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-6 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD0] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#14362D]">
                  {lang === 'bn' ? 'সংযুক্ত প্রজেক্টসমূহ' : 'Linked Farm Projects'}
                </h3>
                <p className="text-xs text-[#52615B]">
                  {farmerName} · <span className="font-mono">{farmerPhone}</span>
                </p>
              </div>
              <span className="text-xs font-medium text-[#52615B]">
                {lang === 'bn'
                  ? 'নমুনা প্রোফাইল · প্রতিটি প্রজেক্ট আলাদা থাকে'
                  : 'Sample profile · Projects never mix'}
              </span>
            </div>

            {/* Project Selector Tabs */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {projects.map((proj) => {
                const isActive = proj.id === activeProject.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    data-testid={`project-tab-${proj.id}`}
                    onClick={() => onSelectProject(proj.id)}
                    className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                      isActive
                        ? 'border-[#14362D] bg-[#EAF0EA]/75'
                        : 'border-[#DEDBD0] bg-[#FAF9F5] hover:border-[#14362D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-bold tracking-wide text-[#B87D1E] uppercase">
                        {proj.isMvpCore
                          ? lang === 'bn'
                            ? 'MVP মূল'
                            : 'MVP Core'
                          : lang === 'bn'
                            ? 'রোডম্যাপ'
                            : 'Roadmap'}
                      </span>
                      <Sprout className="h-3.5 w-3.5 text-[#14362D]" />
                    </div>
                    <div className="font-bn mt-1.5 text-xs font-bold text-[#14362D]">
                      {lang === 'bn' ? proj.titleBn : proj.titleEn}
                    </div>
                    <div className="font-bn mt-0.5 text-[11px] text-[#52615B]">
                      {lang === 'bn' ? proj.scaleLabelBn : proj.scaleLabelEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Project Detail Ledger */}
            <div className="mt-5 rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD0] pb-2.5">
                <div className="font-bn text-sm font-bold text-[#14362D]">
                  {lang === 'bn' ? activeProject.titleBn : activeProject.titleEn}
                </div>
                <span className="font-mono text-[11px] text-[#52615B] tabular-nums">
                  {activeProject.updatedAt}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-[#52615B]">
                    {lang === 'bn' ? 'অবস্থান ও ধরন' : 'Location & Context'}
                  </dt>
                  <dd className="font-bn mt-0.5 font-medium text-[#17231E]">
                    {lang === 'bn' ? activeProject.locationBn : activeProject.locationEn}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#52615B]">
                    {lang === 'bn' ? 'পর্যায় ও বাজেট' : 'Stage & Budget'}
                  </dt>
                  <dd className="font-bn font-mono mt-0.5 font-medium text-[#17231E] tabular-nums">
                    {lang === 'bn' ? activeProject.stageBn : activeProject.stageEn} · ৳
                    {activeProject.budgetBdt.toLocaleString('en-US')}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-[#52615B]">
                    {lang === 'bn' ? 'সর্বশেষ সংরক্ষিত করণীয়' : 'Latest Saved Action Plan'}
                  </dt>
                  <dd
                    data-testid="active-project-action"
                    className="font-bn mt-1 rounded-md border border-[#DEDBD0] bg-white px-3 py-2 font-medium text-[#14362D]"
                  >
                    {lang === 'bn' ? activeProject.latestActionBn : activeProject.latestActionEn}
                  </dd>
                </div>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52615B]">
                  <span>Source: {activeProject.sourceRef}</span>
                </div>
              </dl>
            </div>

            {/* Consent & Bengali SMS Segment Readout */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#14362D]">
                  <Bell className="h-3.5 w-3.5 text-[#B87D1E]" />
                  <span>{lang === 'bn' ? 'সম্মতি ও নীরব সময়' : 'Opt-in & Quiet Hours'}</span>
                </div>
                <div className="mt-2.5 space-y-2 text-xs">
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-[#52615B]">
                      {lang === 'bn' ? 'জরুরি আবহাওয়া কল/SMS' : 'Outbound weather alerts'}
                    </span>
                    <input
                      type="checkbox"
                      checked={optInAlerts}
                      onChange={(e) => setOptInAlerts(e.target.checked)}
                      className="h-4 w-4 accent-[#14362D]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-[#52615B]">
                      {lang === 'bn' ? 'রাত ৯টা–সকাল ৬টা কল বন্ধ' : 'Quiet hours (9 PM–6 AM)'}
                    </span>
                    <input
                      type="checkbox"
                      checked={quietHours}
                      onChange={(e) => setQuietHours(e.target.checked)}
                      className="h-4 w-4 accent-[#14362D]"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#14362D]">
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-[#14362D]" />
                    {lang === 'bn' ? 'বাংলা SMS প্রিভিউ' : 'Bengali SMS Payload'}
                  </span>
                  <span className="font-mono text-[11px] font-normal text-[#52615B] tabular-nums">
                    {smsSummary.charCount} ch · {smsSummary.unicodeSegments} UCS-2 seg
                  </span>
                </div>
                <p className="font-bn mt-2 text-[11px] leading-relaxed text-[#17231E]">
                  {smsSummary.text}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Phone Binding & Proposed Pricing Hypotheses Form (5 cols) */}
          <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#DEDBD0] pb-3">
              <h3 className="text-sm font-bold text-[#14362D]">
                {lang === 'bn'
                  ? 'ফোন নম্বর যুক্ত করুন ও প্রস্তাবিত প্যাক'
                  : 'Bind Mobile Number & Proposed Plans'}
              </h3>
              <span className="text-[11px] font-semibold text-[#52615B]">
                {lang === 'bn' ? 'প্রস্তাবিত মডেল' : 'Pricing Hypothesis'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="sub-phone-input"
                  className="block text-xs font-semibold text-[#52615B]"
                >
                  {lang === 'bn' ? 'কৃষকের মোবাইল নম্বর (+880)' : 'Farmer Mobile Number (+880)'}
                </label>
                <input
                  id="sub-phone-input"
                  data-testid="sub-phone-input"
                  type="text"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+880 1712-345678"
                  className="font-mono mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-semibold text-[#14362D] focus:border-[#14362D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sub-name-input"
                  className="block text-xs font-semibold text-[#52615B]"
                >
                  {lang === 'bn' ? 'কৃষক / পরিবারের নাম' : 'Farmer / Household Name'}
                </label>
                <input
                  id="sub-name-input"
                  data-testid="sub-name-input"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="font-bn mt-1 w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#17231E] focus:border-[#14362D] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Proposed Plan Tier Selection */}
              <div>
                <div className="mb-1.5 text-xs font-semibold text-[#52615B]">
                  {lang === 'bn'
                    ? 'প্রস্তাবিত প্যাক (পাইলট অনুমান)'
                    : 'Proposed Plan Tiers (Pilot Hypotheses)'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PLAN_TIERS.map((tier) => {
                    const isSelected = selectedTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        data-testid={`tier-btn-${tier.id}`}
                        onClick={() => setSelectedTier(tier.id)}
                        className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#14362D] bg-[#EAF0EA]'
                            : 'border-[#DEDBD0] bg-[#FAF9F5] hover:border-[#14362D]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#14362D]">
                          {lang === 'bn' ? tier.titleBn : tier.titleEn}
                        </div>
                        <div className="font-mono mt-0.5 text-base font-bold text-[#B87D1E] tabular-nums">
                          ৳{tier.priceBdt}
                          <span className="text-[10px] font-normal text-[#52615B]">/mo</span>
                        </div>
                        <div className="mt-1 text-[10px] leading-tight text-[#52615B]">
                          {lang === 'bn' ? tier.limitBn : tier.limitEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Channel */}
              <div>
                <div className="mb-1.5 text-xs font-semibold text-[#52615B]">
                  {lang === 'bn' ? 'পেমেন্ট মাধ্যম (প্রিভিউ)' : 'Payment Channel (Mock Preview)'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {['bKash', 'Nagad', 'SSLCommerz'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`cursor-pointer rounded-md border py-2 text-xs font-semibold transition-colors ${
                        paymentMethod === method
                          ? 'border-[#14362D] bg-[#14362D] text-[#FAF9F5]'
                          : 'border-[#DEDBD0] bg-[#FAF9F5] text-[#52615B]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {phoneError && (
                <div
                  role="alert"
                  data-testid="sub-error"
                  className="flex items-start gap-2 rounded-lg border border-[#DC2626]/40 bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{phoneError}</span>
                </div>
              )}

              {subConfirmed && (
                <div
                  data-testid="sub-success"
                  className="flex items-start gap-2 rounded-lg border border-[#16A34A]/40 bg-[#F0FDF4] p-3 text-xs font-semibold text-[#15803D]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="font-bn">{subConfirmed}</span>
                </div>
              )}

              <button
                type="submit"
                data-testid="btn-bind-subscription"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#14362D] px-4 py-3 text-sm font-semibold text-[#FAF9F5] transition-colors hover:bg-[#1F4D40]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {lang === 'bn'
                    ? 'নম্বর যুক্ত ও প্রিভিউ সক্রিয় করুন'
                    : 'Bind Number & Activate Preview'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
