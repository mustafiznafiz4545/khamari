import type { ConversationEntry, FarmProject } from '../utils/advisory';

export const INITIAL_PROJECTS: FarmProject[] = [
  {
    id: 'paddy-batiaghata',
    type: 'paddy_crop',
    titleEn: 'Batiaghata Aman Paddy & Drying Plot',
    titleBn: 'বটিয়াঘাটা আমন ধান ও শুকানো প্রজেক্ট',
    locationEn: 'Batiaghata, Khulna (Coastal S3)',
    locationBn: 'বটিয়াঘাটা, খুলনা (উপকূলীয় S3)',
    scaleLabelEn: '2 Bigha (66 Decimal) · 800 kg harvested paddy',
    scaleLabelBn: '২ বিঘা (৬৬ শতক) · ৮০০ কেজি সংগৃহীত ধান',
    stageEn: 'Post-harvest drying & sell-vs-store decision',
    stageBn: 'ধান কাটার পর শুকানো ও বিক্রি বনাম সংরক্ষণ',
    budgetBdt: 45000,
    isMvpCore: true,
    latestActionEn: 'What to do now: Dry 800 kg before Thursday rain risk; keep tarpaulin ready.',
    latestActionBn: 'এখন যা করবেন: বৃহস্পতিবার বৃষ্টির আগে ৮০০ কেজি ধান শুকান; ত্রিপল পাশে রাখুন।',
    sourceRef: 'BARC FRG-2024 · BAMIS Agromet',
    updatedAt: 'Today · 11:30 BST',
  },
  {
    id: 'dairy-batiaghata',
    type: 'livestock',
    titleEn: 'Household Dairy & Heat-Stress Unit',
    titleBn: 'গৃহস্থালি গবাদিপশু ও হিট-স্ট্রেস ইউনিট',
    locationEn: 'Batiaghata, Khulna',
    locationBn: 'বটিয়াঘাটা, খুলনা',
    scaleLabelEn: '2 Crossbred Dairy Cows',
    scaleLabelBn: '২টি সংকর জাতের গাভী',
    stageEn: 'Roadmap Module · THI Heat-Stress Watch',
    stageBn: 'রোডম্যাপ মডিউল · তাপ-চাপ (THI) পর্যবেক্ষণ',
    budgetBdt: 18000,
    isMvpCore: false,
    latestActionEn: 'Shade cows 11 AM–3 PM and offer oral salt-molasses hydration on peak heat days.',
    latestActionBn: 'বেলা ১১টা–৩টা ছায়ায় রাখুন এবং তীব্র গরমে লবণ-গুড় মেশানো পানি দিন।',
    sourceRef: 'DLS Guideline · Escalate sickness to Vet',
    updatedAt: 'Yesterday · 16:15 BST',
  },
  {
    id: 'pond-batiaghata',
    type: 'aquaculture',
    titleEn: 'Homestead Carp & Saline-Tolerant Pond',
    titleBn: 'বসতবাড়ির মাছের পুকুর প্রজেক্ট',
    locationEn: 'Batiaghata, Khulna',
    locationBn: 'বটিয়াঘাটা, খুলনা',
    scaleLabelEn: '18 Decimal Homestead Pond',
    scaleLabelBn: '১৮ শতক বসতবাড়ির পুকুর',
    stageEn: 'Roadmap Module · Low-Oxygen Rain Alert',
    stageBn: 'রোডম্যাপ মডিউল · বৃষ্টির আগে অক্সিজেন সতর্কতা',
    budgetBdt: 14000,
    isMvpCore: false,
    latestActionEn: 'Reduce feed by 30% ahead of heavy rain; agitate surface water at dawn.',
    latestActionBn: 'ভারী বৃষ্টির আগে ২ দিন খাবার ৩০% কমান এবং ভোরে পানি নাড়ুন।',
    sourceRef: 'DoF Pond Advisory · Sample Plan',
    updatedAt: '2 days ago · 08:40 BST',
  },
];

