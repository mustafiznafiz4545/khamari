/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroDualChannel } from './components/HeroDualChannel';
import { DualChannelSimulator } from './components/DualChannelSimulator';
import { AdvisoryCalculators } from './components/AdvisoryCalculators';
import { FarmMemoryPortal } from './components/FarmMemoryPortal';
import { EcosystemAndImpact } from './components/EcosystemAndImpact';
import { Footer } from './components/Footer';
import { INITIAL_CONVERSATION, INITIAL_PROJECTS } from './data/khamariData';
import {
  buildSmsSummary,
  calculateCropFinance,
  evaluatePaddyDryingWindow,
  type ChannelSource,
  type ConversationEntry,
  type CropFinanceInput,
  type DryingWindowInput,
  type FarmProject,
  type Language,
} from './utils/advisory';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeChannel, setActiveChannel] = useState<ChannelSource>('phone');

  // Shared Farmer Identity & Multi-Project Farm Memory
  const [farmerPhone, setFarmerPhone] = useState<string>('+880 1712-345678');
  const [farmerName, setFarmerName] = useState<string>('মোঃ রহিম উদ্দিন');
  const [projects, setProjects] = useState<FarmProject[]>(INITIAL_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(INITIAL_PROJECTS[0].id);
  const [conversation, setConversation] = useState<ConversationEntry[]>(INITIAL_CONVERSATION);
  const [planSavedFeedback, setPlanSavedFeedback] = useState<boolean>(false);

  // Deterministic Calculator State
  const [dryingInput, setDryingInput] = useState<DryingWindowInput>({
    paddyKg: 800,
    rainProbPct: 60,
    rainfallMm: 14,
    humidityPct: 84,
    sellPricePerTonneBdt: 12500,
    storageMethod: 'hermetic',
    storageAppreciationPct: 2,
    forecastAgeMinutes: 45,
  });

  const [financeInput, setFinanceInput] = useState<CropFinanceInput>({
    areaBigha: 2,
    budgetBdt: 45000,
    seedCostPerBighaBdt: 2500,
    fertilizerInputPerBighaBdt: 7500,
    irrigationLaborPerBighaBdt: 10000,
    expectedYieldKgPerBigha: 850,
    marketPricePerKgBdt: 32,
  });

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const dryingResult = useMemo(() => evaluatePaddyDryingWindow(dryingInput), [dryingInput]);
  const financeResult = useMemo(() => calculateCropFinance(financeInput), [financeInput]);

  const smsSummary = useMemo(
    () =>
      buildSmsSummary({
        upazilaBn: activeProject.locationBn,
        paddyKg: dryingInput.paddyKg,
        drying: dryingResult,
        forecastTimestamp: 'আজ ১১:৩০',
      }),
    [activeProject.locationBn, dryingInput.paddyKg, dryingResult]
  );

  const scrollToSimulator = (channel?: ChannelSource) => {
    if (channel) setActiveChannel(channel);
    const el = document.getElementById('simulator');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAppendConversation = (entries: ConversationEntry[]) => {
    setConversation((prev) => [...prev, ...entries]);
  };

  const handleSavePlanToMemory = () => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              latestActionEn: dryingResult.headlineEn,
              latestActionBn: dryingResult.headlineBn,
              updatedAt: 'Saved just now',
            }
          : p
      )
    );
    setPlanSavedFeedback(true);
    window.setTimeout(() => setPlanSavedFeedback(false), 2400);
  };

  const handleBindSubscription = (params: {
    phone: string;
    name: string;
    tierLabel: string;
    paymentMethod: string;
  }) => {
    setFarmerPhone(params.phone);
    setFarmerName(params.name);
    setConversation((prev) => [
      ...prev,
      {
        id: `bind-${Date.now()}`,
        channel: 'website',
        speaker: 'khamari',
        textBn: `${params.name} (${params.phone}) — ${params.tierLabel} (${params.paymentMethod}) প্রোফাইলে যুক্ত হয়েছে।`,
        textEn: `Profile updated: ${params.name} (${params.phone}) linked to ${params.tierLabel} via ${params.paymentMethod}.`,
        timestamp: 'Just now',
        toolTag: 'Profile Binding',
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#17231E]">
      <Navbar lang={lang} onJumpToSimulator={() => scrollToSimulator()} />
      <main>
        <HeroDualChannel
          lang={lang}
          onChangeLang={setLang}
          onStartDemo={(ch) => scrollToSimulator(ch)}
        />
        <DualChannelSimulator
          lang={lang}
          activeChannel={activeChannel}
          onChangeChannel={setActiveChannel}
          activeProject={activeProject}
          farmerPhone={farmerPhone}
          farmerName={farmerName}
          conversation={conversation}
          onAppendConversation={handleAppendConversation}
          dryingResult={dryingResult}
          financeResult={financeResult}
          smsSummary={smsSummary}
        />
        <AdvisoryCalculators
          lang={lang}
          dryingInput={dryingInput}
          onChangeDryingInput={setDryingInput}
          dryingResult={dryingResult}
          financeInput={financeInput}
          onChangeFinanceInput={setFinanceInput}
          financeResult={financeResult}
          onSavePlanToMemory={handleSavePlanToMemory}
          planSavedFeedback={planSavedFeedback}
        />
        <FarmMemoryPortal
          lang={lang}
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={setActiveProjectId}
          farmerPhone={farmerPhone}
          farmerName={farmerName}
          onBindSubscription={handleBindSubscription}
          smsSummary={smsSummary}
        />
        <EcosystemAndImpact lang={lang} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}
