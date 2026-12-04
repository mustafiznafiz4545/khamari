export type Language = 'en' | 'bn';
export type AreaUnit = 'bigha' | 'decimal' | 'acre';
export type WeightUnit = 'kg' | 'maund';
export type StorageMethod = 'hermetic' | 'metal_bin' | 'jute_gola';
export type ChannelSource = 'phone' | 'website';

export interface AreaConversionResult {
  originalValue: number;
  originalUnit: AreaUnit;
  bigha: number;
  decimal: number;
  acre: number;
}

export interface WeightConversionResult {
  originalValue: number;
  originalUnit: WeightUnit;
  kg: number;
  maund: number;
  tonnes: number;
}

export interface DryingWindowInput {
  paddyKg: number;
  rainProbPct: number;
  rainfallMm: number;
  humidityPct: number;
  sellPricePerTonneBdt: number;
  storageMethod: StorageMethod;
  storageAppreciationPct?: number;
  forecastAgeMinutes: number;
}

export interface DryingWindowResult {
  paddyKg: number;
  maundEquivalent: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'stale';
  isForecastStale: boolean;
  dryingWindowHours: number;
  storageLossPct: number;
  storageCostBdt: number;
  sellNowRevenueBdt: number;
  store3MoNetBdt: number;
  sellVsStoreVerdict: 'sell_now' | 'store_protected' | 'close_margin';
  headlineEn: string;
  headlineBn: string;
  reasonEn: string;
  reasonBn: string;
  uncertaintyEn: string;
  uncertaintyBn: string;
}

export interface CropFinanceInput {
  areaBigha: number;
  budgetBdt: number;
  seedCostPerBighaBdt: number;
  fertilizerInputPerBighaBdt: number;
  irrigationLaborPerBighaBdt: number;
  expectedYieldKgPerBigha: number;
  marketPricePerKgBdt: number;
}

export interface CropFinanceResult {
  areaBigha: number;
  areaDecimal: number;
  totalCostBdt: number;
  budgetBdt: number;
  budgetSurplusBdt: number;
  totalYieldKg: number;
  totalYieldMaund: number;
  grossRevenueBdt: number;
  netProfitBdt: number;
  roiPct: number;
  breakEvenPricePerKgBdt: number;
}

export interface WhatIfDelta {
  yieldDeltaPct: number;
  priceDeltaPct: number;
  inputCostDeltaPct: number;
}

export interface WhatIfComparison {
  baseline: CropFinanceResult;
  scenario: CropFinanceResult;
  netProfitDeltaBdt: number;
  roiDeltaPctPoints: number;
}

export interface SmsSummaryResult {
  text: string;
  charCount: number;
  maxCharsAllowed: number;
  withinSingleTargetWindow: boolean;
  unicodeSegments: number;
}

export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  errorEn?: string;
  errorBn?: string;
}

export interface FarmProject {
  id: string;
  type: 'paddy_crop' | 'livestock' | 'aquaculture';
  titleEn: string;
  titleBn: string;
  locationEn: string;
  locationBn: string;
  scaleLabelEn: string;
  scaleLabelBn: string;
  stageEn: string;
  stageBn: string;
  budgetBdt: number;
  isMvpCore: boolean;
  latestActionEn: string;
  latestActionBn: string;
  sourceRef: string;
  updatedAt: string;
}

export interface ConversationEntry {
  id: string;
  channel: ChannelSource;
  speaker: 'farmer' | 'khamari';
  textBn: string;
  textEn: string;
  timestamp: string;
  toolTag?: string;
  needsEscalation?: boolean;
  audioKey?: string;
}

const DECIMAL_PER_ACRE = 100;
const DECIMAL_PER_BIGHA = 33; // Standard Bangladesh 33-decimal bigha
const KG_PER_MAUND = 40; // Standardized Bangladesh metric maund