export const INITIAL_CONVERSATION: ConversationEntry[] = [
  {
    id: 'init-1',
    channel: 'phone',
    speaker: 'farmer',
    textBn:
      'আসসালামু আলাইকুম। আমি খুলনার বটিয়াঘাটা থেকে রহিম বলছি — ২ বিঘা জমি, ৪৫ হাজার টাকা বাজেট, ঘরে ৮০০ কেজি ধান আছে।',
    textEn:
      'Assalamu Alaikum. Rahim calling from Batiaghata, Khulna — 2 bigha plot, ৳45,000 budget, and 800 kg harvested paddy at home.',
    timestamp: '11:24 BST',
    audioKey: 'farmer_1',
  },
  {
    id: 'init-2',
    channel: 'phone',
    speaker: 'khamari',
    textBn:
      'ওয়ালাইকুম আসসালাম রহিম ভাই। আপনার বটিয়াঘাটার প্রজেক্ট লোড হয়েছে। আজকের পূর্বাভাসে বৃষ্টি ঝুঁকি বেশি থাকলে পাতলা করে রোদে দিন এবং ত্রিপল প্রস্তুত রাখুন। ৮০০ কেজি ধানের (২০ মণ) হিসাব ও এসএমএস সারাংশ পাঠানো হচ্ছে।',
    textEn:
      'Loaded your Batiaghata profile, Rahim. With elevated rain probability ahead, dry in short supervised batches with tarpaulin ready. Your 800 kg (20 maund) sell-vs-store summary is ready for SMS.',
    timestamp: '11:24 BST',
    toolTag: 'Farm Memory · Drying Window',
    audioKey: 'ai_1',
  },
];

export interface PhoneScenarioTurn {
  id: string;
  mode: 'inbound' | 'outbound';
  farmerAudioKey?: string;
  aiAudioKey?: string;
  labelEn: string;
  labelBn: string;
  farmerBn: string;
  farmerEn: string;
  aiBn: string;
  aiEn: string;
  toolTag: string;
  smsPreviewBn: string;
}

