import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSmsSummary,
  calculateCropFinance,
  convertArea,
  convertWeight,
  evaluatePaddyDryingWindow,
  generateAssistantReply,
  runWhatIfScenario,
  validateBdPhone,
  type CropFinanceInput,
  type FarmProject,
} from './advisory.ts';

describe('Bangladeshi Local Unit Conversions', () => {
  it('converts bigha to decimal and acre accurately (1 bigha = 33 decimal)', () => {
    const res = convertArea(2, 'bigha');
    assert.equal(res.decimal, 66);
    assert.equal(res.acre, 0.66);
    assert.equal(res.bigha, 2);
  });

  it('converts kg to Bangladesh standardized 40 kg maund and tonnes', () => {
    const res = convertWeight(800, 'kg');
    assert.equal(res.maund, 20);
    assert.equal(res.tonnes, 0.8);
  });

  it('clamps negative inputs safely to zero', () => {
    const res = convertWeight(-50, 'maund');
    assert.equal(res.kg, 0);
    assert.equal(res.maund, 0);
  });
});

describe('Deterministic Paddy Drying & Sell-vs-Store Evaluator', () => {
  it('flags high rain risk when rain probability >= 55%', () => {
    const res = evaluatePaddyDryingWindow({
      paddyKg: 800,
      rainProbPct: 60,
      rainfallMm: 14,
      humidityPct: 86,
      sellPricePerTonneBdt: 12500,
      storageMethod: 'jute_gola',
      storageAppreciationPct: 2,
      forecastAgeMinutes: 45,
    });
    assert.equal(res.riskLevel, 'high');
    assert.equal(res.isForecastStale, false);
    assert.equal(res.sellNowRevenueBdt, 10000);
    assert.equal(res.sellVsStoreVerdict, 'sell_now');
  });

  it('marks forecast stale when forecastAgeMinutes > 360 and refuses optimistic drying window', () => {
    const res = evaluatePaddyDryingWindow({
      paddyKg: 800,
      rainProbPct: 10,
      rainfallMm: 0,
      humidityPct: 55,
      sellPricePerTonneBdt: 12500,
      storageMethod: 'hermetic',
      forecastAgeMinutes: 480,
    });
    assert.equal(res.riskLevel, 'stale');
    assert.equal(res.isForecastStale, true);
    assert.equal(res.dryingWindowHours, 0);
  });

  it('favors hermetic storage when seasonal appreciation exceeds loss + cost', () => {
    const res = evaluatePaddyDryingWindow({
      paddyKg: 1000,
      rainProbPct: 15,
      rainfallMm: 0,
      humidityPct: 60,
      sellPricePerTonneBdt: 28000,
      storageMethod: 'hermetic',
      storageAppreciationPct: 10,
      forecastAgeMinutes: 30,
    });
    assert.equal(res.riskLevel, 'low');
    assert.equal(res.sellVsStoreVerdict, 'store_protected');
    assert.ok(res.store3MoNetBdt > res.sellNowRevenueBdt);
  });
});

describe('Crop Finance & Non-Mutating What-If Simulator', () => {
  const baseInput: CropFinanceInput = {
    areaBigha: 2,
    budgetBdt: 45000,
    seedCostPerBighaBdt: 2500,
    fertilizerInputPerBighaBdt: 7500,
    irrigationLaborPerBighaBdt: 10000,
    expectedYieldKgPerBigha: 850,
    marketPricePerKgBdt: 32,
  };

  it('computes cost, surplus, ROI, and break-even price accurately', () => {
    const fin = calculateCropFinance(baseInput);
    assert.equal(fin.totalCostBdt, 40000);
    assert.equal(fin.budgetSurplusBdt, 5000);
    assert.equal(fin.totalYieldKg, 1700);
    assert.equal(fin.grossRevenueBdt, 54400);
    assert.equal(fin.netProfitBdt, 14400);
    assert.equal(fin.roiPct, 36);
    assert.equal(fin.breakEvenPricePerKgBdt, 23.53);
  });

  it('computes isolated what-if scenario without mutating baseline', () => {
    const snapshotBefore = { ...baseInput };
    const cmp = runWhatIfScenario(baseInput, {
      yieldDeltaPct: -15,
      priceDeltaPct: -5,
      inputCostDeltaPct: 10,
    });
    assert.deepEqual(baseInput, snapshotBefore);
    assert.ok(cmp.netProfitDeltaBdt < 0);
    assert.ok(cmp.scenario.netProfitBdt < cmp.baseline.netProfitBdt);
  });
});

