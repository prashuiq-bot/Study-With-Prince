import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  Download,
  FileDown,
  GitBranch,
  Lightbulb,
  Minus,
  PenTool,
  Plus,
  Search,
  Sparkles,
  Type,
} from 'lucide-react';
import { downloadHandwrittenNotePdf, formatHandwrittenNoteText } from '../lib/pdfGenerator.ts';
import { HANDWRITTEN_NOTES, type HandwrittenNote } from '../shared/handwrittenAndTipsData.ts';
import type { BookmarkEntry, UploadedFileItem } from '../shared/types.ts';
import { HandwrittenDiagram, VerticalFlowchart } from './HandwrittenDiagrams.tsx';
import { UploadedFilesList } from './UploadedFilesSection.tsx';

interface HandwrittenNotesScreenProps {
  bookmarks: BookmarkEntry[];
  uploadedFiles?: UploadedFileItem[];
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onSaveOffline: (payload: {
    id: string;
    itemType: 'note';
    title: string;
    subtitle: string;
    semesterId: number;
    content: string;
    sizeLabel: string;
  }) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export function HandwrittenNotesScreen({
  bookmarks,
  uploadedFiles = [],
  onToggleBookmark,
  onSaveOffline,
  onToast,
  onBack,
}: HandwrittenNotesScreenProps) {
  const [query, setQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<number | 'all'>('all');
  const [activeNote, setActiveNote] = useState<HandwrittenNote | null>(null);
  const [useHandFont, setUseHandFont] = useState(true);
  const [fontSize, setFontSize] = useState(17);

  const semesterOptions = useMemo(() => {
    const unique = Array.from(new Set(HANDWRITTEN_NOTES.map((n) => n.semesterId))).sort((a, b) => a - b);
    return unique;
  }, []);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HANDWRITTEN_NOTES.filter((note) => {
      if (semesterFilter !== 'all' && note.semesterId !== semesterFilter) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.subject.toLowerCase().includes(q) ||
        note.summary.toLowerCase().includes(q) ||
        note.unit.toLowerCase().includes(q)
      );
    });
  }, [query, semesterFilter]);

  const handleDownloadPdf = (note: HandwrittenNote) => {
    try {
      const fileName = downloadHandwrittenNotePdf(note);
      onToast(`Downloaded PDF: ${fileName}`);
    } catch {
      onToast('Could not generate PDF on this browser. Try Save Offline.');
    }
  };

  const handleSaveOffline = (note: HandwrittenNote) => {
    onSaveOffline({
      id: `hw:${note.id}`,
      itemType: 'note',
      title: note.title,
      subtitle: `Handwritten Notes · Semester ${note.semesterId} · ${note.subject}`,
      semesterId: note.semesterId,
      content: formatHandwrittenNoteText(note),
      sizeLabel: note.pdfSizeEstimate,
    });
  };

  if (activeNote) {
    const bmKey = `note:${activeNote.id}`;
    const isBookmarked = bookmarks.some((b) => b.key === bmKey);

    return (
      <div className="space-y-4 pb-10 animate-fade-up overflow-x-hidden">
        {/* Compact Reader Toolbar */}
        <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-3 flex flex-wrap items-center justify-between gap-2.5">
          <button
            onClick={() => setActiveNote(null)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#0D2B52] dark:text-slate-100 hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C]"
          >
            <ChevronLeft className="w-4 h-4" />
            All Handwritten Notes
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setUseHandFont((v) => !v)}
              className="min-h-[40px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold text-[#0D2B52] dark:text-blue-100 hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C] inline-flex items-center gap-1.5"
              aria-label="Toggle handwritten or clean font"
            >
              {useHandFont ? <Type className="w-3.5 h-3.5" /> : <PenTool className="w-3.5 h-3.5" />}
              {useHandFont ? 'Clean Font' : 'Handwritten'}
            </button>

            <div className="inline-flex items-center rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-[#F4F8FE] dark:bg-[#132B4C]">
              <button
                onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-600 dark:text-blue-100"
                aria-label="Decrease text size"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono px-1 text-[#0D2B52] dark:text-blue-100 tabular-nums">
                {fontSize}
              </span>
              <button
                onClick={() => setFontSize((s) => Math.min(23, s + 1))}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-600 dark:text-blue-100"
                aria-label="Increase text size"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() =>
                onToggleBookmark({
                  key: bmKey,
                  itemType: 'note',
                  itemId: activeNote.id,
                  title: activeNote.title,
                  subtitle: `Handwritten · ${activeNote.subject}`,
                  semesterId: activeNote.semesterId,
                })
              }
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center text-[#1565C0] dark:text-[#42A5F5]"
              aria-label="Bookmark handwritten note"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => handleSaveOffline(activeNote)}
              className="min-h-[40px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold text-[#0D2B52] dark:text-blue-100 hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C] inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Save Offline
            </button>

            <button
              onClick={() => handleDownloadPdf(activeNote)}
              className="min-h-[40px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileDown className="w-4 h-4" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Notebook Reading Sheet */}
        <article className="max-w-4xl mx-auto rounded-3xl border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden notebook-sheet">
          {/* Notebook Banner */}
          <div className="blue-hero-surface px-5 sm:px-8 py-6 text-white">
            <p className="text-xs font-medium text-[#90CAF9]">
              Semester {activeNote.semesterId} · {activeNote.subject} · {activeNote.examWeight}
            </p>
            <h1
              className={`mt-1.5 text-2xl sm:text-3xl font-bold leading-tight ${
                useHandFont ? 'font-hand tracking-wide' : 'font-display tracking-tight'
              }`}
            >
              {activeNote.title}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-blue-100/90 max-w-2xl leading-relaxed">
              {activeNote.summary}
            </p>
          </div>

          <div className="px-5 sm:pl-14 sm:pr-8 py-6 space-y-6">
            {/* Note Sections */}
            {activeNote.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1 border-b border-[#1565C0]/20 dark:border-[#4F94DC]/25">
                  <h2
                    className={`font-bold text-[#0D2B52] dark:text-[#EAF3FF] ${
                      useHandFont ? 'font-hand text-xl sm:text-2xl' : 'font-display text-lg'
                    }`}
                  >
                    {sec.heading}
                  </h2>
                  <span className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                    {sec.tag}
                  </span>
                </div>
                <ul
                  className={`space-y-2 text-[#1E3A5F] dark:text-blue-100/95 leading-[32px] ${
                    useHandFont ? 'font-hand' : 'font-sans'
                  }`}
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {sec.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span className="mt-3 w-1.5 h-1.5 rounded-full bg-[#1565C0] dark:bg-[#42A5F5] shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                {sec.highlight && (
                  <div className="rounded-2xl bg-amber-50/95 dark:bg-amber-950/40 border border-amber-500/35 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
                    <span className="font-display font-bold">Key Exam Fact: </span>
                    <span className={useHandFont ? 'font-hand text-base' : ''}>{sec.highlight}</span>
                  </div>
                )}
              </section>
            ))}

            {/* Interactive Diagram & Flowchart Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5]" />
                    Interactive Diagram
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Tap nodes
                  </span>
                </div>
                <HandwrittenDiagram kind={activeNote.diagramType} />
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {activeNote.diagramCaption}
                </p>
              </div>

              <VerticalFlowchart title={activeNote.flowchartTitle} steps={activeNote.flowchartSteps} />
            </div>

            {/* Mnemonic & Pearls Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] border border-[#1565C0]/30 p-4 sm:p-5">
                <p className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                  Memory Mnemonic · {activeNote.mnemonic.title}
                </p>
                <div className="mt-1 font-display text-2xl font-extrabold tracking-wider text-[#0D2B52] dark:text-white">
                  {activeNote.mnemonic.code}
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-[#0D2B52] dark:text-blue-100">
                  {activeNote.mnemonic.breakdown.map((row) => (
                    <li key={`${row.letter}-${row.meaning}`} className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-[#1565C0] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {row.letter}
                      </span>
                      <span className={useHandFont ? 'font-hand text-base leading-snug' : 'leading-snug'}>
                        {row.meaning}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 sm:p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-[#0D2B52] dark:text-white inline-flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  Clinical Pearls &amp; Exam Tips
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-blue-100/90">
                  {activeNote.clinicalPearls.map((p) => (
                    <li key={p} className="leading-relaxed">• {p}</li>
                  ))}
                  {activeNote.examTips.map((t) => (
                    <li key={t} className="text-[#1565C0] dark:text-[#90CAF9] font-medium leading-relaxed">
                      ★ {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Download Bar */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#D6E6F9] dark:border-[#1E3A5F]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes full ruled notes, vector flowchart, mnemonic box &amp; exam tips ({activeNote.pdfSizeEstimate}).
              </p>
              <button
                onClick={() => handleDownloadPdf(activeNote)}
                className="min-h-[48px] px-5 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0"
              >
                <Download className="w-4 h-4" />
                Download Printable PDF
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-10 animate-fade-up overflow-x-hidden">
      {/* Header Banner */}
      <div className="rounded-3xl blue-hero-surface p-5 sm:p-7 text-white relative overflow-hidden">
        <PenTool
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-4 w-32 h-32 text-white/10 rotate-[-12deg]"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <button
            onClick={onBack}
            className="self-start inline-flex items-center gap-1 text-xs font-semibold text-blue-100 hover:text-white min-h-[36px]"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div>
            <p className="text-xs font-semibold text-[#90CAF9]">
              B.Sc. Nursing · Visual Revision Library
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Handwritten Notes &amp; Flowcharts
            </h1>
            <p className="mt-1.5 text-sm text-blue-100/90 max-w-2xl">
              Easy-to-read ruled notes with interactive labelled diagrams, exam flowcharts, mnemonics, and one-tap downloadable PDFs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-blue-100/90">
            <span>{HANDWRITTEN_NOTES.length} high-yield topics</span>
            <span aria-hidden="true">·</span>
            <span>Interactive SVG diagrams</span>
            <span aria-hidden="true">·</span>
            <span>Real offline PDF download</span>
          </div>
        </div>
      </div>

      {/* Search & Semester Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#1565C0] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search heart, nephron, ADPIE, shock, vaccines…"
            className="w-full min-h-[46px] rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] pl-11 pr-4 text-sm text-[#0D2B52] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F94DC]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setSemesterFilter('all')}
            className={`min-h-[44px] px-4 rounded-2xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all border ${
              semesterFilter === 'all'
                ? 'bg-[#1565C0] text-white border-[#0D47A1] blue-active-glow'
                : 'bg-white dark:bg-[#0D1F38] text-slate-700 dark:text-blue-100 border-[#D6E6F9] dark:border-[#1E3A5F]'
            }`}
          >
            All Semesters
          </button>
          {semesterOptions.map((sem) => (
            <button
              key={sem}
              onClick={() => setSemesterFilter(sem)}
              className={`min-h-[44px] px-4 rounded-2xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all border ${
                semesterFilter === sem
                  ? 'bg-[#1565C0] text-white border-[#0D47A1] blue-active-glow'
                  : 'bg-white dark:bg-[#0D1F38] text-slate-700 dark:text-blue-100 border-[#D6E6F9] dark:border-[#1E3A5F]'
              }`}
            >
              Sem {sem}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-10 text-center">
          <p className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
            No handwritten notes matched your search.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Try clearing the filter or searching another nursing topic.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => {
            const bmKey = `note:${note.id}`;
            const saved = bookmarks.some((b) => b.key === bmKey);
            return (
              <div
                key={note.id}
                className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 flex flex-col justify-between gap-4 blue-soft-hover"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-[#1565C0] dark:text-[#42A5F5] font-semibold">
                      Sem {note.semesterId} · {note.subject}
                    </div>
                    <button
                      onClick={() =>
                        onToggleBookmark({
                          key: bmKey,
                          itemType: 'note',
                          itemId: note.id,
                          title: note.title,
                          subtitle: `Handwritten · ${note.subject}`,
                          semesterId: note.semesterId,
                        })
                      }
                      aria-label={`Bookmark ${note.title}`}
                      className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-[#1565C0] dark:text-[#42A5F5] hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C] shrink-0"
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <button
                    onClick={() => setActiveNote(note)}
                    className="text-left block w-full"
                  >
                    <h2 className="font-hand text-2xl font-bold text-[#0D2B52] dark:text-white leading-snug hover:text-[#1565C0] dark:hover:text-[#42A5F5] transition-colors">
                      {note.title}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {note.summary}
                    </p>
                  </button>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <GitBranch className="w-3.5 h-3.5 text-[#1565C0] dark:text-[#42A5F5]" />
                      Diagram + Flowchart
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{note.examWeight}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{note.readMinutes} min read</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#D6E6F9]/80 dark:border-[#1E3A5F]">
                  <button
                    onClick={() => setActiveNote(note)}
                    className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    Read Notes
                  </button>
                  <button
                    onClick={() => handleDownloadPdf(note)}
                    className="min-h-[44px] px-4 rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] hover:bg-[#D6E6F9] dark:hover:bg-[#1B3A63] text-[#0D2B52] dark:text-blue-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <UploadedFilesList
        files={uploadedFiles}
        title="Uploaded Handwritten Notes & PDFs"
        subtitle="Additional scanned notes, diagrams, and PDFs uploaded by Admin."
      />
    </div>
  );
}
