import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import type { OfflineDownload } from '../lib/offlineStore.ts';
import type {
  BookmarkEntry,
  DoubtItem,
  Flashcard,
  MindMap,
  NotificationItem,
  NursingDiagram,
  Semester,
  StudentProfile,
} from '../shared/types.ts';
import { SafeImage } from './BrandMark.tsx';

export function FlashcardsScreen({
  flashcards,
  onBack,
}: {
  flashcards: Flashcard[];
  onBack: () => void;
}) {
  const [category, setCategory] = useState<'All' | Flashcard['category']>('All');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(
    () => flashcards.filter((f) => category === 'All' || f.category === category),
    [flashcards, category]
  );
  const current = deck[idx % Math.max(1, deck.length)];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10 animate-fade-up">
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Home
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          Revision Flashcards
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Tap any card to flip between prompt and high-yield nursing answer.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['All', 'Normal Value', 'Terminology', 'Definition', 'Nursing Concept'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setIdx(0);
              setFlipped(false);
            }}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-[#1565C0] text-white'
                : 'bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] text-slate-600 dark:text-blue-100/90'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {current && (
        <div className="perspective-1000">
          <button
            onClick={() => setFlipped((f) => !f)}
            className={`relative w-full min-h-[280px] rounded-3xl transition-transform duration-500 preserve-3d cursor-pointer text-center ${
              flipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* Front */}
            <div className="absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-8 flex flex-col items-center justify-center">
              <p className="text-xs font-medium text-[#1565C0] dark:text-[#42A5F5]">
                {current.category} · Semester {current.semesterId}
              </p>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-[#0D2B52] dark:text-white leading-snug text-balance">
                {current.front}
              </h2>
              <p className="mt-6 text-xs text-slate-400">Tap to reveal answer</p>
            </div>
            {/* Back */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl blue-hero-surface border border-[#1565C0]/50 blue-card-glow text-white p-8 flex flex-col items-center justify-center">
              <p className="text-xs font-medium text-[#90CAF9]">Answer</p>
              <p className="mt-4 text-base sm:text-lg leading-relaxed max-w-md">
                {current.back}
              </p>
              <p className="mt-6 text-xs text-[#90CAF9]/75">Tap to flip back</p>
            </div>
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => {
            setIdx((i) => (i - 1 + deck.length) % deck.length);
            setFlipped(false);
          }}
          className="min-h-[44px] px-5 rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] text-sm font-semibold text-[#0D2B52] dark:text-zinc-200 inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          Prev
        </button>
        <span className="text-xs font-mono text-slate-500 tabular-nums">
          {(idx % deck.length) + 1} / {deck.length}
        </span>
        <button
          onClick={() => {
            setIdx((i) => (i + 1) % deck.length);
            setFlipped(false);
          }}
          className="min-h-[44px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold inline-flex items-center gap-1"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function InjectionSitesSvg() {
  return (
    <svg viewBox="0 0 640 340" className="w-full h-full bg-white">
      <rect x="0" y="0" width="640" height="340" fill="#F8FBFF" />
      {/* Skin layers */}
      <rect x="20" y="180" width="600" height="28" fill="#FDE6D2" />
      <text x="32" y="198" fontSize="11" fill="#92400E" fontWeight="600">Epidermis / Dermis</text>
      <rect x="20" y="208" width="600" height="44" fill="#FEF3C7" />
      <text x="32" y="234" fontSize="11" fill="#92400E" fontWeight="600">Subcutaneous Tissue</text>
      <rect x="20" y="252" width="600" height="68" fill="#FCA5A5" />
      <text x="32" y="290" fontSize="11" fill="#7F1D1D" fontWeight="600">Muscle Layer</text>
      {/* Vein indicator */}
      <rect x="370" y="216" width="120" height="16" rx="8" fill="#1565C0" opacity="0.85" />
      {/* Needles */}
      <line x1="128" y1="60" x2="128" y2="275" stroke="#1C1214" strokeWidth="4" strokeLinecap="round" />
      <text x="108" y="48" fontSize="13" fill="#1C1214" fontWeight="700">IM · 90°</text>

      <line x1="310" y1="90" x2="250" y2="225" stroke="#1C1214" strokeWidth="4" strokeLinecap="round" />
      <text x="262" y="78" fontSize="13" fill="#1C1214" fontWeight="700">SC · 45°</text>

      <line x1="470" y1="138" x2="405" y2="222" stroke="#1C1214" strokeWidth="4" strokeLinecap="round" />
      <text x="418" y="124" fontSize="13" fill="#1C1214" fontWeight="700">IV · 25°</text>

      <line x1="590" y1="164" x2="515" y2="191" stroke="#1C1214" strokeWidth="4" strokeLinecap="round" />
      <text x="515" y="150" fontSize="13" fill="#1C1214" fontWeight="700">ID · 10–15°</text>
    </svg>
  );
}

export function DiagramsScreen({
  diagrams,
  isPremiumUser,
  onUpgrade,
  onBack,
}: {
  diagrams: NursingDiagram[];
  isPremiumUser: boolean;
  onUpgrade: () => void;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState<NursingDiagram>(diagrams[0]);
  const [activePinId, setActivePinId] = useState<string | null>(diagrams[0]?.pins[0]?.id || null);
  const [zoom, setZoom] = useState(1);

  const locked = selected?.isPremium && !isPremiumUser;
  const activePin = selected?.pins.find((p) => p.id === activePinId) || selected?.pins[0];

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Home
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          Nursing Diagram Library
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Interactive anatomy, physiology, and procedure diagrams. Tap numbered pins to inspect structures.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          {diagrams.map((d) => {
            const active = selected?.id === d.id;
            return (
              <button
                key={d.id}
                onClick={() => {
                  setSelected(d);
                  setActivePinId(d.pins[0]?.id || null);
                  setZoom(1);
                }}
                className={`w-full text-left rounded-2xl p-4 border transition-colors ${
                  active
                    ? 'border-[#1565C0] bg-[#EAF3FF] dark:bg-[#0D2B52]'
                    : 'border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] hover:border-[#1565C0]/40'
                }`}
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {d.category} · Semester {d.semesterId}
                  {d.isPremium ? ' · Premium' : ''}
                </p>
                <h2 className="mt-1 font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                  {d.title}
                </h2>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                {selected.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {selected.description}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center"
                aria-label="Zoom out"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono px-1.5 tabular-nums">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center"
                aria-label="Zoom in"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {locked ? (
            <div className="rounded-2xl bg-[#F4F8FE] dark:bg-[#0A192D] p-12 text-center space-y-3">
              <Lock className="w-8 h-8 text-[#42A5F5] mx-auto" />
              <p className="font-display font-bold text-[#0D2B52] dark:text-white">
                Premium Diagram Locked
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Unlock Study With Prince Premium to inspect high-resolution diagrams and clinical viva labels.
              </p>
              <button
                onClick={onUpgrade}
                className="min-h-[44px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold"
              >
                View Premium Plans
              </button>
            </div>
          ) : (
            <>
              <div className="relative overflow-auto rounded-2xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white">
                <div
                  className="relative transition-transform duration-200 origin-top-left"
                  style={{ width: `${zoom * 100}%` }}
                >
                  {selected.svgKey === 'injection-sites' ? (
                    <InjectionSitesSvg />
                  ) : (
                    <SafeImage
                      src={selected.imageUrl}
                      alt={selected.title}
                      fallbackTitle={selected.title}
                      className="w-full h-auto block"
                    />
                  )}

                  {selected.pins.map((pin, idx) => {
                    const isAct = activePin?.id === pin.id;
                    return (
                      <button
                        key={pin.id}
                        onClick={() => setActivePinId(pin.id)}
                        style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-display text-xs font-bold border-2 transition-transform ${
                          isAct
                            ? 'bg-[#1565C0] text-white border-white scale-110 shadow-md'
                            : 'bg-white text-[#0D2B52] border-[#1565C0] hover:scale-105'
                        }`}
                        aria-label={`Inspect ${pin.label}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activePin && (
                <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#0D2B52] p-4">
                  <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                    {activePin.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
                    {activePin.detail}
                  </p>
                </div>
              )}

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clinical Viva Tip: {selected.clinicalNotes}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function MindMapsScreen({
  mindMaps,
  isPremiumUser,
  onUpgrade,
  onBack,
}: {
  mindMaps: MindMap[];
  isPremiumUser: boolean;
  onUpgrade: () => void;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState<MindMap>(mindMaps[0]);
  const [zoom, setZoom] = useState(1);
  const locked = selected?.isPremium && !isPremiumUser;

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
          >
            <ChevronLeft className="w-4 h-4" />
            Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
            Visual Mind Maps
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Structured branch maps for last-minute revision across core nursing topics.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0D1F38] flex items-center justify-center"
            aria-label="Zoom out mind map"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono px-1.5 tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0D1F38] flex items-center justify-center"
            aria-label="Zoom in mind map"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {mindMaps.map((mm) => (
          <button
            key={mm.id}
            onClick={() => {
              setSelected(mm);
              setZoom(1);
            }}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selected.id === mm.id
                ? 'bg-[#1565C0] text-white'
                : 'bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] text-[#0D2B52] dark:text-zinc-200'
            }`}
          >
            {mm.title}
            {mm.isPremium ? ' (Premium)' : ''}
          </button>
        ))}
      </div>

      {locked ? (
        <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-12 text-center space-y-3">
          <Lock className="w-8 h-8 text-[#42A5F5] mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
            Premium Mind Map
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Upgrade to unlock all high-yield visual mind maps and revision PDFs.
          </p>
          <button
            onClick={onUpgrade}
            className="min-h-[44px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold"
          >
            Unlock Premium
          </button>
        </div>
      ) : (
        <div className="overflow-auto rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 sm:p-10">
          <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }} className="space-y-8">
            <div className="flex justify-center">
              <div className="rounded-2xl blue-hero-surface border border-[#1565C0]/55 blue-card-glow text-white px-7 py-4 text-center">
                <p className="text-xs text-[#90CAF9]">Semester {selected.semesterId}</p>
                <h2 className="font-display text-xl font-bold">{selected.centerTopic}</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {selected.branches.map((br) => (
                <div
                  key={br.id}
                  className="rounded-2xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-[#F4F8FE] dark:bg-[#0A192D] p-4"
                >
                  <div
                    className="font-display text-sm font-bold mb-3 pb-2 border-b border-[#D6E6F9] dark:border-[#1E3A5F]"
                    style={{ color: br.color }}
                  >
                    {br.label}
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#0D2B52] dark:text-zinc-200">
                    {br.items.map((it, i) => (
                      <li key={i} className="leading-snug">
                        • {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DoubtsScreen({
  student,
  semesters,
  doubts,
  onDoubtAdded,
  onRequireLogin,
  onBack,
}: {
  student: StudentProfile | null;
  semesters: Semester[];
  doubts: DoubtItem[];
  onDoubtAdded: (doubt: DoubtItem) => void;
  onRequireLogin: () => void;
  onBack: () => void;
}) {
  const [subjectName, setSubjectName] = useState('Applied Anatomy');
  const [question, setQuestion] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subjectOptions = useMemo(
    () => semesters.flatMap((s) => s.subjects.map((sub) => sub.name)),
    [semesters]
  );

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 220_000) {
      setError('Please attach an image smaller than 220 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) {
      onRequireLogin();
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ doubt: DoubtItem }>('/api/doubts', {
        method: 'POST',
        auth: 'student',
        body: JSON.stringify({
          semesterId: student.semesterId,
          subjectName,
          question,
          imageUrl,
        }),
      });
      onDoubtAdded(res.doubt);
      setQuestion('');
      setImageUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit doubt.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Home
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          Ask Your Doubt
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Submit subject questions and optional diagram photos. Prince & Admin reply right here.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 space-y-4"
      >
        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-blue-100/90 mb-1.5">
              Subject
            </label>
            <select
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3.5 text-sm"
            >
              {subjectOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <label className="w-full cursor-pointer min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-slate-50 dark:bg-[#132B4C] px-4 flex items-center justify-center gap-2 text-xs font-medium text-[#0D2B52] dark:text-zinc-200">
              <Upload className="w-4 h-4" />
              {imageUrl ? 'Image Attached' : 'Attach Image (Optional)'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleImage} />
            </label>
          </div>
        </div>
        <textarea
          rows={3}
          required
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Write your B.Sc. Nursing question clearly…"
          className="w-full rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {student ? (submitting ? 'Sending…' : 'Submit Doubt') : 'Sign In to Submit'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {doubts.map((d) => (
          <article
            key={d.id}
            className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {d.studentName} · {d.subjectName} · Sem {d.semesterId} ·{' '}
              <span className={d.status === 'Answered' ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                {d.status}
              </span>
            </p>
            <p className="mt-2 text-sm font-medium text-[#0D2B52] dark:text-white leading-relaxed">
              {d.question}
            </p>
            {d.imageUrl && (
              <img src={d.imageUrl} alt="Attached doubt reference" className="mt-3 max-h-56 rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F]" />
            )}
            {d.adminReply && (
              <div className="mt-4 rounded-xl bg-[#EAF3FF] dark:bg-[#0D2B52] p-4">
                <p className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                  Reply from Study With Prince
                </p>
                <p className="mt-1 text-sm text-[#0D2B52] dark:text-slate-100 leading-relaxed">
                  {d.adminReply}
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export function NotificationsScreen({
  notifications,
  onBack,
}: {
  notifications: NotificationItem[];
  onBack: () => void;
}) {
  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]">
          <ChevronLeft className="w-4 h-4" />
          Home
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          Notifications & Announcements
        </h1>
      </div>
      <div className="space-y-3">
        {notifications.map((n) => (
          <article key={n.id} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5">
            <p className="text-xs text-[#1565C0] dark:text-[#42A5F5] font-medium">
              {n.category} · {new Date(n.createdAt).toLocaleDateString()}
              {n.isPinned ? ' · Pinned' : ''}
            </p>
            <h2 className="mt-1 font-display text-base font-bold text-[#0D2B52] dark:text-white">
              {n.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
              {n.message}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function BookmarksScreen({
  bookmarks,
  onRemove,
  onOpenBookmark,
  onBack,
}: {
  bookmarks: BookmarkEntry[];
  onRemove: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onOpenBookmark: (entry: BookmarkEntry) => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]">
          <ChevronLeft className="w-4 h-4" />
          Home
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          Saved Bookmarks
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Stored locally for instant access even without internet connectivity.
        </p>
      </div>
      {bookmarks.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-10 text-center">
          <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#0D2B52] dark:text-white">No bookmarks saved yet</p>
          <p className="text-xs text-slate-500 mt-1">Tap the bookmark icon on any note, VVI question, or PYQ paper.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bm) => (
            <div key={bm.key} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 flex items-center justify-between gap-4">
              <button onClick={() => onOpenBookmark(bm)} className="text-left flex-1 min-w-0">
                <p className="text-xs text-[#1565C0] dark:text-[#42A5F5] uppercase font-semibold">
                  {bm.itemType} · Sem {bm.semesterId}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#0D2B52] dark:text-white truncate">
                  {bm.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{bm.subtitle}</p>
              </button>
              <button
                onClick={() => onRemove(bm)}
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-red-600 flex items-center justify-center"
                aria-label="Remove bookmark"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DownloadsScreen({
  downloads,
  onOpenDownload,
  onRemove,
  onBack,
}: {
  downloads: OfflineDownload[];
  onOpenDownload: (item: OfflineDownload) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]">
          <ChevronLeft className="w-4 h-4" />
          Profile
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          Offline Downloads
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Saved on this device for uninterrupted offline revision.
        </p>
      </div>
      {downloads.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-10 text-center">
          <Download className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#0D2B52] dark:text-white">No offline files yet</p>
          <p className="text-xs text-slate-500 mt-1">Use the Save button on any note or PYQ paper to read offline.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {downloads.map((item) => (
            <div key={item.id} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 flex items-center justify-between gap-4">
              <button onClick={() => onOpenDownload(item)} className="text-left flex-1 min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.itemType.toUpperCase()} · Semester {item.semesterId} · {item.sizeLabel}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#0D2B52] dark:text-white truncate">{item.title}</p>
              </button>
              <button
                onClick={() => onRemove(item.id)}
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-red-600 flex items-center justify-center"
                aria-label="Delete download"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PrivacyPolicyScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10 animate-fade-up">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] min-h-[36px]">
        <ChevronLeft className="w-4 h-4" />
        Back
      </button>
      <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-[#1565C0] dark:text-[#42A5F5]">
          <ShieldCheck className="w-5 h-5" />
          <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
            Privacy Policy & Terms
          </h1>
        </div>
        <p className="text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
          Study With Prince collects only essential student information (Full Name, Mobile Number, optional College Name, and Semester) to maintain your profile, bookmarks, quiz progress, and verified Premium Membership.
        </p>
        <p className="text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
          Student and Admin passwords are hashed server-side using salted scrypt cryptography. Payment verification and Premium activation occur strictly on the server—never on client success screens alone.
        </p>
        <p className="text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
          Sample syllabus entries, practice papers, and demo notes are clearly labeled. You can permanently delete your account and associated doubts/history anytime from your Profile screen.
        </p>
      </div>
    </div>
  );
}
