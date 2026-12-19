import React, { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Circle,
  Clock,
  FileDown,
  GraduationCap,
  Lightbulb,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import { downloadStudyTipsPdf } from '../lib/pdfGenerator.ts';
import {
  EXAM_PREP_TIPS,
  LEARNING_TECHNIQUES,
  MEMORY_STRATEGIES,
  NURSING_MNEMONICS_BANK,
  REVISION_STRATEGIES,
  SEVEN_DAY_EXAM_CHECKLIST,
  type StudyTipItem,
} from '../shared/handwrittenAndTipsData.ts';
import type { UploadedFileItem } from '../shared/types.ts';
import { UploadedFilesList } from './UploadedFilesSection.tsx';

type TipTab = 'learning' | 'memory' | 'revision' | 'exam';

const CHECKLIST_STORAGE_KEY = 'swp_exam_checklist_v1';

interface ExamPreset {
  id: '75m' | '50m' | '100m';
  label: string;
  totalMinutes: number;
  rows: Array<{ part: string; detail: string; minutes: number; tone: string }>;
}

const EXAM_PRESETS: ExamPreset[] = [
  {
    id: '75m',
    label: '75 Marks · 3 Hrs',
    totalMinutes: 180,
    rows: [
      { part: 'Paper Reading & Plan', detail: 'Underline command words & mark confident choices', minutes: 10, tone: 'bg-[#1565C0]' },
      { part: 'MCQs / Very Short', detail: '15–20 quick objective answers without stalling', minutes: 25, tone: 'bg-teal-600' },
      { part: 'Short Notes (5 Marks)', detail: 'Structured bullet points + mini sketch where helpful', minutes: 55, tone: 'bg-amber-600' },
      { part: 'Long Essays (10–15 Marks)', detail: 'Definition → labelled diagram → nursing management', minutes: 75, tone: 'bg-[#0D2B52] dark:bg-[#4F94DC]' },
      { part: 'Final Revision & Underlines', detail: 'Check roll no., Q-numbers, diagram titles & units', minutes: 15, tone: 'bg-rose-700' },
    ],
  },
  {
    id: '50m',
    label: '50 Marks · 2 Hrs',
    totalMinutes: 120,
    rows: [
      { part: 'Paper Reading & Plan', detail: 'Select optional questions quickly', minutes: 8, tone: 'bg-[#1565C0]' },
      { part: 'MCQs / 2-Mark Items', detail: 'Answer crisp definitions first', minutes: 18, tone: 'bg-teal-600' },
      { part: 'Short Answers (5 Marks)', detail: '1–1.5 neat pages per question', minutes: 42, tone: 'bg-amber-600' },
      { part: 'Long Answers (10 Marks)', detail: 'Include neat pencil diagram + NCP table', minutes: 42, tone: 'bg-[#0D2B52] dark:bg-[#4F94DC]' },
      { part: 'Final Check', detail: 'Verify numbering and key terms underlined', minutes: 10, tone: 'bg-rose-700' },
    ],
  },
  {
    id: '100m',
    label: '100 Marks · 3 Hrs',
    totalMinutes: 180,
    rows: [
      { part: 'Paper Reading & Plan', detail: 'Quick map of marks per minute (~1.7 min/mark)', minutes: 8, tone: 'bg-[#1565C0]' },
      { part: 'Objective / VSA', detail: 'Fast recall; skip & return if stuck >45 sec', minutes: 22, tone: 'bg-teal-600' },
      { part: 'Short Notes', detail: 'Keep strictly crisp with bulleted headings', minutes: 55, tone: 'bg-amber-600' },
      { part: 'Long Essays', detail: 'High-impact diagrams + concise clinical care', minutes: 82, tone: 'bg-[#0D2B52] dark:bg-[#4F94DC]' },
      { part: 'Final Check', detail: 'Verify attempted count & tidy labels', minutes: 13, tone: 'bg-rose-700' },
    ],
  },
];

function TipCard({ item }: { item: StudyTipItem }) {
  return (
    <article className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3.5 blue-soft-hover">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0D2B52] dark:text-white">
            {item.title}
          </h3>
          <span className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]">
            {item.timeImpact}
          </span>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {item.tagline}
        </p>
      </div>

      <ol className="space-y-2 text-xs sm:text-sm text-[#1E3A5F] dark:text-blue-100/90">
        {item.howToSteps.map((step, i) => (
          <li key={step} className="flex items-start gap-2.5 leading-relaxed">
            <span className="w-5 h-5 rounded-full bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-2xl bg-[#F4F8FE] dark:bg-[#132B4C] border border-[#D6E6F9]/80 dark:border-[#1E3A5F] px-3.5 py-2.5 text-xs text-[#0D2B52] dark:text-blue-100/95">
        <span className="font-semibold text-[#1565C0] dark:text-[#42A5F5]">Nursing Example: </span>
        {item.nursingExample}
      </div>
    </article>
  );
}

export function StudyTipsScreen({
  uploadedFiles = [],
  onBack,
  onToast,
}: {
  uploadedFiles?: UploadedFileItem[];
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<TipTab>('learning');
  const [presetId, setPresetId] = useState<ExamPreset['id']>('75m');
  const [openMnemonic, setOpenMnemonic] = useState<string>('mn-adpie');
  const [doneIds, setDoneIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore storage quota errors
    }
  }, [doneIds]);

  const totalTasks = useMemo(
    () => SEVEN_DAY_EXAM_CHECKLIST.reduce((acc, day) => acc + day.tasks.length, 0),
    []
  );
  const completedCount = useMemo(
    () => Object.values(doneIds).filter(Boolean).length,
    [doneIds]
  );
  const completionPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const activePreset = EXAM_PRESETS.find((p) => p.id === presetId) || EXAM_PRESETS[0];

  const tabs: Array<{ id: TipTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'learning', label: 'Learning', icon: Lightbulb },
    { id: 'memory', label: 'Memory & Mnemonics', icon: Brain },
    { id: 'revision', label: 'Revision', icon: Repeat },
    { id: 'exam', label: 'Exam Prep', icon: GraduationCap },
  ];

  const toggleTask = (taskId: string) => {
    setDoneIds((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const resetChecklist = () => {
    setDoneIds({});
    onToast('7-day exam checklist reset.');
  };

  const handleDownloadGuide = () => {
    try {
      const file = downloadStudyTipsPdf();
      onToast(`Downloaded PDF: ${file}`);
    } catch {
      onToast('Could not generate PDF on this device.');
    }
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-up overflow-x-hidden">
      {/* Header Banner */}
      <div className="rounded-3xl blue-hero-surface p-5 sm:p-7 text-white relative overflow-hidden">
        <GraduationCap
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-4 w-32 h-32 text-white/10 rotate-[-10deg]"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <button
            onClick={onBack}
            className="self-start inline-flex items-center gap-1 text-xs font-semibold text-blue-100 hover:text-white min-h-[36px]"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#90CAF9]">
                Smart Preparation · B.Sc. Nursing
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Study Tips &amp; Exam Blueprint
              </h1>
              <p className="mt-1.5 text-sm text-blue-100/90 max-w-2xl">
                Evidence-backed learning methods, memory mnemonics, revision cycles, and an interactive 7-day pre-exam checklist.
              </p>
            </div>
            <button
              onClick={handleDownloadGuide}
              className="min-h-[44px] px-4 rounded-2xl bg-white text-[#0D2B52] hover:bg-[#EAF3FF] text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <FileDown className="w-4 h-4" />
              Download Guide PDF
            </button>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Study tip categories">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 border transition-all ${
                active
                  ? 'bg-[#1565C0] text-white border-[#0D47A1] blue-active-glow'
                  : 'bg-white dark:bg-[#0D1F38] text-[#0D2B52] dark:text-blue-100 border-[#D6E6F9] dark:border-[#1E3A5F]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'learning' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEARNING_TECHNIQUES.map((item) => (
            <TipCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {tab === 'memory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MEMORY_STRATEGIES.map((item) => (
              <TipCard key={item.id} item={item} />
            ))}
          </div>

          {/* Interactive Mnemonics Bank */}
          <section className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                High-Yield Nursing Mnemonics Bank
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tap any acronym to reveal or test yourself before looking.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {NURSING_MNEMONICS_BANK.map((mn) => {
                const isOpen = openMnemonic === mn.id;
                return (
                  <div
                    key={mn.id}
                    className="rounded-2xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-[#F4F8FE] dark:bg-[#132B4C] overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenMnemonic(isOpen ? '' : mn.id)}
                      className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left"
                    >
                      <div className="min-w-0">
                        <span className="font-display text-base font-extrabold tracking-wide text-[#1565C0] dark:text-[#42A5F5]">
                          {mn.code}
                        </span>
                        <p className="text-xs text-[#0D2B52] dark:text-blue-100/90 truncate">
                          {mn.topic} · {mn.subject}
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#1565C0] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <ul className="px-4 pb-4 space-y-1.5 border-t border-[#D6E6F9]/80 dark:border-[#1E3A5F] pt-3">
                        {mn.items.map((row) => (
                          <li key={`${mn.id}-${row.letter}`} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0D2B52] dark:text-blue-100">
                            <span className="w-5 h-5 rounded-md bg-[#1565C0] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {row.letter}
                            </span>
                            <span>{row.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {tab === 'revision' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REVISION_STRATEGIES.map((item) => (
            <TipCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {tab === 'exam' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EXAM_PREP_TIPS.map((item) => (
              <TipCard key={item.id} item={item} />
            ))}
          </div>

          {/* Interactive Exam Paper Time Allocation Planner */}
          <section className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white inline-flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5]" />
                  Exam Time Allocation Planner
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select your university paper format to pace every section smoothly.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {EXAM_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setPresetId(preset.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-all ${
                      presetId === preset.id
                        ? 'bg-[#1565C0] text-white border-[#0D47A1]'
                        : 'bg-[#F4F8FE] dark:bg-[#132B4C] text-[#0D2B52] dark:text-blue-100 border-[#D6E6F9] dark:border-[#1E3A5F]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Proportional Stacked Time Bar */}
            <div className="h-4 w-full rounded-full overflow-hidden flex bg-[#EAF3FF] dark:bg-[#132B4C]">
              {activePreset.rows.map((row) => (
                <div
                  key={row.part}
                  title={`${row.part}: ${row.minutes} min`}
                  className={`${row.tone} h-full`}
                  style={{ width: `${(row.minutes / activePreset.totalMinutes) * 100}%` }}
                />
              ))}
            </div>

            <div className="divide-y divide-[#D6E6F9]/80 dark:divide-[#1E3A5F]">
              {activePreset.rows.map((row) => (
                <div key={row.part} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`w-3 h-3 rounded-sm mt-1 shrink-0 ${row.tone}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0D2B52] dark:text-white">{row.part}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{row.detail}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#1565C0] dark:text-[#42A5F5] tabular-nums shrink-0">
                    {row.minutes} min
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Persistent 7-Day Pre-Exam Revision Checklist */}
      <section className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
              7-Day Pre-Exam Revision Checklist
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {completedCount} of {totalTasks} tasks done ({completionPct}%) · saved on this device
            </p>
          </div>
          {completedCount > 0 && (
            <button
              onClick={resetChecklist}
              className="min-h-[40px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] text-xs font-semibold text-slate-600 dark:text-blue-100 hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#EAF3FF] dark:bg-[#132B4C] overflow-hidden">
          <div
            className="h-full bg-[#1565C0] dark:bg-[#42A5F5] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SEVEN_DAY_EXAM_CHECKLIST.map((day) => (
            <div
              key={day.id}
              className="rounded-2xl bg-[#F4F8FE] dark:bg-[#132B4C] border border-[#D6E6F9]/80 dark:border-[#1E3A5F] p-4 space-y-2.5"
            >
              <div>
                <span className="text-xs font-bold text-[#1565C0] dark:text-[#42A5F5]">
                  {day.day}
                </span>
                <h3 className="font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                  {day.focus}
                </h3>
              </div>
              <div className="space-y-2">
                {day.tasks.map((task) => {
                  const checked = Boolean(doneIds[task.id]);
                  return (
                    <button
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className="w-full min-h-[44px] text-left flex items-start gap-2.5 rounded-xl px-2 py-2 hover:bg-white/70 dark:hover:bg-[#0D1F38]/70 transition-colors"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-xs sm:text-sm leading-snug ${
                          checked
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-[#0D2B52] dark:text-blue-100'
                        }`}
                      >
                        {task.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <UploadedFilesList
        files={uploadedFiles}
        title="Uploaded Study Tip Guides & Schedules"
        subtitle="Extra revision sheets, timetables, and PDF guides uploaded by Admin."
      />
    </div>
  );
}
