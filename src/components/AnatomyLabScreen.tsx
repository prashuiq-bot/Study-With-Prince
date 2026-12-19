import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  Crown,
  Download,
  Eye,
  EyeOff,
  Heart,
  Image as ImageIcon,
  Layers,
  Lock,
  Search,
  Sparkles,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { offlineStore } from '../lib/offlineStore.ts';
import {
  ANATOMY_LAYERS,
  ANATOMY_MODELS,
  ANATOMY_QUIZ_QUESTIONS,
  DIAGRAM_LIBRARY_ITEMS,
  NURSING_PROCEDURES_3D,
  type AnatomyLayerId,
  type AnatomyModelDef,
} from '../shared/anatomyData.ts';
import type { AnatomyModelOverride, CustomAnatomyQuizQuestion } from '../shared/types.ts';
import { AnatomyViewport } from './AnatomyViewport.tsx';
import { SafeImage } from './BrandMark.tsx';

type LabTab = 'models' | 'special' | 'procedures' | 'library' | 'quiz';

interface AnatomyLabScreenProps {
  isPremiumUser: boolean;
  overrides?: AnatomyModelOverride[];
  customQuizQuestions?: CustomAnatomyQuizQuestion[];
  onUpgrade: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
  initialTab?: LabTab;
}

const DEFAULT_LAYER_MAP: Record<AnatomyLayerId, boolean> = {
  skin: false,
  muscles: true,
  bones: true,
  vessels: true,
  nerves: true,
  organs: true,
};

function layersForModel(model: AnatomyModelDef): Record<AnatomyLayerId, boolean> {
  const next: Record<AnatomyLayerId, boolean> = {
    skin: false,
    muscles: false,
    bones: false,
    vessels: false,
    nerves: false,
    organs: false,
  };
  for (const id of model.defaultLayers) next[id] = true;
  return next;
}

function formatModelForOffline(model: AnatomyModelDef, customNote?: string): string {
  const lines: string[] = [
    `STUDY WITH PRINCE — 3D ANATOMY REFERENCE`,
    `${model.name} (Semester ${model.semesterId} · ${model.category})`,
    `Reference: ${model.reference}`,
    ``,
    `Summary: ${model.summary}`,
  ];
  if (customNote) lines.push(``, `Admin Note: ${customNote}`);
  lines.push(``, `--- KEY ANATOMICAL STRUCTURES ---`);
  for (const p of model.parts) {
    lines.push(
      ``,
      `• ${p.commonName} (${p.anatomicalName})`,
      `  Location: ${p.location}`,
      `  Structure: ${p.structure}`,
      `  Function: ${p.function}`,
      `  Related Organs: ${p.relatedOrgans}`,
      `  Nursing Points: ${p.nursingPoints}`,
      `  Clinical Significance: ${p.clinicalSignificance}`,
      `  Disorders: ${p.diseases}`,
      `  Exam Question: ${p.examQuestions}`
    );
  }
  return lines.join('\n');
}