function roundTo(val: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function convertArea(value: number, fromUnit: AreaUnit): AreaConversionResult {
  const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
  let decimal = 0;

  if (fromUnit === 'decimal') {
    decimal = safeVal;
  } else if (fromUnit === 'bigha') {
    decimal = safeVal * DECIMAL_PER_BIGHA;
  } else {
    decimal = safeVal * DECIMAL_PER_ACRE;
  }

  return {
    originalValue: safeVal,
    originalUnit: fromUnit,
    bigha: roundTo(decimal / DECIMAL_PER_BIGHA, 2),
    decimal: roundTo(decimal, 1),
    acre: roundTo(decimal / DECIMAL_PER_ACRE, 3),
  };
}

export function convertWeight(value: number, fromUnit: WeightUnit): WeightConversionResult {
  const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
  const kg = fromUnit === 'maund' ? safeVal * KG_PER_MAUND : safeVal;

  return {
    originalValue: safeVal,
    originalUnit: fromUnit,
    kg: roundTo(kg, 1),
    maund: roundTo(kg / KG_PER_MAUND, 2),
    tonnes: roundTo(kg / 1000, 3),
  };
}

const STORAGE_LOSS_RATE: Record<StorageMethod, number> = {
  hermetic: 0.01, // Hermetic bag: minimal insect/moisture loss (~1% illustrative)
  metal_bin: 0.03, // Sealed metal drum/bin (~3% illustrative)
  jute_gola: 0.08, // Traditional jute sack / gola (~8% illustrative loss)
};

const STORAGE_HANDLING_BDT_PER_TONNE = 420; // Drying tarp, bags/labor over 3 months

export function evaluatePaddyDryingWindow(input: DryingWindowInput): DryingWindowResult {
  const paddyKg = Math.max(0, Number.isFinite(input.paddyKg) ? input.paddyKg : 0);
  const rainProbPct = Math.min(100, Math.max(0, input.rainProbPct));
  const rainfallMm = Math.max(0, input.rainfallMm);
  const humidityPct = Math.min(100, Math.max(0, input.humidityPct));
  const sellPricePerTonneBdt = Math.max(0, input.sellPricePerTonneBdt);
  const appreciationPct = input.storageAppreciationPct ?? 2;
  const isForecastStale = input.forecastAgeMinutes > 360;

  const tonnes = paddyKg / 1000;
  const maundEquivalent = roundTo(paddyKg / KG_PER_MAUND, 2);
  const sellNowRevenueBdt = Math.round(tonnes * sellPricePerTonneBdt);

  const lossRate = STORAGE_LOSS_RATE[input.storageMethod];
  const preservedTonnes = tonnes * (1 - lossRate);
  const futurePricePerTonne = sellPricePerTonneBdt * (1 + appreciationPct / 100);
  const storageCostBdt = Math.round(tonnes * STORAGE_HANDLING_BDT_PER_TONNE);
  const store3MoNetBdt = Math.round(preservedTonnes * futurePricePerTonne - storageCostBdt);

  let sellVsStoreVerdict: DryingWindowResult['sellVsStoreVerdict'] = 'close_margin';
  if (sellNowRevenueBdt - store3MoNetBdt > 250) {
    sellVsStoreVerdict = 'sell_now';
  } else if (store3MoNetBdt - sellNowRevenueBdt > 250) {
    sellVsStoreVerdict = 'store_protected';
  }

  let riskLevel: DryingWindowResult['riskLevel'] = 'low';
  let dryingWindowHours = 7;

  if (isForecastStale) {
    riskLevel = 'stale';
    dryingWindowHours = 0;
  } else if (rainProbPct >= 55 || rainfallMm >= 8 || humidityPct >= 85) {
    riskLevel = 'high';
    dryingWindowHours = Math.max(0, Math.round(3 - rainfallMm * 0.1));
  } else if (rainProbPct >= 30 || rainfallMm >= 2 || humidityPct >= 75) {
    riskLevel = 'moderate';
    dryingWindowHours = 4;
  } else {
    riskLevel = 'low';
    dryingWindowHours = 7;
  }

  let headlineEn = '';
  let headlineBn = '';
  let reasonEn = '';
  let reasonBn = '';
  let uncertaintyEn = '';
  let uncertaintyBn = '';

  if (riskLevel === 'stale') {
    headlineEn = 'What to do now: Verify today’s local weather before spreading paddy outdoors.';
    headlineBn = 'এখন যা করবেন: ধান রোদে দেওয়ার আগে আজকের নতুন আবহাওয়ার পূর্বাভাস যাচাই করুন।';
    reasonEn = `The last weather update is ${Math.round(input.forecastAgeMinutes / 60)} hours old (over the 6-hour freshness threshold).`;
    reasonBn = `শেষ আবহাওয়া তথ্য ${Math.round(input.forecastAgeMinutes / 60)} ঘণ্টা পুরোনো (৬ ঘণ্টার সীমা অতিক্রম করেছে)।`;
    uncertaintyEn = 'Do not rely on an outdated rain percentage. Check BAMIS or call 16123 / local sky conditions first.';
    uncertaintyBn = 'পুরোনো বৃষ্টির শতাংশের ওপর নির্ভর করবেন না। আগে BAMIS বা ১৬১২৩ নম্বরে বা স্থানীয় আকাশের অবস্থা দেখুন।';
  } else if (riskLevel === 'high') {
    headlineEn = `What to do now: Keep ${paddyKg} kg (${maundEquivalent} maund) covered or dry only in short supervised batches with tarpaulin ready.`;
    headlineBn = `এখন যা করবেন: ${paddyKg} কেজি (${maundEquivalent} মণ) ধান ঢেকে রাখুন অথবা ত্রিপল হাতের কাছে রেখে অল্প সময়ে রোদে দিন।`;
    reasonEn = `Forecast shows ${rainProbPct}% rain probability (${rainfallMm} mm) and ${humidityPct}% humidity — high wetting & mold risk on open courtyard.`;
    reasonBn = `পূর্বাভাসে বৃষ্টির সম্ভাবনা ${rainProbPct}% (${rainfallMm} মিমি) এবং আর্দ্রতা ${humidityPct}% — খোলা উঠানে ধান ভেজা ও ছত্রাকের ঝুঁকি বেশি।`;
    uncertaintyEn = 'Local convective showers can arrive 1–2 hours earlier than forecast; re-check forecast before noon.';
    uncertaintyBn = 'হঠাৎ স্থানীয় বৃষ্টি নির্ধারিত সময়ের ১–২ ঘণ্টা আগেই নামতে পারে; দুপুরের আগে আবার পূর্বাভাস দেখুন।';
  } else if (riskLevel === 'moderate') {
    headlineEn = `What to do now: Use a ${dryingWindowHours}-hour morning window for thin-layer drying, and keep polythene covers beside the yard.`;
    headlineBn = `এখন যা করবেন: সকালের দিকে প্রায় ${dryingWindowHours} ঘণ্টার জন্য পাতলা স্তরে ধান শুকান এবং উঠানের পাশে পলিথিন বা ত্রিপল প্রস্তুত রাখুন।`;
    reasonEn = `Moderate moisture signal (${rainProbPct}% rain chance, ${humidityPct}% humidity) requires fast collection if cloud cover thickens.`;
    reasonBn = `মাঝারি আর্দ্রতা ও বৃষ্টির সংকেত (${rainProbPct}% সম্ভাবনা, ${humidityPct}% আর্দ্রতা) থাকায় মেঘ জমলেই দ্রুত ধান তুলতে হবে।`;
    uncertaintyEn = 'Afternoon humidity rise can slow moisture drop; avoid leaving paddy outside overnight.';
    uncertaintyBn = 'বিকেলে আর্দ্রতা বাড়লে ধান শুকানো ধীর হয়; রাতে কোনোভাবেই ধান বাইরে রাখবেন না।';
  } else {
    headlineEn = `What to do now: Safe ~${dryingWindowHours}-hour sun-drying window for ${paddyKg} kg (${maundEquivalent} maund) paddy today.`;
    headlineBn = `এখন যা করবেন: আজ ${paddyKg} কেজি (${maundEquivalent} মণ) ধান রোদে শুকানোর জন্য প্রায় ${dryingWindowHours} ঘণ্টার ভালো সুযোগ রয়েছে।`;
    reasonEn = `Low rain risk (${rainProbPct}%, ${rainfallMm} mm) and ${humidityPct}% humidity support steady drying before sealing.`;
    reasonBn = `বৃষ্টির ঝুঁকি কম (${rainProbPct}%, ${rainfallMm} মিমি) এবং আর্দ্রতা ${humidityPct}% হওয়ায় সংরক্ষণের আগে ভালোভাবে শুকানো যাবে।`;
    uncertaintyEn = 'Sample forecast guidance only; cool paddy completely to ambient temperature before bagging.';
    uncertaintyBn = 'এটি নমুনা পূর্বাভাস-ভিত্তিক পরামর্শ; বস্তাবন্দি করার আগে ধান পুরোপুরি ঠান্ডা হতে দিন।';
  }

  return {
    paddyKg,
    maundEquivalent,
    riskLevel,
    isForecastStale,
    dryingWindowHours,
    storageLossPct: roundTo(lossRate * 100, 1),
    storageCostBdt,
    sellNowRevenueBdt,
    store3MoNetBdt,
    sellVsStoreVerdict,
    headlineEn,
    headlineBn,
    reasonEn,
    reasonBn,
    uncertaintyEn,
    uncertaintyBn,
  };
}

export function calculateCropFinance(input: CropFinanceInput): CropFinanceResult {
  const areaBigha = Math.max(0.1, Number.isFinite(input.areaBigha) ? input.areaBigha : 0.1);
  const areaDecimal = roundTo(areaBigha * DECIMAL_PER_BIGHA, 1);

  const costPerBigha =
    Math.max(0, input.seedCostPerBighaBdt) +
    Math.max(0, input.fertilizerInputPerBighaBdt) +
    Math.max(0, input.irrigationLaborPerBighaBdt);

  const totalCostBdt = Math.round(areaBigha * costPerBigha);
  const budgetBdt = Math.max(0, input.budgetBdt);
  const budgetSurplusBdt = Math.round(budgetBdt - totalCostBdt);

  const totalYieldKg = Math.round(areaBigha * Math.max(0, input.expectedYieldKgPerBigha));
  const totalYieldMaund = roundTo(totalYieldKg / KG_PER_MAUND, 2);
  const grossRevenueBdt = Math.round(totalYieldKg * Math.max(0, input.marketPricePerKgBdt));
  const netProfitBdt = Math.round(grossRevenueBdt - totalCostBdt);
  const roiPct = totalCostBdt > 0 ? roundTo((netProfitBdt / totalCostBdt) * 100, 1) : 0;
  const breakEvenPricePerKgBdt = totalYieldKg > 0 ? roundTo(totalCostBdt / totalYieldKg, 2) : 0;

  return {
    areaBigha: roundTo(areaBigha, 2),
    areaDecimal,
    totalCostBdt,
    budgetBdt,
    budgetSurplusBdt,
    totalYieldKg,
    totalYieldMaund,
    grossRevenueBdt,
    netProfitBdt,
    roiPct,
    breakEvenPricePerKgBdt,
  };
}

export function runWhatIfScenario(
  baselineInput: CropFinanceInput,
  delta: WhatIfDelta
): WhatIfComparison {
  const baseline = calculateCropFinance(baselineInput);

  const costFactor = Math.max(0, 1 + delta.inputCostDeltaPct / 100);
  const yieldFactor = Math.max(0, 1 + delta.yieldDeltaPct / 100);
  const priceFactor = Math.max(0, 1 + delta.priceDeltaPct / 100);

  const scenarioInput: CropFinanceInput = {
    areaBigha: baselineInput.areaBigha,
    budgetBdt: baselineInput.budgetBdt,
    seedCostPerBighaBdt: baselineInput.seedCostPerBighaBdt * costFactor,
    fertilizerInputPerBighaBdt: baselineInput.fertilizerInputPerBighaBdt * costFactor,
    irrigationLaborPerBighaBdt: baselineInput.irrigationLaborPerBighaBdt * costFactor,
    expectedYieldKgPerBigha: baselineInput.expectedYieldKgPerBigha * yieldFactor,
    marketPricePerKgBdt: baselineInput.marketPricePerKgBdt * priceFactor,
  };

  const scenario = calculateCropFinance(scenarioInput);

  return {
    baseline,
    scenario,
    netProfitDeltaBdt: Math.round(scenario.netProfitBdt - baseline.netProfitBdt),
    roiDeltaPctPoints: roundTo(scenario.roiPct - baseline.roiPct, 1),
  };
}

export function buildSmsSummary(params: {
  upazilaBn: string;
  paddyKg: number;
  drying: DryingWindowResult;
  forecastTimestamp: string;
}): SmsSummaryResult {
  const actionLine =
    params.drying.riskLevel === 'high'
      ? `বৃষ্টি ঝুঁকি ${params.drying.riskLevel === 'high' ? 'বেশি' : 'মাঝারি'}—ধান ঢেকে রাখুন`
      : params.drying.riskLevel === 'moderate'
        ? `সকালে ${params.drying.dryingWindowHours} ঘণ্টা রোদ, ত্রিপল রাখুন`
        : `আজ ${params.drying.dryingWindowHours} ঘণ্টা শুকানো নিরাপদ`;

  const sellLine =
    params.drying.sellVsStoreVerdict === 'sell_now'
      ? `আজ বিক্রি: ${params.drying.sellNowRevenueBdt}৳`
      : `হারমেটিক বস্তা: ${params.drying.store3MoNetBdt}৳`;

  let text = `[খামারি] ${params.upazilaBn}: ${params.paddyKg} কেজি ধান—${actionLine}। ${sellLine}। উৎস: ${params.forecastTimestamp}`;

  if (text.length > 320) {
    text = text.slice(0, 317) + '...';
  }

  // Bengali Unicode uses UCS-2 encoding: 70 chars for 1 segment, 67 chars per segment when concatenated
  const charCount = text.length;
  const unicodeSegments = charCount <= 70 ? 1 : Math.ceil(charCount / 67);

  return {
    text,
    charCount,
    maxCharsAllowed: 320,
    withinSingleTargetWindow: charCount <= 320,
    unicodeSegments,
  };
}

export function validateBdPhone(rawPhone: string): PhoneValidationResult {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');

  // Matches +8801[3-9]XXXXXXXX or 8801[3-9]XXXXXXXX or 01[3-9]XXXXXXXX
  const bdRegex = /^(?:\+?88)?(01[3-9]\d{8})$/;
  const match = cleaned.match(bdRegex);

  if (!match) {
    return {
      valid: false,
      normalized: rawPhone.trim(),
      errorEn: 'Enter a valid Bangladesh mobile number (e.g. +880 1712-345678 or 01712345678).',
      errorBn: 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: +880 1712-345678 অথবা 01712345678)।',
    };
  }

  const localTen = match[1]; // 01XXXXXXXXX
  const normalized = `+880 ${localTen.slice(1, 5)}-${localTen.slice(5)}`;

  return {
    valid: true,
    normalized,
  };
}