export const PHONE_TURNS: PhoneScenarioTurn[] = [
  {
    id: 'in-1',
    mode: 'inbound',
    farmerAudioKey: 'farmer_1',
    aiAudioKey: 'ai_1',
    labelEn: 'Call Turn 1 · Salinity Plot, Budget & Multi-Project Intake',
    labelBn: 'কল ধাপ ১ · লবণাক্ত জমি, বাজেট ও প্রজেক্ট সেটআপ',
    farmerBn:
      '"বটিয়াঘাটা থেকে রহিম বলছি — ২ বিঘা জমি, ৪৫ হাজার টাকা বাজেট, ২টা গরু ও পুকুর আছে..."',
    farmerEn:
      '"Rahim from Batiaghata — 2 bigha (66 decimal) plot, ৳45,000 budget, 2 cows and a pond..."',
    aiBn:
      'আপনার এলাকায় S3 লবণাক্ততা বিবেচনায় বারি লবণাক্ততা-সহিষ্ণু জাত বা উঁচু বেডে চাষের পরামর্শ এবং আলাদা ৩টি প্রজেক্ট (ধান, গরু, পুকুর) আপনার +880 নম্বরে আলাদাভাবে সংরক্ষণ করা হলো।',
    aiEn:
      'Recorded 3 isolated projects under your +880 number (Paddy Plot, Dairy Unit, Homestead Pond) with coastal S3 salinity context from BARC guidance.',
    toolTag: 'Profile Binding · Unit Check (2 Bigha = 66 Decimal)',
    smsPreviewBn:
      '[খামারি] বটিয়াঘাটা প্রোফাইল: ২ বিঘা (৬৬ শতক), বাজেট ৪৫,০০০৳। গরু ও পুকুর আলাদা প্রজেক্টে সংরক্ষিত।',
  },
  {
    id: 'in-2',
    mode: 'inbound',
    farmerAudioKey: 'farmer_2',
    aiAudioKey: 'ai_2',
    labelEn: 'Call Turn 2 · 800 kg Paddy Drying Window & Sell-vs-Store',
    labelBn: 'কল ধাপ ২ · ৮০০ কেজি ধান শুকানো ও বিক্রি বনাম সংরক্ষণ',
    farmerBn:
      '"ঘরে ৮০০ কেজি ধান আছে — আজ রোদে শুকাবো নাকি ১২,৫০০ টাকা টনে বিক্রি করবো?"',
    farmerEn:
      '"I have 800 kg (20 maund) of paddy — dry today or sell at ৳12,500/tonne?"',
    aiBn:
      'এখন যা করবেন: বৃহস্পতিবার ৬০% বৃষ্টির সম্ভাবনা থাকায় আজই অল্প সময়ে শুকিয়ে নিরাপদ আবরণে তুলুন। আজ ১২,৫০০৳/টনে বিক্রি করলে ১০,০০০৳ নগদ পাবেন; সাধারণ বস্তায় সংরক্ষণে ক্ষতি ঝুঁকি বেশি। এসএমএস সারাংশ পাঠানো হচ্ছে।',
    aiEn:
      'What to do now: With 60% rain risk ahead, dry today with covers ready. Selling 800 kg at ৳12,500/t yields ৳10,000 today vs higher loss risk in open sacks. Sending Bengali SMS recap.',
    toolTag: 'Drying Window + Sell-vs-Store Calculator',
    smsPreviewBn:
      '[খামারি] বটিয়াঘাটা: ৮০০ কেজি (২০ মণ) ধান—আজই শুকান (৬০% বৃষ্টি ঝুঁকি)। আজ বিক্রি: ১০,০০০৳। উৎস: আজ ১১:৩০।',
  },
  {
    id: 'out-1',
    mode: 'outbound',
    aiAudioKey: 'ai_outbound_1',
    farmerAudioKey: 'farmer_outbound_1',
    labelEn: 'Proactive Outbound Alert · 48h Rain + Heat-Stress + Pond O₂',
    labelBn: 'স্বয়ংক্রিয় সতর্ক কল · ৪৮ ঘণ্টা ভারী বৃষ্টি ও তাপ-চাপ',
    farmerBn:
      '"ধান তো আজই তুলে ফেলবো, কিন্তু গরুর হিট-স্ট্রেস আর পুকুরের মাছ বাঁচাতে এখন কী করবো?"',
    farmerEn:
      '"I will bring the paddy inside today — how do I protect my cows and pond fish now?"',
    aiBn:
      'জরুরি পরামর্শ: গরুকে বেলা ১১টা–৩টা ছায়ায় রেখে লবণ-গুড় মেশানো পানি দিন; অসুস্থতার লক্ষণ দেখলে দ্রুত উপজেলা প্রাণিসম্পদ কর্মকর্তার সাথে কথা বলুন। পুকুরে ২ দিন খাবার ৩০% কমিয়ে ভোরে বাঁশ দিয়ে পানি নাড়ুন।',
    aiEn:
      'Immediate steps: Keep cows shaded 11 AM–3 PM with salt-molasses water (escalate any illness to local Vet). Cut pond feed 30% for 2 days and agitate water at dawn.',
    toolTag: 'Opt-in Outbound Alert · Quiet-Hours Safe',
    smsPreviewBn:
      '[খামারি সতর্কতা] ৪৮ ঘণ্টায় ভারী বৃষ্টি! ধান ঘরে তুলুন। গরুকে ছায়া+পানি দিন; পুকুরে ২ দিন খাবার ৩০% কমান।',
  },
];