export function AnatomyLabScreen({
  isPremiumUser,
  overrides = [],
  customQuizQuestions = [],
  onUpgrade,
  onToast,
  onBack,
  initialTab = 'models',
}: AnatomyLabScreenProps) {
  const [tab, setTab] = useState<LabTab>(initialTab);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedLibraryCat, setSelectedLibraryCat] = useState<string>('All');
  const [showLabels, setShowLabels] = useState(true);
  const [activePinIndex, setActivePinIndex] = useState<number | null>(0);

  // Merge Admin overrides into base 20-model catalog
  const mergedModels = useMemo(() => {
    const overrideMap = new Map(overrides.map((o) => [o.modelId, o]));
    return ANATOMY_MODELS.map((m) => {
      const ov = overrideMap.get(m.id);
      if (!ov) return { ...m, customNote: undefined as string | undefined };
      return {
        ...m,
        glbUrl: ov.glbUrl || m.glbUrl,
        isPremium: typeof ov.isPremium === 'boolean' ? ov.isPremium : m.isPremium,
        summary: ov.summary || m.summary,
        customNote: ov.customNote,
      };
    });
  }, [overrides]);

  const [activeModelId, setActiveModelId] = useState<string>('model-heart');
  const activeModel = mergedModels.find((m) => m.id === activeModelId) || mergedModels[0];

  const [selectedPartId, setSelectedPartId] = useState<string | null>(
    activeModel.parts[0]?.id ?? null
  );
  const [activeLayers, setActiveLayers] = useState<Record<AnatomyLayerId, boolean>>(() =>
    layersForModel(activeModel)
  );
  const [showBloodFlow, setShowBloodFlow] = useState(true);
  const [showHeartbeat, setShowHeartbeat] = useState(true);

  // Quiz state
  const quizQuestions = useMemo(
    () => [...ANATOMY_QUIZ_QUESTIONS, ...customQuizQuestions],
    [customQuizQuestions]
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const openModel = (model: AnatomyModelDef, presetPartId?: string) => {
    if (model.isPremium && !isPremiumUser) {
      onUpgrade();
      return;
    }
    setActiveModelId(model.id);
    setActiveLayers(layersForModel(model));
    setSelectedPartId(presetPartId ?? model.parts[0]?.id ?? null);
    setShowBloodFlow(Boolean(model.hasSpecialBloodFlow));
    setShowHeartbeat(Boolean(model.hasHeartbeat));
    setTab('models');
  };

  const handleToggleLayer = (layerId: AnatomyLayerId) => {
    setActiveLayers((prev) => ({ ...prev, [layerId]: !prev[layerId] }));
  };

  const handleSaveOffline = (model: AnatomyModelDef & { customNote?: string }) => {
    offlineStore.saveDownload({
      id: `anat:${model.id}`,
      itemType: 'note',
      title: `3D Anatomy: ${model.name}`,
      subtitle: `${model.category} · Semester ${model.semesterId}`,
      semesterId: model.semesterId,
      content: formatModelForOffline(model, model.customNote),
      sizeLabel: 'Offline Sheet',
    });
    onToast(`${model.shortName} study guide saved offline.`);
  };

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedModels.filter((m) => {
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.shortName.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q)
      );
    });
  }, [mergedModels, search, categoryFilter]);

  const selectedPart =
    activeModel.parts.find((p) => p.id === selectedPartId) || activeModel.parts[0] || null;

  const libraryCategories = useMemo(
    () => ['All', ...Array.from(new Set(DIAGRAM_LIBRARY_ITEMS.map((d) => d.category)))],
    []
  );
  const filteredLibrary = useMemo(
    () =>
      DIAGRAM_LIBRARY_ITEMS.filter(
        (d) => selectedLibraryCat === 'All' || d.category === selectedLibraryCat
      ),
    [selectedLibraryCat]
  );

  // Quiz derived model
  const currentQ = quizQuestions[quizIndex] || quizQuestions[0];
  const quizModel = mergedModels.find((m) => m.id === currentQ?.modelId) || mergedModels[0];

  const handleQuizAnswer = (idx: number) => {
    if (quizChoice !== null || !currentQ) return;
    setQuizChoice(idx);
    if (idx === currentQ.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= quizQuestions.length) {
      setQuizFinished(true);
      const finalScore = quizScore;
      try {
        const prevBest = Number(localStorage.getItem('swp_anatomy_quiz_best') || '0');
        if (finalScore > prevBest) {
          localStorage.setItem('swp_anatomy_quiz_best', String(finalScore));
        }
      } catch {
        // ignore storage quota errors
      }
      return;
    }
    setQuizIndex((i) => i + 1);
    setQuizChoice(null);
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizChoice(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const savedBest = (() => {
    try {
      return Number(localStorage.getItem('swp_anatomy_quiz_best') || '0');
    } catch {
      return 0;
    }
  })();

  const heartModel = mergedModels.find((m) => m.id === 'model-heart') || mergedModels[0];
  const brainModel = mergedModels.find((m) => m.id === 'model-brain') || mergedModels[0];

  return (
    <div className="space-y-5 pb-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#1565C0] dark:hover:text-[#42A5F5] mb-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0D2B52] dark:text-white">
            3D Human Anatomy Lab
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            20 interactive 3D models · 6 layer toggles · Nursing procedures & 3D quiz
          </p>
        </div>
        {!isPremiumUser && (
          <button
            onClick={onUpgrade}
            className="min-h-[40px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Crown className="w-3.5 h-3.5" />
            Unlock All 20 Models
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'models', label: '3D Models (20)', icon: Layers },
            { id: 'special', label: 'Heart & Brain Labs', icon: Heart },
            { id: 'procedures', label: 'Nursing Procedures', icon: Stethoscope },
            { id: 'library', label: 'Diagram Library', icon: ImageIcon },
            { id: 'quiz', label: '3D Anatomy Quiz', icon: Sparkles },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-[42px] px-4 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-[#1565C0] text-white blue-active-glow border border-[#0D47A1]'
                  : 'bg-white dark:bg-[#0D1F38] text-slate-700 dark:text-blue-100/90 border border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: 3D MODELS EXPLORER ================= */}
      {tab === 'models' && (
        <div className="space-y-5">
          {/* Interactive Stage + Body Part Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-3">
              <AnatomyViewport
                model={activeModel}
                selectedPartId={selectedPartId}
                onSelectPart={(pid) => setSelectedPartId(pid)}
                activeLayers={activeLayers}
                onToggleLayer={handleToggleLayer}
                showBloodFlow={showBloodFlow}
                onToggleBloodFlow={() => setShowBloodFlow((v) => !v)}
                showHeartbeat={showHeartbeat}
                onToggleHeartbeat={() => setShowHeartbeat((v) => !v)}
              />

              {/* Structure quick-select strip */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
                  {activeModel.parts.map((part) => {
                    const isSel = selectedPart?.id === part.id;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => setSelectedPartId(part.id)}
                        className={`min-h-[34px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                          isSel
                            ? 'bg-[#1565C0] text-white border-[#1565C0]'
                            : 'bg-white dark:bg-[#0D1F38] text-slate-700 dark:text-blue-100/90 border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/60'
                        }`}
                      >
                        {part.commonName}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveOffline(activeModel)}
                  className="min-h-[34px] px-3 rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/60 text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5] inline-flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Offline Guide
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Built-in interactive 3D assemblies are procedural educational models generated in real time. Administrators can link licensed external <code className="text-[#42A5F5]">.glb/.gltf</code> anatomy files in Admin Panel → Anatomy 3D.
              </p>
            </div>

            {/* Detailed 10-Field Body Part Inspector */}
            <aside className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-4">
              {selectedPart ? (
                <>
                  <div className="border-b border-[#D6E6F9]/80 dark:border-[#1E3A5F] pb-3">
                    <p className="text-[11px] font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                      {ANATOMY_LAYERS.find((l) => l.id === selectedPart.layer)?.label || 'Structure'} · {activeModel.shortName}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#0D2B52] dark:text-white mt-0.5">
                      {selectedPart.commonName}
                    </h2>
                    <p className="text-xs italic text-slate-500 dark:text-slate-400">
                      {selectedPart.anatomicalName}
                    </p>
                  </div>

                  {activeModel.customNote && (
                    <div className="rounded-xl bg-[#0D2B52] border border-[#1565C0]/45 px-3.5 py-2.5 text-xs text-[#EAF3FF]">
                      <strong className="block text-[#42A5F5] mb-0.5">Faculty Note</strong>
                      {activeModel.customNote}
                    </div>
                  )}

                  <dl className="space-y-3 text-xs leading-relaxed">
                    <div>
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200">Location</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">{selectedPart.location}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200">Structure</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">{selectedPart.structure}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200">Function</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">{selectedPart.function}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200">Related Organs</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">{selectedPart.relatedOrgans}</dd>
                    </div>
                    <div className="rounded-xl bg-[#EAF3FF] dark:bg-[#0F2A4D] border border-[#1565C0]/30 p-3">
                      <dt className="font-semibold text-[#1565C0] dark:text-[#90CAF9]">Important Nursing Points</dt>
                      <dd className="text-slate-700 dark:text-blue-100/90 mt-0.5">{selectedPart.nursingPoints}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200">Clinical Significance</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">{selectedPart.clinicalSignificance}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200">Related Diseases & Disorders</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">{selectedPart.diseases}</dd>
                    </div>
                    <div className="pt-2 border-t border-[#D6E6F9]/80 dark:border-[#1E3A5F]">
                      <dt className="font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#1565C0] dark:text-[#42A5F5]" />
                        Important Exam Question
                      </dt>
                      <dd className="text-slate-700 dark:text-blue-100/90 mt-1">{selectedPart.examQuestions}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="text-sm text-slate-500">Tap any highlighted anatomical structure to inspect details.</p>
              )}
            </aside>
          </div>

          {/* Search & 20-Model Selector Grid */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                All 20 Anatomical Models
              </h2>
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search organ or system…"
                    className="w-full min-h-[40px] rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="min-h-[40px] rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-2.5 text-xs"
                >
                  <option value="All">All Types</option>
                  <option value="Full System">Full Systems</option>
                  <option value="Vital Organ">Vital Organs</option>
                  <option value="Sensory & Neural">Sensory & Neural</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredModels.map((m) => {
                const locked = m.isPremium && !isPremiumUser;
                const active = m.id === activeModel.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => openModel(m)}
                    className={`blue-soft-hover text-left rounded-2xl p-4 border transition-all ${
                      active
                        ? 'bg-[#0D2B52] border-[#1565C0] text-white blue-card-glow'
                        : 'bg-white dark:bg-[#0D1F38] border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/55'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          active ? 'text-[#42A5F5]' : 'text-slate-500'
                        }`}
                      >
                        #{String(m.number).padStart(2, '0')} · {m.category}
                      </span>
                      {locked ? (
                        <Lock className="w-3.5 h-3.5 text-[#42A5F5] shrink-0" />
                      ) : m.isPremium ? (
                        <Crown className="w-3.5 h-3.5 text-[#42A5F5] shrink-0" />
                      ) : null}
                    </div>
                    <h3
                      className={`font-display text-sm font-bold mt-1.5 ${
                        active ? 'text-white' : 'text-[#0D2B52] dark:text-white'
                      }`}
                    >
                      {m.name}
                    </h3>
                    <p
                      className={`text-[11px] mt-1 line-clamp-2 leading-snug ${
                        active ? 'text-blue-100/90' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {m.summary}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className={active ? 'text-[#90CAF9]' : 'text-[#1565C0] dark:text-[#42A5F5]'}>
                        {locked ? 'Premium Unlock' : `${m.parts.length} interactive part${m.parts.length > 1 ? 's' : ''}`}
                      </span>
                      <span className="text-slate-400">Sem {m.semesterId}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: SPECIAL HEART & BRAIN MODULES ================= */}
      {tab === 'special' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-3xl blue-hero-surface border border-[#1565C0]/45 p-6 text-white space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#1565C0] flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="font-display text-2xl font-bold">3D Human Heart Studio</h2>
              <p className="text-sm text-blue-100/90 leading-relaxed">
                Explore all four chambers, fibrous cardiac valves, aortic arch with branches, pulmonary trunk/arteries, and real-time oxygenated (red) vs deoxygenated (blue) blood-flow particle circulation with heartbeat animation.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {heartModel.parts.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openModel(heartModel, p.id)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#1565C0] text-xs font-medium transition-colors"
                  >
                    {p.commonName}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openModel(heartModel)}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-white text-[#0D2B52] font-semibold text-sm flex items-center justify-between hover:bg-[#EAF3FF] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#1565C0]" />
                Launch Interactive Heart Lab
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF3FF] dark:bg-[#0D2B52] flex items-center justify-center">
                <Brain className="w-6 h-6 text-[#1565C0] dark:text-[#42A5F5]" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
                3D Human Brain Explorer
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Inspect color-separated Frontal, Parietal, Temporal, and Occipital lobes, textured cerebral sulci/gyri, folia-folded cerebellum with vermis, and the midbrain-pons-medulla brainstem axis.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {brainModel.parts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openModel(brainModel, p.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] hover:bg-[#1565C0] hover:text-white text-xs font-medium transition-colors"
                  >
                    {p.commonName}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openModel(brainModel)}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white font-semibold text-sm flex items-center justify-between transition-colors"
            >
              <span>Launch Interactive Brain Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 3: 3D NURSING PROCEDURES ================= */}
      {tab === 'procedures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {NURSING_PROCEDURES_3D.map((proc) => {
            const locked = proc.isPremium && !isPremiumUser;
            const linked = mergedModels.find((m) => m.id === proc.linkedModelId) || mergedModels[0];
            return (
              <div
                key={proc.id}
                className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                        {proc.category} · {proc.angleBadge}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white mt-0.5">
                        {proc.title}
                      </h3>
                    </div>
                    {locked && <Lock className="w-4 h-4 text-[#42A5F5] shrink-0 mt-1" />}
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {proc.keySites.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg bg-[#F4F8FE] dark:bg-[#132B4C] text-slate-700 dark:text-blue-100/90"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-decimal list-inside">
                    {proc.nursingSteps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>

                  <p className="rounded-xl bg-[#EAF3FF] dark:bg-[#0F2A4D] border border-[#1565C0]/25 px-3 py-2 text-xs text-slate-700 dark:text-blue-100/90">
                    <strong className="text-[#1565C0] dark:text-[#90CAF9]">Safety: </strong>
                    {proc.safetyNotes}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => (locked ? onUpgrade() : openModel(linked))}
                  className="w-full min-h-[42px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold flex items-center justify-between transition-colors"
                >
                  <span>{locked ? 'Unlock Procedure & 3D View' : `Inspect ${linked.shortName} in 3D`}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= TAB 4: DIAGRAM LIBRARY (8 CATEGORIES) ================= */}
      {tab === 'library' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {libraryCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedLibraryCat(cat);
                    setActivePinIndex(0);
                  }}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border ${
                    selectedLibraryCat === cat
                      ? 'bg-[#1565C0] border-[#0D47A1] text-white'
                      : 'bg-white dark:bg-[#0D1F38] border-[#D6E6F9] dark:border-[#1E3A5F] text-slate-600 dark:text-blue-100/90'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className="min-h-[36px] px-3.5 rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
            >
              {showLabels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showLabels ? 'Hide Labels (Practice)' : 'Show Labels'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredLibrary.map((item) => {
              const locked = item.isPremium && !isPremiumUser;
              const linked = mergedModels.find((m) => m.id === item.linkedModelId);
              return (
                <div
                  key={item.id}
                  className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden flex flex-col"
                >
                  <div className="relative h-56 bg-[#0F0F14] overflow-hidden">
                    {item.imageUrl ? (
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className={`w-full h-full object-cover ${locked ? 'blur-sm opacity-60' : ''}`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0D2B52] to-[#0A192D]">
                        <Stethoscope className="w-10 h-10 text-[#1565C0] mb-2" />
                        <p className="font-display text-sm font-bold text-white">{item.category}</p>
                        <p className="text-[11px] text-slate-400 max-w-xs mt-1">{item.title}</p>
                      </div>
                    )}

                    {/* Interactive labelled / unlabelled pins */}
                    {!locked &&
                      item.labels.map((lbl, idx) => (
                        <button
                          key={lbl.name}
                          type="button"
                          onClick={() => setActivePinIndex(idx)}
                          style={{ left: `${lbl.x}%`, top: `${lbl.y}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[26px] h-[26px] px-2 rounded-full border text-[10px] font-bold transition-transform hover:scale-105 ${
                            activePinIndex === idx
                              ? 'bg-[#1565C0] border-white text-white'
                              : 'bg-[#121218]/90 border-[#42A5F5] text-white'
                          }`}
                        >
                          {showLabels ? lbl.name : idx + 1}
                        </button>
                      ))}

                    {locked && (
                      <button
                        type="button"
                        onClick={onUpgrade}
                        className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 text-white gap-1.5"
                      >
                        <Lock className="w-6 h-6 text-[#42A5F5]" />
                        <span className="text-xs font-semibold">Unlock with Premium</span>
                      </button>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                        {item.category}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.description}</p>
                      {!locked && (
                        <div className="mt-3 space-y-1 text-xs">
                          {item.labels.map((l, i) => (
                            <p key={l.name} className="text-slate-600 dark:text-blue-100/90">
                              <strong className="text-[#1565C0] dark:text-[#42A5F5]">
                                {showLabels ? l.name : `Pin ${i + 1}`}:
                              </strong>{' '}
                              {showLabels ? l.detail : 'Tap Show Labels to reveal answer.'}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {linked && (
                      <button
                        type="button"
                        onClick={() => openModel(linked)}
                        className="self-start min-h-[36px] px-3.5 rounded-xl bg-[#EAF3FF] dark:bg-[#0D2B52] text-[#1565C0] dark:text-[#42A5F5] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#1565C0] hover:text-white transition-colors"
                      >
                        Open {linked.shortName} in 3D
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 5: 3D ANATOMY QUIZ ================= */}
      {tab === 'quiz' && (
        <div className="space-y-4">
          {quizFinished ? (
            <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-8 text-center max-w-xl mx-auto space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#1565C0] text-white flex items-center justify-center">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
                3D Anatomy Quiz Complete
              </h2>
              <p className="font-display text-4xl font-bold text-[#1565C0] dark:text-[#42A5F5] tabular-nums">
                {quizScore} / {quizQuestions.length}
              </p>
              <p className="text-xs text-slate-500">
                Best recorded score: {Math.max(savedBest, quizScore)} / {quizQuestions.length}
              </p>
              <button
                type="button"
                onClick={resetQuiz}
                className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-sm font-semibold"
              >
                Retake 3D Quiz
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-6">
                <AnatomyViewport
                  model={quizModel}
                  selectedPartId={currentQ.targetPartId}
                  onSelectPart={() => undefined}
                  activeLayers={DEFAULT_LAYER_MAP}
                  onToggleLayer={() => undefined}
                  showBloodFlow={Boolean(quizModel.hasSpecialBloodFlow)}
                  onToggleBloodFlow={() => undefined}
                  showHeartbeat={false}
                  onToggleHeartbeat={() => undefined}
                  compact
                  hideLayerDock
                />
              </div>

              <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                    Question {quizIndex + 1} of {quizQuestions.length}
                  </span>
                  <span className="tabular-nums">Score: {quizScore}</span>
                </div>

                <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white leading-snug">
                  {currentQ.prompt}
                </h2>

                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const answered = quizChoice !== null;
                    const isCorrect = idx === currentQ.correctIndex;
                    const isPicked = idx === quizChoice;
                    let cls =
                      'border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/60 text-[#0D2B52] dark:text-zinc-200';
                    if (answered && isCorrect) {
                      cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                    } else if (answered && isPicked && !isCorrect) {
                      cls = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleQuizAnswer(idx)}
                        className={`w-full min-h-[46px] px-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {answered && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {quizChoice !== null && (
                  <div className="space-y-3 pt-2 border-t border-[#D6E6F9]/80 dark:border-[#1E3A5F]">
                    <p className="text-xs text-slate-600 dark:text-blue-100/90 leading-relaxed">
                      <strong className="text-[#1565C0] dark:text-[#42A5F5]">Explanation: </strong>
                      {currentQ.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      {quizIndex + 1 >= quizQuestions.length ? 'View Final Score' : 'Next 3D Question'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
