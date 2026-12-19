import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Box,
  ChevronLeft,
  Copy,
  Download,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Trash2,
  Wand2,
} from 'lucide-react';
import { apiFetch } from '../lib/api.ts';

type DimensionMode = '2d' | '3d';
type AspectMode = '1:1' | '4:3' | '3:4' | '16:9';

interface StyleOption {
  id: string;
  label: string;
  subtitle: string;
}

const STYLES_2D: StyleOption[] = [
  { id: 'flat-medical', label: 'Medical Illustration', subtitle: 'Clean flat textbook art' },
  { id: 'diagram', label: 'Labeled-Style Diagram', subtitle: 'Crisp clinical schematic' },
  { id: 'vector', label: 'Minimal Vector', subtitle: 'Modern sharp shapes' },
  { id: 'watercolor', label: 'Watercolor Art', subtitle: 'Soft hand-painted feel' },
  { id: 'sketch', label: 'Line Sketch', subtitle: 'Fine pencil notebook ink' },
  { id: 'anime', label: 'Cartoon / Anime', subtitle: 'Vibrant 2D cel shading' },
];

const STYLES_3D: StyleOption[] = [
  { id: 'realistic-3d', label: 'Realistic 3D', subtitle: 'Photoreal studio render' },
  { id: 'medical-3d', label: '3D Anatomy Model', subtitle: 'Clean translucent medical' },
  { id: 'pixar-3d', label: 'Stylized 3D', subtitle: 'Smooth rounded character' },
  { id: 'isometric-3d', label: 'Isometric Clay', subtitle: 'Miniature matte diorama' },
  { id: 'glass-3d', label: 'Glassmorphism 3D', subtitle: 'Translucent blue glass' },
  { id: 'cinematic-3d', label: 'Cinematic 3D', subtitle: 'Dramatic volumetric light' },
];

const STARTER_PROMPTS: Record<DimensionMode, string[]> = {
  '2d': [
    'Cross-section of a human heart showing four chambers on a clean white background',
    'Minimal blue stethoscope with medical notebook and ECG pulse line',
    'Human respiratory system lungs and trachea textbook illustration',
    'Modern hospital ward care scene in calm soft watercolor style',
  ],
  '3d': [
    'Realistic glowing human heart anatomical 3D model on a dark blue studio background',
    'Glossy medical blue stethoscope resting on crisp glass surface, studio lighting',
    '3D cutaway model of human brain lobes in soft blue and ivory colors',
    'Miniature isometric modern nursing clinic room with hospital bed and monitor',
  ],
};

interface GeneratedImageRecord {
  id: string;
  imageDataUrl: string;
  mimeType: string;
  prompt: string;
  style: string;
  styleLabel: string;
  dimension: DimensionMode;
  aspect: AspectMode;
  seed: number;
  provider: string;
  createdAt: string;
}

const HISTORY_KEY = 'swp_generated_images_v1';

function loadHistory(): GeneratedImageRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: GeneratedImageRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 6)));
  } catch {
    // Ignore localStorage quota overflow gracefully
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 2)));
    } catch {
      // ignore
    }
  }
}

