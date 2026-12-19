import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Download,
  FileQuestion,
  Lock,
  Search,
} from 'lucide-react';
import type {
  BookmarkEntry,
  PyqPaper,
  Semester,
  UploadedFileItem,
  VviCategory,
  VviQuestion,
} from '../shared/types.ts';
import { UploadedFilesList } from './UploadedFilesSection.tsx';

const VVI_CATEGORIES: Array<'All' | VviCategory> = [
  'All',
  'Long Answer',
  'Short Answer',
  'Very Short Answer',
  'Expected',
  'Definition',
  'Diagram',
  'MCQ',
];

export function VviQuestionsScreen({
  semesters,
  questions,
  isPremiumUser,
  bookmarks,
  uploadedFiles = [],
  initialQuery = '',
  onToggleBookmark,
  onUpgrade,
  onBack,
}: {
  semesters: Semester[];
  questions: VviQuestion[];
  isPremiumUser: boolean;
  bookmarks: BookmarkEntry[];
  uploadedFiles?: UploadedFileItem[];
  initialQuery?: string;
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onUpgrade: () => void;
  onBack: () => void;
}) {
  const [semFilter, setSemFilter] = useState(0);
  const [category, setCategory] = useState<'All' | VviCategory>('All');
  const [onlyImportant, setOnlyImportant] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [expandedId, setExpandedId] = useState<string | null>(questions[0]?.id || null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (semFilter !== 0 && item.semesterId !== semFilter) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (onlyImportant && !item.isImportant) return false;
      if (q && !`${item.title} ${item.answer} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [questions, semFilter, category, onlyImportant, query]);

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
          VVI Questions Bank
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Important long, short, definition, and expected nursing exam questions with structured model answers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search VVI questions or keywords…"
            className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] pl-10 pr-3.5 text-sm text-[#0D2B52] dark:text-slate-100"
          />
        </div>
        <select
          value={semFilter}
          onChange={(e) => setSemFilter(Number(e.target.value))}
          className="md:col-span-3 min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] px-3.5 text-sm text-[#0D2B52] dark:text-slate-100"
        >
          <option value={0}>All Semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => setOnlyImportant((v) => !v)}
          className={`md:col-span-3 min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
            onlyImportant
              ? 'bg-[#1565C0] text-white'
              : 'bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] text-[#0D2B52] dark:text-zinc-200'
          }`}
        >
          {onlyImportant ? 'Showing Most Important' : 'Filter Most Important'}
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {VVI_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              category === cat
                ? 'bg-[#0D2B52] text-white dark:bg-[#1565C0]'
                : 'bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] text-slate-600 dark:text-blue-100/90'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((q) => {
          const isOpen = expandedId === q.id;
          const locked = q.isPremium && !isPremiumUser;
          const bmKey = `vvi:${q.id}`;
          const saved = bookmarks.some((b) => b.key === bmKey);
          return (
            <div
              key={q.id}
              className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden"
            >
              <div className="p-5 flex items-start justify-between gap-3">
                <button
                  onClick={() => setExpandedId(isOpen ? null : q.id)}
                  className="text-left flex-1 min-w-0"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Semester {q.semesterId} · {q.category} · {q.marks} Marks
                    {q.isImportant ? ' · Important' : ''}
                    {q.isPremium ? ' · Premium' : ''}
                    {q.isSample ? ' · Sample' : ''}
                  </p>
                  <h2 className="mt-1.5 font-display text-base font-semibold text-[#0D2B52] dark:text-white leading-snug">
                    {q.title}
                  </h2>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      onToggleBookmark({
                        key: bmKey,
                        itemType: 'vvi',
                        itemId: q.id,
                        title: q.title,
                        subtitle: `${q.category} · ${q.marks} Marks`,
                        semesterId: q.semesterId,
                      })
                    }
                    className={`min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center ${
                      saved ? 'text-[#1565C0] dark:text-[#42A5F5]' : 'text-slate-400 hover:text-[#1565C0]'
                    }`}
                    aria-label="Bookmark question"
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => setExpandedId(isOpen ? null : q.id)}
                    className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-400"
                    aria-label={isOpen ? 'Collapse answer' : 'Expand answer'}
                  >
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="px-5 pb-5 pt-2 border-t border-blue-100/80 dark:border-[#1E3A5F] bg-[#F4F8FE]/60 dark:bg-[#0A192D]/40">
                  {locked ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-blue-100/90">
                        <Lock className="w-4 h-4 text-[#42A5F5] shrink-0" />
                        <span>Model answer unlocked with Premium Membership.</span>
                      </div>
                      <button
                        onClick={onUpgrade}
                        className="min-h-[40px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        View Premium Plans
                      </button>
                    </div>
                  ) : (
                    <div className="text-sm text-[#0D2B52] dark:text-zinc-200 leading-relaxed whitespace-pre-line max-w-3xl">
                      {q.answer}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-10 text-center text-sm text-slate-500">
            No VVI questions match your current filters.
          </div>
        )}
      </div>

      <UploadedFilesList
        files={uploadedFiles}
        title="Uploaded Important Questions & Model Papers"
        subtitle="Additional VVI PDFs, DOC sets, and exam sheets uploaded by Admin."
      />
    </div>
  );
}

export function PyqLibraryScreen({
  semesters,
  papers,
  bookmarks,
  onToggleBookmark,
  onOpenPaper,
  onSavePaperOffline,
  onBack,
}: {
  semesters: Semester[];
  papers: PyqPaper[];
  bookmarks: BookmarkEntry[];
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onOpenPaper: (paper: PyqPaper) => void;
  onSavePaperOffline: (paper: PyqPaper) => void;
  onBack: () => void;
}) {
  const [semFilter, setSemFilter] = useState(0);
  const [yearFilter, setYearFilter] = useState(0);
  const [query, setQuery] = useState('');

  const years = useMemo(
    () => Array.from(new Set(papers.map((p) => p.year))).sort((a, b) => b - a),
    [papers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return papers.filter((p) => {
      if (semFilter !== 0 && p.semesterId !== semFilter) return false;
      if (yearFilter !== 0 && p.year !== yearFilter) return false;
      if (q && !`${p.title} ${p.university} ${p.repeatedTopics.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [papers, semFilter, yearFilter, query]);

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
          Previous Year Questions (PYQ)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Unofficial sample practice papers are clearly labeled below. Admin can upload verified university papers anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search university, subject, or repeated topic…"
            className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] pl-10 pr-3.5 text-sm text-[#0D2B52] dark:text-slate-100"
          />
        </div>
        <select
          value={semFilter}
          onChange={(e) => setSemFilter(Number(e.target.value))}
          className="md:col-span-3 min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] px-3.5 text-sm text-[#0D2B52] dark:text-slate-100"
        >
          <option value={0}>All Semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(Number(e.target.value))}
          className="md:col-span-3 min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] px-3.5 text-sm text-[#0D2B52] dark:text-slate-100 tabular-nums"
        >
          <option value={0}>All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((paper) => {
          const bmKey = `pyq:${paper.id}`;
          const saved = bookmarks.some((b) => b.key === bmKey);
          return (
            <article
              key={paper.id}
              className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Semester {paper.semesterId} · {paper.year} ·{' '}
                    <span
                      className={
                        paper.paperType === 'Verified Official'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-amber-700 dark:text-amber-400 font-semibold'
                      }
                    >
                      {paper.paperType}
                    </span>
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                    {paper.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {paper.university}
                  </p>
                </div>
                <button
                  onClick={() =>
                    onToggleBookmark({
                      key: bmKey,
                      itemType: 'pyq',
                      itemId: paper.id,
                      title: paper.title,
                      subtitle: `${paper.year} · ${paper.paperType}`,
                      semesterId: paper.semesterId,
                    })
                  }
                  className={`min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center ${
                    saved ? 'text-[#1565C0] dark:text-[#42A5F5]' : 'text-slate-400 hover:text-[#1565C0]'
                  }`}
                  aria-label="Save paper"
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                </button>
              </div>

              {paper.repeatedTopics.length > 0 && (
                <p className="mt-3 text-xs text-slate-600 dark:text-blue-100/90">
                  Repeated topics: {paper.repeatedTopics.join(' · ')}
                </p>
              )}

              <div className="mt-4 pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={() => onSavePaperOffline(paper)}
                  className="min-h-[40px] px-4 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold text-[#0D2B52] dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-[#132B4C] inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Offline
                </button>
                <button
                  onClick={() => onOpenPaper(paper)}
                  className="min-h-[40px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <FileQuestion className="w-3.5 h-3.5" />
                  Open Paper
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