describe('SMS Summary, BD Phone Validation & Safety Escalation', () => {
  it('enforces <= 320 chars and calculates Bengali Unicode UCS-2 segment count', () => {
    const drying = evaluatePaddyDryingWindow({
      paddyKg: 800,
      rainProbPct: 60,
      rainfallMm: 14,
      humidityPct: 86,
      sellPricePerTonneBdt: 12500,
      storageMethod: 'hermetic',
      forecastAgeMinutes: 45,
    });
    const sms = buildSmsSummary({
      upazilaBn: 'বটিয়াঘাটা, খুলনা',
      paddyKg: 800,
      drying,
      forecastTimestamp: '৪ ডিসে, ১১:৩০',
    });
    assert.ok(sms.charCount <= 320);
    assert.equal(sms.withinSingleTargetWindow, true);
    assert.ok(sms.unicodeSegments >= 2);
  });

  it('validates Bangladesh mobile formats and rejects malformed entries', () => {
    assert.equal(validateBdPhone('+880 1712-345678').valid, true);
    assert.equal(validateBdPhone('01819123456').valid, true);
    assert.equal(validateBdPhone('12345').valid, false);
    assert.equal(validateBdPhone('+880 1112-345678').valid, false);
  });

  it('refuses autonomous pesticide dosing and triggers safety escalation', () => {
    const drying = evaluatePaddyDryingWindow({
      paddyKg: 800,
      rainProbPct: 20,
      rainfallMm: 0,
      humidityPct: 65,
      sellPricePerTonneBdt: 12500,
      storageMethod: 'hermetic',
      forecastAgeMinutes: 30,
    });
    const fin = calculateCropFinance({
      areaBigha: 2,
      budgetBdt: 45000,
      seedCostPerBighaBdt: 2500,
      fertilizerInputPerBighaBdt: 7500,
      irrigationLaborPerBighaBdt: 10000,
      expectedYieldKgPerBigha: 850,
      marketPricePerKgBdt: 32,
    });
    const proj: FarmProject = {
      id: 'p1',
      type: 'paddy_crop',
      titleEn: 'Batiaghata Aman Paddy Plot',
      titleBn: 'বটিয়াঘাটা আমন ধানের জমি',
      locationEn: 'Batiaghata, Khulna',
      locationBn: 'বটিয়াঘাটা, খুলনা',
      scaleLabelEn: '2 Bigha (66 Decimal)',
      scaleLabelBn: '২ বিঘা (৬৬ শতক)',
      stageEn: 'Post-harvest drying',
      stageBn: 'ধান কাটার পর শুকানো',
      budgetBdt: 45000,
      isMvpCore: true,
      latestActionEn: 'Dry 800 kg paddy before rain',
      latestActionBn: 'বৃষ্টির আগে ৮০০ কেজি ধান শুকান',
      sourceRef: 'BARC FRG-2024 · BAMIS',
      updatedAt: 'Today 11:30 BST',
    };

    const reply = generateAssistantReply({
      query: 'ধানের পাতায় দাগ পড়েছে, কোন কীটনাশক কতটুকু স্প্রে করবো?',
      activeProject: proj,
      dryingResult: drying,
      financeResult: fin,
    });

    assert.equal(reply.needsEscalation, true);
    assert.match(reply.textEn, /16123/);
  });
});