export function ImageStudioScreen({
  onBack,
  onToast,
}: {
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  const [dimension, setDimension] = useState<DimensionMode>('3d');
  const [styleId, setStyleId] = useState<string>('realistic-3d');
  const [aspect, setAspect] = useState<AspectMode>('1:1');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState('');
  const [current, setCurrent] = useState<GeneratedImageRecord | null>(null);
  const [history, setHistory] = useState<GeneratedImageRecord[]>(() => loadHistory());

  const styles = dimension === '2d' ? STYLES_2D : STYLES_3D;

  useEffect(() => {
    if (!styles.some((s) => s.id === styleId)) {
      setStyleId(styles[0].id);
    }
  }, [dimension, styleId, styles]);

  useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  const handleGenerate = async (overrideSeed?: number) => {
    const cleanPrompt = prompt.trim();
    if (cleanPrompt.length < 3) {
      setError('Please describe the image you want (at least 3 characters).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        imageDataUrl: string;
        mimeType: string;
        prompt: string;
        style: string;
        dimension: DimensionMode;
        aspect: AspectMode;
        seed: number;
        provider: string;
      }>('/api/images/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: cleanPrompt,
          dimension,
          style: styleId,
          aspect,
          seed: overrideSeed,
        }),
      });

      const styleLabel = styles.find((s) => s.id === res.style)?.label || res.style;
      const record: GeneratedImageRecord = {
        id: `img-${Date.now()}`,
        imageDataUrl: res.imageDataUrl,
        mimeType: res.mimeType,
        prompt: res.prompt,
        style: res.style,
        styleLabel,
        dimension: res.dimension,
        aspect: res.aspect,
        seed: res.seed,
        provider: res.provider,
        createdAt: new Date().toISOString(),
      };
      setCurrent(record);
      const nextHistory = [record, ...history.filter((h) => h.id !== record.id)].slice(0, 6);
      setHistory(nextHistory);
      saveHistory(nextHistory);
      onToast(`${res.dimension.toUpperCase()} image generated!`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Free image generation is temporarily busy. Please try again in a few seconds.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (item: GeneratedImageRecord) => {
    const ext = item.mimeType.includes('png') ? 'png' : 'jpg';
    const a = document.createElement('a');
    a.href = item.imageDataUrl;
    a.download = `study-with-prince-${item.dimension}-${item.seed}.${ext}`;
    a.click();
    onToast('Image download started.');
  };

  const handleCopyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast('Prompt copied.');
    } catch {
      onToast('Could not copy prompt.');
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
    onToast('Recent images cleared.');
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-slate-300 min-h-[40px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <span className="px-3 py-1 rounded-full bg-[#EAF3FF] dark:bg-[#0D2B52] border border-blue-200 dark:border-[#1E4976] text-[11px] font-semibold text-[#1565C0] dark:text-[#90CAF9]">
          100% Free · No Subscription
        </span>
      </div>

      {/* Hero Header */}
      <div className="rounded-3xl blue-hero-surface p-6 sm:p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-blue-100 text-xs font-semibold">
            <Wand2 className="w-4 h-4" />
            <span>Study With Prince · Image Studio</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Free 2D & 3D Image Generator
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 max-w-xl">
            Describe any nursing diagram, anatomy visual, study poster, or creative scene and generate real 2D illustrations or realistic 3D renders for free.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-6 space-y-5 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 sm:p-6 shadow-sm">
          {/* 2D / 3D Switch */}
          <div>
            <p className="text-xs font-semibold text-[#0D2B52] dark:text-blue-200 mb-2">
              Image Dimension
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDimension('2d')}
                className={`min-h-[48px] px-4 rounded-2xl border text-sm font-bold inline-flex items-center justify-center gap-2 transition-all ${
                  dimension === '2d'
                    ? 'bg-[#1565C0] border-[#0D47A1] text-white blue-active-glow'
                    : 'bg-[#F4F8FE] dark:bg-[#0A192D] border-[#D6E6F9] dark:border-[#1E3A5F] text-[#0D2B52] dark:text-slate-200'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                2D Styles
              </button>
              <button
                type="button"
                onClick={() => setDimension('3d')}
                className={`min-h-[48px] px-4 rounded-2xl border text-sm font-bold inline-flex items-center justify-center gap-2 transition-all ${
                  dimension === '3d'
                    ? 'bg-[#1565C0] border-[#0D47A1] text-white blue-active-glow'
                    : 'bg-[#F4F8FE] dark:bg-[#0A192D] border-[#D6E6F9] dark:border-[#1E3A5F] text-[#0D2B52] dark:text-slate-200'
                }`}
              >
                <Box className="w-4 h-4" />
                3D Realistic
              </button>
            </div>
          </div>

          {/* Style Picker */}
          <div>
            <p className="text-xs font-semibold text-[#0D2B52] dark:text-blue-200 mb-2">
              Choose {dimension.toUpperCase()} Style
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {styles.map((s) => {
                const active = s.id === styleId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyleId(s.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? 'bg-[#EAF3FF] dark:bg-[#133156] border-[#1565C0] text-[#0D2B52] dark:text-white shadow-sm'
                        : 'bg-white dark:bg-[#0A192D] border-[#D6E6F9] dark:border-[#1E3A5F] text-slate-700 dark:text-slate-300 hover:border-[#1565C0]/50'
                    }`}
                  >
                    <p className="text-xs font-bold leading-snug">{s.label}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {s.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div>
            <p className="text-xs font-semibold text-[#0D2B52] dark:text-blue-200 mb-2">
              Aspect Ratio
            </p>
            <div className="flex flex-wrap gap-2">
              {(['1:1', '4:3', '3:4', '16:9'] as AspectMode[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspect(ratio)}
                  className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
                    aspect === ratio
                      ? 'bg-[#0D2B52] border-[#0D2B52] text-white'
                      : 'bg-[#F4F8FE] dark:bg-[#0A192D] border-[#D6E6F9] dark:border-[#1E3A5F] text-[#0D2B52] dark:text-slate-200'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="swp-img-prompt" className="text-xs font-semibold text-[#0D2B52] dark:text-blue-200">
                Describe Your Image
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {prompt.length}/320
              </span>
            </div>
            <textarea
              id="swp-img-prompt"
              rows={3}
              maxLength={320}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                dimension === '3d'
                  ? 'e.g., Realistic 3D model of a human heart showing valves and aorta on a clean blue studio background'
                  : 'e.g., Clean 2D textbook diagram of a human kidney nephron with clear shapes'
              }
              className="w-full rounded-2xl border border-blue-200 dark:border-[#27466E] bg-[#F4F8FE] dark:bg-[#0A192D] p-3.5 text-sm text-[#0D2B52] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {STARTER_PROMPTS[dimension].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#90CAF9] hover:bg-blue-100 dark:hover:bg-[#1A3B66] transition-colors line-clamp-1 max-w-full"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-2 flex-1">
                <p>{error}</p>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGenerate()}
                  className="font-semibold underline hover:no-underline"
                >
                  Try again now
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate()}
            className="w-full min-h-[50px] px-6 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-70 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating {dimension.toUpperCase()} image… ({elapsedSec}s)
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                Generate Free {dimension.toUpperCase()} Image
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Uses a genuinely free public image-generation tier (Pollinations). If traffic is busy or you hit the per-minute limit, wait a few seconds and retry.
          </p>
        </div>

        {/* Preview Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                Generated Preview
              </h2>
              {current && (
                <span className="text-[11px] font-semibold text-[#1565C0] dark:text-[#90CAF9]">
                  {current.dimension.toUpperCase()} · {current.styleLabel}
                </span>
              )}
            </div>

            <div className="rounded-2xl overflow-hidden bg-[#F4F8FE] dark:bg-[#071426] border border-[#D6E6F9] dark:border-[#1E3A5F] min-h-[300px] sm:min-h-[360px] flex items-center justify-center relative">
              {loading ? (
                <div className="p-8 text-center space-y-3">
                  <Loader2 className="w-9 h-9 text-[#1565C0] animate-spin mx-auto" />
                  <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                    Creating your {dimension.toUpperCase()} image…
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Free-tier generation typically takes 5–20 seconds ({elapsedSec}s elapsed)
                  </p>
                </div>
              ) : current ? (
                <img
                  src={current.imageDataUrl}
                  alt={current.prompt}
                  className="w-full h-auto max-h-[520px] object-contain"
                />
              ) : (
                <div className="p-8 text-center space-y-2.5 max-w-xs">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAF3FF] dark:bg-[#0D2B52] flex items-center justify-center text-[#1565C0] dark:text-[#42A5F5]">
                    <ImageIcon className="w-7 h-7" />
                  </div>
                  <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                    Ready to Create
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pick a 2D or 3D style, type a prompt on the left, and tap Generate to see your real image here.
                  </p>
                </div>
              )}
            </div>

            {current && !loading && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Prompt:</strong> {current.prompt}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(current)}
                    className="min-h-[42px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    Download Image
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGenerate(Math.floor(Math.random() * 1_000_000))}
                    className="min-h-[42px] px-4 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#90CAF9] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    New Variation
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyPrompt(current.prompt)}
                    className="min-h-[42px] px-3.5 rounded-xl border border-blue-200 dark:border-[#27466E] text-xs font-semibold text-[#0D2B52] dark:text-slate-200 inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Prompt
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Local History */}
          {history.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                  Recent Creations ({history.length})
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrent(item)}
                    className={`group rounded-2xl overflow-hidden border bg-[#F4F8FE] dark:bg-[#071426] text-left transition-all ${
                      current?.id === item.id
                        ? 'border-[#1565C0] ring-2 ring-[#1565C0]/30'
                        : 'border-[#D6E6F9] dark:border-[#1E3A5F]'
                    }`}
                  >
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={item.imageDataUrl}
                        alt={item.prompt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="px-2 py-1.5 text-[10px] font-semibold text-[#0D2B52] dark:text-slate-200 truncate">
                      {item.dimension.toUpperCase()} · {item.styleLabel}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
