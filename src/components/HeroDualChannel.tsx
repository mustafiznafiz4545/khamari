import React from 'react';
import { PhoneCall, Globe, Database, ArrowRight } from 'lucide-react';
import type { Language } from '../utils/advisory';

interface HeroDualChannelProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onStartDemo: (channel: 'phone' | 'website') => void;
}

export const HeroDualChannel: React.FC<HeroDualChannelProps> = ({
  lang,
  onChangeLang,
  onStartDemo,
}) => {
  return (
    <section
      id="top"
      className="border-b border-[#DEDBD0] bg-[#FAF9F5] pb-16 pt-8 sm:pb-20 sm:pt-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Meta Bar + Language Switcher (placed cleanly inside page workspace, not header) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DEDBD0] pb-4">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#52615B] uppercase">
            {lang === 'bn'
              ? 'খামারি · বাংলা ভয়েস ও ওয়েব কৃষি পরামর্শ প্ল্যাটফর্ম · প্রোটোটাইপ প্রদর্শনী'
              : 'Khamari (খামারি) · Paddy Drying MVP & Dual-Channel Prototype · Bangladesh'}
          </p>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-lg border border-[#DEDBD0] bg-[#FFFFFF] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              data-testid="lang-en"
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                lang === 'en'
                  ? 'bg-[#14362D] text-[#FAF9F5]'
                  : 'text-[#52615B] hover:text-[#14362D]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('bn')}
              data-testid="lang-bn"
              className={`font-bn cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                lang === 'bn'
                  ? 'bg-[#14362D] text-[#FAF9F5]'
                  : 'text-[#52615B] hover:text-[#14362D]'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Main 12-Col Asymmetric Editorial Hero */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h1
              className="font-display font-bold tracking-tight text-[#14362D]"
              style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)', lineHeight: 1.1 }}
            >
              {lang === 'bn' ? (
                <span className="font-bn">
                  একই খামারির স্মৃতি, ফোনে কল ও ওয়েবে পরামর্শ
                </span>
              ) : (
                <>
                  Bengali voice &amp; web advisory that remembers every farm{' '}
                  <span className="text-[#B87D1E]">plot.</span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#52615B] sm:text-lg">
              {lang === 'bn'
                ? 'কৃষক সাধারণ মোবাইল থেকে সরাসরি খামারি নম্বরে কল করতে পারেন অথবা পরিবার বা স্থানীয় এজেন্ট ওয়েবসাইটে বাংলা ভয়েস ও টেক্সটে কথা বলতে পারেন। দুটি পথই একই ফার্ম প্রোফাইল, আবহাওয়া তথ্য ও নির্ভুল হিসাবযন্ত্রে যুক্ত।'
                : 'A farmer can dial Khamari from any ordinary mobile phone, or open the website for direct Bengali voice and text guidance. Both routes share the same farm profile, deterministic drying & finance tools, and opt-in SMS follow-up.'}
            </p>

            {/* Primary Action + Secondary Route Link */}
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onStartDemo('phone')}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg bg-[#14362D] px-6 py-3.5 text-sm font-semibold text-[#FAF9F5] transition-colors hover:bg-[#1F4D40] focus:outline-none focus:ring-2 focus:ring-[#B87D1E] focus:ring-offset-2"
              >
                <span>
                  {lang === 'bn'
                    ? 'ইন্টারঅ্যাক্টিভ ফোন ও ওয়েব ডেমো চালু করুন'
                    : 'Open Interactive Workbench'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onStartDemo('website')}
                className="cursor-pointer border-b border-[#14362D] pb-0.5 text-sm font-semibold text-[#14362D] transition-colors hover:border-[#B87D1E] hover:text-[#B87D1E]"
              >
                {lang === 'bn'
                  ? 'সরাসরি ওয়েব অ্যাসিস্ট্যান্টে যান'
                  : 'Test Direct Browser Assistant'}
              </button>
            </div>

            {/* Clean Typographic Anchors (No Pill Badges) */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#DEDBD0] pt-6 sm:gap-6">
              <div>
                <div className="font-mono text-lg font-bold text-[#14362D] tabular-nums sm:text-2xl">
                  15.48M
                </div>
                <div className="mt-1 text-xs leading-snug text-[#52615B]">
                  {lang === 'bn'
                    ? '০.০২–১.০১ হেক্টর কৃষি খানা (২০১৯ শুমারি)'
                    : 'Holdings 0.02–1.01 ha (2019 Census)'}
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#14362D] tabular-nums sm:text-2xl">
                  2 Routes
                </div>
                <div className="mt-1 text-xs leading-snug text-[#52615B]">
                  {lang === 'bn'
                    ? 'জিএসএম কল + ব্রাউজার অ্যাসিস্ট্যান্ট'
                    : 'GSM Phone Dial-in + Direct Web'}
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#14362D] tabular-nums sm:text-2xl">
                  ≤320 ch
                </div>
                <div className="mt-1 text-xs leading-snug text-[#52615B]">
                  {lang === 'bn'
                    ? 'কল পরবর্তী বাংলা এসএমএস সারাংশ'
                    : 'Post-call Bengali SMS recap'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dual-Channel Convergence Architecture Blueprint */}
          <div
            id="channels"
            className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-6 sm:p-7 lg:col-span-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#DEDBD0] pb-3">
              <h2 className="text-sm font-bold tracking-wide text-[#14362D] uppercase">
                {lang === 'bn'
                  ? 'একই সিস্টেমে দুইটি প্রবেশপথ'
                  : 'Two Channels, One Shared Brain'}
              </h2>
              <span className="font-mono text-xs text-[#52615B]">Architecture</span>
            </div>

            <div className="space-y-3.5">
              {/* Channel A */}
              <div className="rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#14362D] text-[#FAF9F5]">
                    <PhoneCall className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#14362D]">
                      {lang === 'bn'
                        ? 'চ্যানেল A · সাধারণ ফোনে কল ও এসএমএস'
                        : 'Channel A · Dial from Any Phone'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52615B]">
                      {lang === 'bn'
                        ? 'মোবাইল নম্বর → টেলিফোনি / SIP → ভয়েস গেটওয়ে → কথোপকথন ও কল শেষে বাংলা এসএমএস।'
                        : 'Mobile call → Telephony / SIP → Voice Gateway → Spoken Bengali reply + post-call SMS summary.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Channel B */}
              <div className="rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#B87D1E] text-[#FFFFFF]">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#14362D]">
                      {lang === 'bn'
                        ? 'চ্যানেল B · সরাসরি ওয়েবসাইট অ্যাসিস্ট্যান্ট'
                        : 'Channel B · Direct Browser Voice / Text'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52615B]">
                      {lang === 'bn'
                        ? 'কৃষক, পরিবার বা এজেন্ট ব্রাউজারে লিখে বা কথা বলে সরাসরি পরামর্শ ও হিসাব দেখতে পারেন।'
                        : 'Farmers, family members, or local agents communicate directly in the browser via text or voice.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Converged Core */}
              <div className="flex items-center justify-center py-0.5 text-[#52615B]" aria-hidden="true">
                <svg width="160" height="22" viewBox="0 0 160 22" fill="none">
                  <path d="M35 2V11H125V2" stroke="#9EA8A3" strokeWidth="1.5" />
                  <path d="M80 11V20" stroke="#14362D" strokeWidth="1.5" />
                  <path d="M76 16L80 20L84 16" stroke="#14362D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <div className="rounded-lg border border-[#14362D]/25 bg-[#EAF0EA] p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#14362D] text-[#FAF9F5]">
                    <Database className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#14362D]">
                      {lang === 'bn'
                        ? 'অভিন্ন ফার্ম মেমোরি ও নির্ভুল ক্যালকুলেটর'
                        : 'Shared Farm Memory & Deterministic Core'}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#17231E]">
                      {lang === 'bn'
                        ? 'একই +880 প্রোফাইল · আলাদা প্রজেক্ট ইতিহাস · আবহাওয়ার সময়সীমা যাচাই · ঝুঁকিতে ১৬১২৩/অফিসারে রেফার।'
                        : 'Same +880 profile · Isolated project records · Timestamped weather checks · Expert escalation for disease/pesticides.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