export const ECOSYSTEM_ROWS = [
  {
    service: 'AIS 16123 Call Centre',
    scopeEn: 'Human-staffed national agricultural call line',
    scopeBn: 'মানব বিশেষজ্ঞ পরিচালিত জাতীয় কৃষি কল সেন্টার',
    verifiedFactsEn: 'Citizen Charter: 8:00 AM–8:00 PM (excl. Fri, Sat & public holidays) · BDT 0.25/min (excl. VAT/SD)',
    verifiedFactsBn: 'সেবার সময়: সকাল ৮টা–রাত ৮টা (শুক্র, শনি ও সরকারি ছুটি বাদে) · ০.২৫ টাকা/মিনিট (ভ্যাট/এসডি ছাড়া)',
    khamariGapEn: 'Session-less calls; no persistent multi-project farm memory or post-call Bengali SMS recap',
    khamariGapBn: 'আগের কলের ইতিহাস বা আলাদা প্রজেক্ট মনে রাখে না; কল শেষে এসএমএস সারাংশ নেই',
  },
  {
    service: 'DAE BAMIS Portal',
    scopeEn: 'District agromet bulletins, SMS & IVR weather notices',
    scopeBn: 'জেলাভিত্তিক কৃষি-আবহাওয়া বুলেটিন, এসএমএস ও আইভিআর',
    verifiedFactsEn: 'Official DAE dissemination for district bulletins and seasonal advisories',
    verifiedFactsBn: 'কৃষি সম্প্রসারণ অধিদপ্তরের সরকারি জেলা বুলেটিন ও আবহাওয়া তথ্য সেবা',
    khamariGapEn: 'Broadcast format; does not compute 800 kg paddy drying math or interactive two-way follow-up',
    khamariGapBn: 'সবার জন্য একমুখী বুলেটিন; নির্দিষ্ট ধানের পরিমাণ বা বাজেট অনুযায়ী দুই-মুখী হিসাব করে না',
  },
  {
    service: 'BARC Crop-Zoning Portal',
    scopeEn: 'Bilingual land-suitability & crop zoning database',
    scopeBn: 'দ্বিভাষিক ফসল উপযোগিতা ও ভূমি-অঞ্চল পোর্টাল',
    verifiedFactsEn: 'Authoritative location-specific suitability & FRG soil nutrient reference',
    verifiedFactsBn: 'এলাকাভিত্তিক ফসল উপযোগিতা ও সার সুপারিশের নির্ভরযোগ্য উৎস',
    khamariGapEn: 'Requires web browsing & manual interpretation rather than spoken Bengali voice workflow',
    khamariGapBn: 'ওয়েব পোর্টাল ব্রাউজ করে পড়তে হয়; সাধারণ ফোনে বাংলা ভয়েস কথোপকথনের সুবিধা নেই',
  },
  {
    service: 'Khamari (Proposed System)',
    scopeEn: 'Unified Phone Dial-in + Direct Website Assistant on one shared memory',
    scopeBn: 'একই ফার্ম মেমোরিতে ফোন কল + সরাসরি ওয়েবসাইট অ্যাসিস্ট্যান্ট',
    verifiedFactsEn: 'Pilot design: connects BAMIS/BARC/AIS standards to deterministic calculators & opt-in follow-up',
    verifiedFactsBn: 'প্রস্তাবিত পাইলট: সরকারি তথ্যসূত্রকে নির্দিষ্ট হিসাব, ইউনিট রূপান্তর ও ফলো-আপের সাথে যুক্ত করে',
    khamariGapEn: 'Complements 16123 & Upazila officers; escalates high-risk disease/pesticide queries rather than replacing experts',
    khamariGapBn: '১৬১২৩ বা কৃষি কর্মকর্তার বিকল্প নয়; রোগ ও কীটনাশকের ঝুঁকিপূর্ণ প্রশ্ন সরাসরি বিশেষজ্ঞের কাছে পাঠায়',
  },
];

export const CENSUS_STATS = [
  {
    value: '16,881,757',
    labelEn: 'Total agricultural holdings recorded in Bangladesh',
    labelBn: 'বাংলাদেশে মোট কৃষি খানা/হোল্ডিং সংখ্যা',
    source: 'FAO / BBS Agricultural Census 2019 (Baseline)',
  },
  {
    value: '15,481,350',
    labelEn: 'Smallholder holdings in the 0.02–1.01 hectare class',
    labelBn: '০.০২–১.০১ হেক্টর শ্রেণির ক্ষুদ্র ও প্রান্তিক কৃষি খানা',
    source: 'FAO / BBS Census 2019 (~91.7% share)',
  },
  {
    value: 'SDG 2 · 5 · 12 · 13',
    labelEn: 'Targets 2.3, 2.4 (Productivity/Resilience), 5.b (ICT), 12.3 (Post-harvest), 13.1 (Climate)',
    labelBn: 'টার্গেট ২.৩, ২.৪ (উৎপাদনশীলতা), ৫.b (প্রযুক্তি), ১২.৩ (ফসল-পরবর্তী ক্ষতি), ১৩.১ (জলবায়ু)',
    source: 'UN Sustainable Development Goals Alignment',
  },
];
