import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  PhoneIncoming,
  PhoneOff,
  MessageSquareText,
  Mic,
  Send,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import type {
  ChannelSource,
  ConversationEntry,
  DryingWindowResult,
  CropFinanceResult,
  FarmProject,
  Language,
  SmsSummaryResult,
} from '../utils/advisory';
import { generateAssistantReply } from '../utils/advisory';
import { PHONE_TURNS, type PhoneScenarioTurn } from '../data/khamariData';

interface DualChannelSimulatorProps {
  lang: Language;
  activeChannel: ChannelSource;
  onChangeChannel: (channel: ChannelSource) => void;
  activeProject: FarmProject;
  farmerPhone: string;
  farmerName: string;
  conversation: ConversationEntry[];
  onAppendConversation: (entries: ConversationEntry[]) => void;
  dryingResult: DryingWindowResult;
  financeResult: CropFinanceResult;
  smsSummary: SmsSummaryResult;
}

type SpeechActor = 'idle' | 'farmer' | 'khamari';

export const DualChannelSimulator: React.FC<DualChannelSimulatorProps> = ({
  lang,
  activeChannel,
  onChangeChannel,
  activeProject,
  farmerPhone,
  farmerName,
  conversation,
  onAppendConversation,
  dryingResult,
  financeResult,
  smsSummary,
}) => {
  const [phoneTab, setPhoneTab] = useState<'call' | 'sms'>('call');
  const [callState, setCallState] = useState<'ready' | 'active' | 'ringing' | 'missed_sms'>('ready');
  const [speakingActor, setSpeakingActor] = useState<SpeechActor>('idle');
  const [callSeconds, setCallSeconds] = useState<number>(0);
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null);
  const [completedTurns, setCompletedTurns] = useState<string[]>([]);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [liveCaptionBn, setLiveCaptionBn] = useState<string>(
    'কল বা ওয়েব অ্যাসিস্ট্যান্টের যেকোনো একটি ধাপ চালু করে লাইভ বাংলা পরামর্শ দেখুন।'
  );
  const [liveCaptionEn, setLiveCaptionEn] = useState<string>(
    'Select a Phone Call turn or send a message in the Website Assistant — both write into the same Farm Memory below.'
  );
  const [latestSmsText, setLatestSmsText] = useState<string>(smsSummary.text);

  // Channel B Browser input state
  const [webInput, setWebInput] = useState<string>('');
  const [micSimActive, setMicSimActive] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const sequenceCancelRef = useRef<boolean>(false);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLatestSmsText(smsSummary.text);
  }, [smsSummary.text]);

  useEffect(() => {
    if (callState === 'active') {
      timerRef.current = window.setInterval(() => {
        setCallSeconds((s) => s + 1);
      }, 1000);
    } else if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [callState]);

  useEffect(() => {
    return () => {
      sequenceCancelRef.current = true;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopOngoingAudio = () => {
    sequenceCancelRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeakingActor('idle');
  };

  const playClipOrFallback = (audioKey: string | undefined, fallbackDurationMs: number): Promise<void> => {
    return new Promise((resolve) => {
      if (sequenceCancelRef.current) {
        resolve();
        return;
      }

      if (!audioKey || audioMuted) {
        window.setTimeout(resolve, Math.min(fallbackDurationMs, 1400));
        return;
      }

      try {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(`/assets/audio/${audioKey}.mp3`);
        audioRef.current = audio;

        let settled = false;
        const finish = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };

        // Safety timeout so headless environments or slow codecs never hang
        const safetyTimer = window.setTimeout(finish, fallbackDurationMs + 1200);

        audio.onended = () => {
          window.clearTimeout(safetyTimer);
          finish();
        };
        audio.onerror = () => {
          window.clearTimeout(safetyTimer);
          window.setTimeout(finish, 900);
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            window.clearTimeout(safetyTimer);
            window.setTimeout(finish, 900);
          });
        }
      } catch {
        window.setTimeout(resolve, 900);
      }
    });
  };

  const handleRunPhoneTurn = async (turn: PhoneScenarioTurn) => {
    stopOngoingAudio();
    sequenceCancelRef.current = false;
    setPhoneTab('call');
    setActiveTurnId(turn.id);
    setCallState('active');

    // Step 1: Farmer speaks (or Outbound alert initiates)
    if (turn.mode === 'inbound') {
      setSpeakingActor('farmer');
      setLiveCaptionBn(`কৃষক: ${turn.farmerBn}`);
      setLiveCaptionEn(`Farmer: ${turn.farmerEn}`);
      await playClipOrFallback(turn.farmerAudioKey, 3600);
      if (sequenceCancelRef.current) return;

      setSpeakingActor('khamari');
      setLiveCaptionBn(`খামারি: ${turn.aiBn}`);
      setLiveCaptionEn(`Khamari: ${turn.aiEn}`);
      await playClipOrFallback(turn.aiAudioKey, 4500);
      if (sequenceCancelRef.current) return;
    } else {
      // Outbound call: Khamari speaks first, then farmer replies, then Khamari gives mitigation
      setSpeakingActor('khamari');
      setLiveCaptionBn(
        'খামারি (স্বয়ংক্রিয় সতর্ক কল): "আগামী ৪৮ ঘণ্টায় বটিয়াঘাটায় ভারী বৃষ্টি, গরুর হিট-স্ট্রেস ও পুকুরে অক্সিজেন ঝুঁকি রয়েছে।"'
      );
      setLiveCaptionEn(
        'Khamari Outbound Alert: "Heavy rain, cattle heat-stress & pond low-oxygen risk expected in Batiaghata within 48 hours."'
      );
      await playClipOrFallback('ai_outbound_1', 3800);
      if (sequenceCancelRef.current) return;

      setSpeakingActor('farmer');
      setLiveCaptionBn(`কৃষক: ${turn.farmerBn}`);
      setLiveCaptionEn(`Farmer: ${turn.farmerEn}`);
      await playClipOrFallback('farmer_outbound_1', 3200);
      if (sequenceCancelRef.current) return;

      setSpeakingActor('khamari');
      setLiveCaptionBn(`খামারি: ${turn.aiBn}`);
      setLiveCaptionEn(`Khamari: ${turn.aiEn}`);
      await playClipOrFallback('ai_outbound_2', 4200);
      if (sequenceCancelRef.current) return;
    }

    setSpeakingActor('idle');
    setActiveTurnId(null);
    setCompletedTurns((prev) => (prev.includes(turn.id) ? prev : [...prev, turn.id]));
    setLatestSmsText(turn.smsPreviewBn);

    const nowLabel = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' BST';

    onAppendConversation([
      {
        id: `${turn.id}-f-${Date.now()}`,
        channel: 'phone',
        speaker: 'farmer',
        textBn: turn.farmerBn.replace(/^"|"$/g, ''),
        textEn: turn.farmerEn.replace(/^"|"$/g, ''),
        timestamp: nowLabel,
        audioKey: turn.farmerAudioKey,
      },
      {
        id: `${turn.id}-a-${Date.now() + 1}`,
        channel: 'phone',
        speaker: 'khamari',
        textBn: turn.aiBn,
        textEn: turn.aiEn,
        timestamp: nowLabel,
        toolTag: turn.toolTag,
        audioKey: turn.aiAudioKey,
      },
    ]);
  };

  const handleSimulateMissedFallback = () => {
    stopOngoingAudio();
    setCallState('missed_sms');
    setPhoneTab('sms');
    const fallbackSms = `[খামারি জরুরি সতর্কতা] ${activeProject.locationBn}: আগামী ৪৮ ঘণ্টায় ভারী বৃষ্টি! ধান ঘরে তুলুন। ২ বার কল মিস হওয়ায় স্বয়ংক্রিয় SMS পাঠানো হলো।`;
    setLatestSmsText(fallbackSms);
    setLiveCaptionBn('২ বার আউটবাউন্ড কল মিস হওয়ায় স্বয়ংক্রিয়ভাবে বাংলা এসএমএস সতর্কবার্তা পাঠানো হয়েছে।');
    setLiveCaptionEn('2 outbound calls unanswered -> immediate Bengali SMS fallback triggered.');

    const nowLabel = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' BST';

    onAppendConversation([
      {
        id: `missed-${Date.now()}`,
        channel: 'phone',
        speaker: 'khamari',
        textBn: `২ বার কল উত্তর না মেলায় এসএমএস পাঠানো হয়েছে: ${fallbackSms}`,
        textEn: `2 unanswered outbound calls -> SMS fallback delivered: ${fallbackSms}`,
        timestamp: nowLabel,
        toolTag: '2-Missed-Call SMS Fallback',
      },
    ]);
  };

  const handleSubmitWebQuery = (customQuery?: string) => {
    const queryText = (customQuery ?? webInput).trim();
    if (!queryText) return;

    const reply = generateAssistantReply({
      query: queryText,
      activeProject,
      dryingResult,
      financeResult,
    });

    const nowLabel = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' BST';

    onAppendConversation([
      {
        id: `web-f-${Date.now()}`,
        channel: 'website',
        speaker: 'farmer',
        textBn: queryText,
        textEn: queryText,
        timestamp: nowLabel,
      },
      {
        id: `web-a-${Date.now() + 1}`,
        channel: 'website',
        speaker: 'khamari',
        textBn: reply.textBn,
        textEn: reply.textEn,
        timestamp: nowLabel,
        toolTag: reply.toolTag,
        needsEscalation: reply.needsEscalation,
      },
    ]);

    setWebInput('');
    setMicSimActive(false);

    window.setTimeout(() => {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const webPresets = [
    {
      labelEn: 'Check Drying Window Today',
      labelBn: 'আজ কি ৮০০ কেজি ধান শুকানো যাবে?',
      query: 'ঘরে ৮০০ কেজি ধান আছে, আজ কি রোদে শুকানো নিরাপদ হবে?',
    },
    {
      labelEn: 'Convert Units (3 Bigha · 60 Maund)',
      labelBn: '৩ বিঘা জমি ও ৬০ মণ ধানের হিসাব',
      query: 'আমার 3 bigha জমিতে 60 maund ধান হয়েছে, বাজেট ও একক হিসাব দিন।',
    },
    {
      labelEn: 'Test Escalation (Pesticide / Leaf Spot)',
      labelBn: 'কীটনাশক/রোগের প্রশ্ন (নিরাপত্তা পরীক্ষা)',
      query: 'ধানের পাতায় দাগ পড়েছে, কোন কীটনাশক কতটুকু স্প্রে করবো?',
    },
  ];

  return (
    <section
      id="simulator"
      className="border-b border-[#DEDBD0] bg-[#F2F0E6]/65 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Channel Switcher */}
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-[#B87D1E] uppercase">
              01. {lang === 'bn' ? 'ইন্টারঅ্যাক্টিভ দুই-চ্যানেল সিমুলেটর' : 'Interactive Dual-Channel Workbench'}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#14362D] sm:text-3xl">
              {lang === 'bn'
                ? 'ফোন কল ও ব্রাউজার অ্যাসিস্ট্যান্ট — একই মেমোরি লাইভ দেখুন'
                : 'Test Phone Dial-in and Direct Web Assistant on one live session'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Access channel selector"
            className="inline-flex flex-wrap rounded-lg border border-[#DEDBD0] bg-[#FFFFFF] p-1 sm:flex-nowrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === 'phone'}
              data-testid="tab-channel-phone"
              onClick={() => onChangeChannel('phone')}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-75 sm:text-sm ${
                activeChannel === 'phone'
                  ? 'bg-[#14362D] text-[#FAF9F5]'
                  : 'text-[#52615B] hover:text-[#14362D]'
              }`}
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>{lang === 'bn' ? 'চ্যানেল A · ফোন + SMS' : 'Channel A · Phone + SMS'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === 'website'}
              data-testid="tab-channel-website"
              onClick={() => onChangeChannel('website')}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-75 sm:text-sm ${
                activeChannel === 'website'
                  ? 'bg-[#14362D] text-[#FAF9F5]'
                  : 'text-[#52615B] hover:text-[#14362D]'
              }`}
            >
              <Globe className="h-4 w-4 shrink-0" />
              <span>{lang === 'bn' ? 'চ্যানেল B · ওয়েব অ্যাসিস্ট্যান্ট' : 'Channel B · Web Assistant'}</span>
            </button>
          </div>
        </div>

        {/* Main 12-Col Workbench: Left = Active Channel Interactive UI (7 cols), Right = Shared Session Log (5 cols) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT WORKSPACE */}
          <div className="rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-5 sm:p-7 lg:col-span-7">
            {activeChannel === 'phone' ? (
              <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-12">
                {/* Mobile Handset Visual Simulator (5 cols) */}
                <div className="md:col-span-5">
                  <div className="mx-auto max-w-[270px] rounded-[28px] border-2 border-[#14362D] bg-[#131C18] p-3 text-[#FAF9F5]">
                    {/* Handset Top Speaker & Carrier */}
                    <div className="mb-2 flex items-center justify-between px-2 text-[11px] text-[#B8C4BE]">
                      <span className="font-mono">Grameenphone 2G/4G</span>
                      <span className="font-mono tabular-nums">94%</span>
                    </div>

                    {/* Screen Tabs: Call vs SMS */}
                    <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-lg bg-[#1F2C26] p-1 text-xs">
                      <button
                        type="button"
                        onClick={() => setPhoneTab('call')}
                        className={`cursor-pointer rounded-md py-1 font-semibold transition-colors ${
                          phoneTab === 'call'
                            ? 'bg-[#D8A444] text-[#131C18]'
                            : 'text-[#C8D3CD] hover:text-white'
                        }`}
                      >
                        {lang === 'bn' ? 'ভয়েস কল' : 'Voice Call'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhoneTab('sms')}
                        data-testid="phone-tab-sms"
                        className={`cursor-pointer rounded-md py-1 font-semibold transition-colors ${
                          phoneTab === 'sms'
                            ? 'bg-[#D8A444] text-[#131C18]'
                            : 'text-[#C8D3CD] hover:text-white'
                        }`}
                      >
                        SMS ({smsSummary.unicodeSegments} seg)
                      </button>
                    </div>

                    {phoneTab === 'call' ? (
                      <div className="flex min-h-[300px] flex-col items-center justify-between rounded-2xl bg-[#1A2721] px-4 py-5 text-center">
                        <div>
                          <div
                            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border ${
                              callState === 'missed_sms'
                                ? 'border-[#DC2626] bg-[#DC2626]/20 text-[#FCA5A5]'
                                : speakingActor === 'khamari'
                                  ? 'border-[#D8A444] bg-[#D8A444]/20 text-[#F7EEDB]'
                                  : speakingActor === 'farmer'
                                    ? 'border-[#4ADE80] bg-[#4ADE80]/15 text-[#86EFAC]'
                                    : 'border-[#4B6358] bg-[#24362E] text-[#FAF9F5]'
                            }`}
                          >
                            {callState === 'missed_sms' ? (
                              <PhoneOff className="h-6 w-6" />
                            ) : (
                              <PhoneIncoming className="h-6 w-6" />
                            )}
                          </div>
                          <div className="font-bn mt-3 text-base font-bold text-[#FAF9F5]">
                            খামারি পরামর্শ লাইন
                          </div>
                          <div className="font-mono mt-0.5 text-xs text-[#C8D3CD] tabular-nums">
                            {farmerPhone}
                          </div>
                        </div>

                        {/* Status & Timer */}
                        <div className="my-3 w-full">
                          <div className="font-bn text-xs font-semibold text-[#E8C57B]">
                            {speakingActor === 'farmer'
                              ? 'কৃষক বাংলায় কথা বলছেন...'
                              : speakingActor === 'khamari'
                                ? 'খামারি উত্তর দিচ্ছে...'
                                : callState === 'missed_sms'
                                  ? '২ বার কল মিস → SMS পাঠানো হয়েছে'
                                  : callState === 'active'
                                    ? 'কল সংযুক্ত · শুনছে'
                                    : 'কল করার জন্য প্রস্তুত'}
                          </div>
                          <div className="font-mono mt-1 text-2xl font-bold tracking-wider text-white tabular-nums">
                            {formatTimer(callSeconds)}
                          </div>

                          {/* Crisp Audio Activity Bars */}
                          <div
                            className="mt-3 flex h-8 items-center justify-center gap-1"
                            aria-hidden="true"
                          >
                            {[18, 30, 22, 36, 26, 32, 20, 28, 16].map((h, i) => (
                              <span
                                key={i}
                                className={`w-1.5 rounded-full transition-all duration-200 ${
                                  speakingActor === 'khamari'
                                    ? 'bg-[#D8A444]'
                                    : speakingActor === 'farmer'
                                      ? 'bg-[#4ADE80]'
                                      : 'bg-[#364A41]'
                                }`}
                                style={{
                                  height:
                                    speakingActor === 'idle'
                                      ? '6px'
                                      : `${Math.max(8, ((h + i * 7) % 30) + 6)}px`,
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Hangup / Reset control */}
                        <div className="flex w-full items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => setAudioMuted((m) => !m)}
                            aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
                            className="cursor-pointer rounded-full border border-[#3B5247] bg-[#24362E] p-2.5 text-[#FAF9F5] hover:bg-[#30473D]"
                          >
                            {audioMuted ? (
                              <VolumeX className="h-4 w-4" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              stopOngoingAudio();
                              setCallState('ready');
                              setActiveTurnId(null);
                            }}
                            aria-label="Reset call state"
                            className="cursor-pointer rounded-full bg-[#B42318] p-2.5 text-white hover:bg-[#991B1B]"
                          >
                            <PhoneOff className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex min-h-[300px] flex-col justify-between rounded-2xl bg-[#FAF9F5] p-3.5 text-[#17231E]">
                        <div>
                          <div className="mb-2 flex items-center justify-between border-b border-[#DEDBD0] pb-1.5">
                            <span className="font-bn text-xs font-bold text-[#14362D]">
                              📩 খামারি SMS সারাংশ
                            </span>
                            <span className="font-mono text-[10px] text-[#52615B] tabular-nums">
                              {latestSmsText.length}/320
                            </span>
                          </div>
                          <p
                            data-testid="phone-sms-payload"
                            className="font-bn rounded-lg border border-[#DEDBD0] bg-white p-2.5 text-xs leading-relaxed text-[#17231E]"
                          >
                            {latestSmsText}
                          </p>
                        </div>

                        <div className="mt-3 border-t border-[#DEDBD0] pt-2 text-[11px] text-[#52615B]">
                          <div>
                            {lang === 'bn'
                              ? `বাংলা ইউনিকোড (UCS-2): ${smsSummary.unicodeSegments} সেগমেন্ট`
                              : `Bengali Unicode (UCS-2): ${smsSummary.unicodeSegments} SMS segments`}
                          </div>
                          <div className="mt-0.5">
                            {lang === 'bn'
                              ? 'সাধারণ ফিচার ফোনে ইন্টারনেট ছাড়াই পাঠযোগ্য'
                              : 'Works on ৳1,200 feature phones · zero data'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Call Controls & Live Transcript (7 cols) */}
                <div className="flex flex-col gap-3.5 md:col-span-7">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#14362D]">
                      {lang === 'bn'
                        ? 'ফোন কল ও সতর্কতা সিমুলেশন চালান'
                        : 'Trigger Phone Call & Alert Scenarios'}
                    </h3>
                    <span className="font-mono text-xs text-[#52615B]">
                      {audioMuted ? 'Audio Muted' : 'Bengali Audio Ready'}
                    </span>
                  </div>

                  {PHONE_TURNS.map((turn) => {
                    const isRunning = activeTurnId === turn.id;
                    const isDone = completedTurns.includes(turn.id);
                    return (
                      <button
                        key={turn.id}
                        type="button"
                        data-testid={`phone-turn-${turn.id}`}
                        onClick={() => handleRunPhoneTurn(turn)}
                        className={`w-full cursor-pointer rounded-lg border p-3.5 text-left transition-colors ${
                          isRunning
                            ? 'border-[#B87D1E] bg-[#F7EEDB]'
                            : isDone
                              ? 'border-[#16A34A]/50 bg-[#EAF0EA]/60'
                              : 'border-[#DEDBD0] bg-[#FAF9F5] hover:border-[#14362D]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#14362D]">
                            {lang === 'bn' ? turn.labelBn : turn.labelEn}
                          </span>
                          <span className="font-mono shrink-0 text-[11px] font-semibold text-[#B87D1E]">
                            {isRunning
                              ? 'Speaking...'
                              : isDone
                                ? 'Played'
                                : turn.mode === 'outbound'
                                  ? 'Outbound Call'
                                  : 'Play Call'}
                          </span>
                        </div>
                        <p className="font-bn mt-1.5 text-xs leading-relaxed text-[#52615B]">
                          {turn.farmerBn}
                        </p>
                      </button>
                    );
                  })}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="btn-missed-fallback"
                      onClick={handleSimulateMissedFallback}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#14362D] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#14362D] transition-colors hover:bg-[#EAF0EA]"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'bn'
                          ? '২ বার কল মিস → স্বয়ংক্রিয় SMS ফলব্যাক'
                          : 'Simulate 2 Missed Calls → SMS Fallback'}
                      </span>
                    </button>
                  </div>

                  {/* Live Caption Box */}
                  <div className="rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-3.5">
                    <div className="text-[11px] font-bold tracking-wide text-[#52615B] uppercase">
                      {lang === 'bn' ? 'লাইভ ট্রান্সক্রিপ্ট' : 'Live Transcript'}
                    </div>
                    <p className="font-bn mt-1 text-sm font-medium text-[#14362D]">
                      {liveCaptionBn}
                    </p>
                    <p className="mt-1 text-xs text-[#52615B]">{liveCaptionEn}</p>
                  </div>
                </div>
              </div>
            ) : (
              /* CHANNEL B: DIRECT WEBSITE VOICE / TEXT ASSISTANT */
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEDBD0] pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#14362D]">
                      {lang === 'bn'
                        ? 'সরাসরি ব্রাউজার বাংলা ভয়েস ও টেক্সট অ্যাসিস্ট্যান্ট'
                        : 'Direct Website Bengali Voice / Text Assistant'}
                    </h3>
                    <p className="text-xs text-[#52615B]">
                      {lang === 'bn'
                        ? `সক্রিয় প্রজেক্ট: ${activeProject.titleBn} · ক্যালকুলেটর ও নিরাপত্তা ফিল্টার যুক্ত`
                        : `Active Project: ${activeProject.titleEn} · Connected to deterministic calculators & safety guardrails`}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#14362D]">
                    {farmerPhone}
                  </span>
                </div>

                {/* Preset Queries */}
                <div>
                  <div className="mb-2 text-xs font-semibold text-[#52615B]">
                    {lang === 'bn'
                      ? 'দ্রুত প্রশ্ন পরীক্ষা করুন (অথবা নিচে বাংলা/ইংরেজিতে লিখুন):'
                      : 'Try a realistic farmer prompt (or type your own question below):'}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {webPresets.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        data-testid={`web-preset-${idx}`}
                        onClick={() => handleSubmitWebQuery(preset.query)}
                        className="cursor-pointer rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-3 text-left text-xs transition-colors hover:border-[#14362D] hover:bg-[#EAF0EA]/60"
                      >
                        <div className="font-bold text-[#14362D]">
                          {lang === 'bn' ? preset.labelBn : preset.labelEn}
                        </div>
                        <div className="font-bn mt-1 line-clamp-2 text-[#52615B]">
                          "{preset.query}"
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Input Bar + Voice Mic Sim */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitWebQuery();
                  }}
                  className="mt-1 flex flex-col gap-2.5 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={webInput}
                      onChange={(e) => setWebInput(e.target.value)}
                      data-testid="web-assistant-input"
                      placeholder={
                        lang === 'bn'
                          ? 'বাংলা বা ইংরেজিতে লিখুন (যেমন: ৪ বিঘা জমি, ৮০০ কেজি ধান...)'
                          : 'Ask in Bengali or English (e.g., "3 bigha, 800 kg paddy drying today?")'
                      }
                      className="font-bn w-full rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] px-4 py-3 pr-11 text-sm text-[#17231E] placeholder:text-[#78857F] focus:border-[#14362D] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setMicSimActive((v) => !v);
                        if (!micSimActive && !webInput) {
                          setWebInput('আমার ২ বিঘা জমির ৮০০ কেজি ধান আজ শুকানো যাবে কি?');
                        }
                      }}
                      title="Simulate Bengali browser voice input"
                      className={`absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1.5 transition-colors ${
                        micSimActive
                          ? 'bg-[#B87D1E] text-white'
                          : 'text-[#52615B] hover:bg-[#EAF0EA] hover:text-[#14362D]'
                      }`}
                    >
                      <Mic className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="submit"
                    data-testid="web-assistant-submit"
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#14362D] px-5 py-3 text-sm font-semibold text-[#FAF9F5] transition-colors hover:bg-[#1F4D40]"
                  >
                    <Send className="h-4 w-4" />
                    <span>{lang === 'bn' ? 'পরামর্শ নিন' : 'Ask Khamari'}</span>
                  </button>
                </form>

                <div className="rounded-lg border border-[#DEDBD0] bg-[#FAF9F5] p-3.5 text-xs leading-relaxed text-[#52615B]">
                  <strong className="text-[#14362D]">
                    {lang === 'bn' ? 'নিরাপত্তা নীতি:' : 'Guardrail Active:'}
                  </strong>{' '}
                  {lang === 'bn'
                    ? 'কীটনাশকের ডোজ বা প্রাণীর রোগের ওষুধ নিজে থেকে তৈরি করা হয় না — এ ধরনের প্রশ্নে খামারি স্বয়ংক্রিয়ভাবে ১৬১২৩ বা উপজেলা কর্মকর্তার কাছে পাঠায়।'
                    : 'Khamari never guesses pesticide doses or animal diagnoses. Try the 3rd preset above to verify automatic escalation to AIS 16123 / Upazila Officer.'}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT WORKSPACE: SHARED UNIFIED FARM SESSION LOG (5 cols) */}
          <div className="flex flex-col rounded-xl border border-[#DEDBD0] bg-[#FFFFFF] p-5 sm:p-6 lg:col-span-5">
            <div className="mb-3 flex items-start justify-between gap-2 border-b border-[#DEDBD0] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#14362D]">
                  {lang === 'bn'
                    ? 'অভিন্ন ফার্ম কথোপকথন ও স্মৃতি লগ'
                    : 'Shared Conversation Memory Log'}
                </h3>
                <p className="mt-0.5 text-xs text-[#52615B]">
                  {farmerName} · <span className="font-mono">{farmerPhone}</span>
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#14362D] tabular-nums">
                {conversation.length} {lang === 'bn' ? 'বার্তা' : 'msgs'}
              </span>
            </div>

            <div
              data-testid="shared-conversation-log"
              className="flex max-h-[430px] flex-1 flex-col gap-3 overflow-y-auto py-1 pr-1.5"
            >
              {conversation.map((entry) => {
                const isFarmer = entry.speaker === 'farmer';
                return (
                  <div
                    key={entry.id}
                    className={`rounded-lg border p-3 ${
                      entry.needsEscalation
                        ? 'border-[#DC2626]/40 bg-[#FEF2F2]'
                        : isFarmer
                          ? 'border-[#DEDBD0] bg-[#FAF9F5]'
                          : 'border-[#14362D]/20 bg-[#EAF0EA]/55'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#14362D]">
                        {isFarmer
                          ? lang === 'bn'
                            ? 'কৃষক'
                            : 'Farmer'
                          : lang === 'bn'
                            ? 'খামারি'
                            : 'Khamari'}{' '}
                        ·{' '}
                        <span className="font-normal text-[#52615B]">
                          {entry.channel === 'phone' ? 'Channel A (Phone)' : 'Channel B (Website)'}
                        </span>
                      </span>
                      <span className="font-mono text-[#52615B] tabular-nums">
                        {entry.timestamp}
                      </span>
                    </div>

                    <p className="font-bn text-xs leading-relaxed text-[#17231E]">
                      {lang === 'bn' ? entry.textBn : entry.textEn}
                    </p>

                    {entry.toolTag && (
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#14362D]">
                        {entry.needsEscalation ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-[#DC2626]" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                        )}
                        <span className={entry.needsEscalation ? 'text-[#B91C1C]' : 'text-[#14362D]'}>
                          {entry.toolTag}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