export function generateAssistantReply(params: {
  query: string;
  activeProject: FarmProject;
  dryingResult: DryingWindowResult;
  financeResult: CropFinanceResult;
}): {
  textBn: string;
  textEn: string;
  toolTag: string;
  needsEscalation: boolean;
} {
  const q = params.query.toLowerCase();

  // Safety & Escalation Guardrail: Never invent pesticide doses or diagnose disease autonomously
  const isRiskyMedicalOrChemical =
    /pesticide|chemical|spray|dose|poison|disease|sick|die|died|fever|flood|cyclone|কীটনাশক|বিষ|স্প্রে|ডোজ|মাত্রা|রোগ|মরে|পোকা|জ্বর|অসুস্থ|বন্যা|ঘূর্ণিঝড়/.test(
      q
    );

  if (isRiskyMedicalOrChemical) {
    return {
      needsEscalation: true,
      toolTag: 'Safety Escalation · 16123 / Upazila Officer',
      textBn:
        'এখন যা করবেন: রোগ নির্ণয় বা কীটনাশকের ডোজ নিজে থেকে অনুমান করা নিরাপদ নয়। অনুগ্রহ করে আক্রান্ত ফসল/প্রাণীর লক্ষণসহ উপজেলা কৃষি কর্মকর্তা, প্রাণিসম্পদ দপ্তর বা ১৬১২৩ (সকাল ৮টা–রাত ৮টা, শুক্র/শনি বাদে) নম্বরে সরাসরি পরামর্শ নিন। আপনার প্রজেক্টের তথ্য সংরক্ষিত আছে।',
      textEn:
        'What to do now: Khamari does not guess pesticide dosages or diagnose acute disease autonomously. Please escalate immediately to your Upazila Agriculture / Livestock Officer or call AIS 16123 (8:00 AM–8:00 PM, excl. Fri/Sat). Your saved farm profile is ready to share.',
    };
  }

  // Unit conversion parsing if user writes numbers + bigha / maund / kg / decimal
  const kgMatch = q.match(/(\d+(?:\.\d+)?)\s*(kg|কেজি)/i);
  const maundMatch = q.match(/(\d+(?:\.\d+)?)\s*(maund|mon|মণ)/i);
  const bighaMatch = q.match(/(\d+(?:\.\d+)?)\s*(bigha|বিঘা)/i);

  if (kgMatch || maundMatch || bighaMatch) {
    const notesBn: string[] = [];
    const notesEn: string[] = [];

    if (kgMatch) {
      const conv = convertWeight(parseFloat(kgMatch[1]), 'kg');
      notesBn.push(`${conv.kg} কেজি = ${conv.maund} মণ (${conv.tonnes} টন)`);
      notesEn.push(`${conv.kg} kg = ${conv.maund} maund (${conv.tonnes} tonnes)`);
    }
    if (maundMatch) {
      const conv = convertWeight(parseFloat(maundMatch[1]), 'maund');
      notesBn.push(`${conv.originalValue} মণ = ${conv.kg} কেজি (${conv.tonnes} টন)`);
      notesEn.push(`${conv.originalValue} maund = ${conv.kg} kg (${conv.tonnes} tonnes)`);
    }
    if (bighaMatch) {
      const conv = convertArea(parseFloat(bighaMatch[1]), 'bigha');
      notesBn.push(`${conv.bigha} বিঘা = ${conv.decimal} শতক (${conv.acre} একর)`);
      notesEn.push(`${conv.bigha} bigha = ${conv.decimal} decimal (${conv.acre} acre)`);
    }

    const dry = params.dryingResult;
    return {
      needsEscalation: false,
      toolTag: 'Unit Converter + Drying Engine',
      textBn: `একক রূপান্তর নিশ্চিত করা হলো: ${notesBn.join('; ')}। আপনার সক্রিয় '${params.activeProject.titleBn}' প্রজেক্ট অনুযায়ী: ${dry.headlineBn} ${dry.uncertaintyBn}`,
      textEn: `Unit conversion confirmed: ${notesEn.join('; ')}. For your active '${params.activeProject.titleEn}' project: ${dry.headlineEn} ${dry.uncertaintyEn}`,
    };
  }

  // Budget / Finance / ROI query
  if (/budget|cost|profit|roi|টাকা|বাজেট|খরচ|লাভ|বিক্রি|sell|store|রাখবো/.test(q)) {
    const fin = params.financeResult;
    const dry = params.dryingResult;
    return {
      needsEscalation: false,
      toolTag: 'Deterministic Finance + Sell-vs-Store',
      textBn: `এখন যা করবেন: আপনার ${fin.areaBigha} বিঘা (${fin.areaDecimal} শতক) জমিতে মোট খরচ ${fin.totalCostBdt.toLocaleString('en-US')} টাকা, ব্রেক-ইভেন দর কেজিপ্রতি ${fin.breakEvenPricePerKgBdt} টাকা। ধান বিক্রির ক্ষেত্রে আজ দাম ${dry.sellNowRevenueBdt.toLocaleString('en-US')} টাকা বনাম সংরক্ষণ নিট ${dry.store3MoNetBdt.toLocaleString('en-US')} টাকা।`,
      textEn: `What to do now: Across ${fin.areaBigha} bigha (${fin.areaDecimal} decimal), estimated total cost is ৳${fin.totalCostBdt.toLocaleString('en-US')} with break-even at ৳${fin.breakEvenPricePerKgBdt}/kg. For your paddy batch: Sell Today returns ৳${dry.sellNowRevenueBdt.toLocaleString('en-US')} vs Protected 3-month store net ৳${dry.store3MoNetBdt.toLocaleString('en-US')}.`,
    };
  }

  // Default: Drying & Weather window grounded in active project
  const dry = params.dryingResult;
  return {
    needsEscalation: false,
    toolTag: 'Drying Window + Farm Memory',
    textBn: `${dry.headlineBn} কারণ: ${dry.reasonBn} সতর্কতা: ${dry.uncertaintyBn}`,
    textEn: `${dry.headlineEn} Reason: ${dry.reasonEn} Note: ${dry.uncertaintyEn}`,
  };
}
