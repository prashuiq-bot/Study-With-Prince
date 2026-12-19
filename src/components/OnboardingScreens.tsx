import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { apiFetch, setStudentToken } from '../lib/api.ts';
import type { AppScreen, AppSettings, Semester, StudentProfile } from '../shared/types.ts';
import { BrandEmblem, SafeImage } from './BrandMark.tsx';

export function SplashScreen({
  settings,
  onDone,
}: {
  settings: AppSettings;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1500);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#071426] px-6 text-[#F4F4F6] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_22%,rgba(26,86,153,0.38),transparent_48%),radial-gradient(circle_at_75%_80%,rgba(79,148,220,0.22),transparent_52%)]" />
      <div className="relative z-10 flex flex-col items-center text-center animate-scale-in">
        <div className="mb-6 rounded-3xl bg-[#0D2B52]/90 p-4 border border-[#1565C0]/45 blue-card-glow">
          <BrandEmblem size={64} />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          {settings.appName}
        </h1>
        <p className="mt-2 max-w-xs text-sm sm:text-base text-[#42A5F5]">
          {settings.tagline}
        </p>
        <div className="mt-10 h-1 w-36 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-[#1565C0]" />
        </div>
      </div>
      <p className="absolute bottom-8 text-xs tracking-wide text-slate-500">
        Exclusively for B.Sc. Nursing Students · Founded by {settings.founder}
      </p>
    </div>
  );
}

export function WelcomeScreen({
  settings,
  onNavigate,
  onExploreGuest,
}: {
  settings: AppSettings;
  onNavigate: (screen: AppScreen) => void;
  onExploreGuest: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#F4F8FE] dark:bg-[#071426] flex flex-col relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(26,86,153,0.18),transparent_68%)] dark:opacity-100 opacity-55" />

      <header className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between gap-8 px-6 py-5">
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandEmblem size={32} />
          <span className="font-display text-lg font-bold tracking-tight text-[#0D2B52] dark:text-[#F4F4F6] whitespace-nowrap">
            {settings.appName}
          </span>
        </div>
        <button
          onClick={() => onNavigate('admin-login')}
          className="text-sm font-medium text-slate-600 hover:text-[#1565C0] dark:text-slate-400 dark:hover:text-[#42A5F5] transition-colors whitespace-nowrap shrink-0 min-h-[44px] px-2"
        >
          Admin Portal
        </button>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-6 pb-12 pt-6 lg:pt-12 flex flex-col gap-8">
        {/* Main Welcome Section: only bold centered WELCOME ASPIRANT */}
        <section className="text-center animate-fade-up pt-2 sm:pt-4">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0D2B52] dark:text-white leading-[1.08] uppercase">
            WELCOME ASPIRANT
          </h1>
        </section>

        {/* First & Most Prominent Clickable Section: Study Material (Dim Red #762F3A highlight only) */}
        <section className="w-full max-w-2xl mx-auto animate-fade-up">
          <button
            onClick={onExploreGuest}
            className="group w-full rounded-3xl bg-gradient-to-r from-[#5E242D] via-[#762F3A] to-[#8C3B47] px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between gap-4 text-left text-white border border-[#9E4956]/60 shadow-[0_14px_34px_-10px_rgba(118,47,58,0.55),0_0_24px_-6px_rgba(118,47,58,0.42)] hover:shadow-[0_18px_40px_-8px_rgba(118,47,58,0.68),0_0_32px_-4px_rgba(140,59,71,0.52)] hover:-translate-y-0.5 active:scale-[0.985] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center gap-4 min-w-0">
              <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </span>
              <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Study Material
              </span>
            </div>
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#762F3A] flex items-center justify-center shrink-0 shadow-sm group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-5 h-5" />
            </span>
          </button>
        </section>

        {/* Account Actions & Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mt-1">
          <div className="lg:col-span-6 flex flex-col justify-center items-center lg:items-start animate-fade-up">
            <div className="w-full max-w-md lg:max-w-none flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onNavigate('register')}
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap flex-1 sm:flex-initial"
              >
                Create Student Account
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('login')}
                className="min-h-[48px] px-6 py-3 rounded-2xl border border-blue-200 dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] text-[#0D2B52] dark:text-[#F4F4F6] hover:border-[#1565C0]/60 font-semibold text-sm transition-colors whitespace-nowrap flex-1 sm:flex-initial"
              >
                Student Login
              </button>
            </div>

            <div className="w-full mt-8 pt-6 border-t border-[#D6E6F9] dark:border-[#1E3A5F] grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white tabular-nums">
                  8
                </div>
                <div className="text-xs text-slate-500">Semesters</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white tabular-nums">
                  100%
                </div>
                <div className="text-xs text-slate-500">Offline Ready</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white">
                  INC
                </div>
                <div className="text-xs text-slate-500">Aligned Structure</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <div className="relative w-full min-h-[260px] sm:min-h-[300px] lg:min-h-[340px] rounded-3xl overflow-hidden bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] blue-card-glow">
              <SafeImage
                src="/src/assets/images/hero_nursing_study_1797686563247.jpg"
                alt="B.Sc. Nursing textbooks, stethoscope, and neat study notes on a bright desk"
                fallbackTitle="Study With Prince — Nursing Study Hub"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#0D2B52]/40 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs font-medium text-[#42A5F5]">
                    Curated by {settings.founder} · B.Sc. Nursing Companion
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold leading-snug">
                    Notes, VVI Answers, Quizzes & Anatomy Diagrams in one calm workspace.
                  </p>
                </div>
                <button
                  onClick={onExploreGuest}
                  aria-label="Open study workspace"
                  className="w-11 h-11 rounded-full bg-white text-[#0D2B52] flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function normalizeMobileInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function RegisterScreen({
  semesters,
  onSuccess,
  onNavigate,
}: {
  semesters: Semester[];
  onSuccess: (student: StudentProfile) => void;
  onNavigate: (screen: AppScreen) => void;
}) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [college, setCollege] = useState('');
  const [semesterId, setSemesterId] = useState(1);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 220_000) {
      setError('Please pick a profile photo smaller than 220 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = normalizeMobileInput(mobile);
    if (!/^\d{10}$/.test(digits)) {
      setError('Please enter a valid 10-digit mobile number (numbers only, no dashes or extra digits).');
      return;
    }
    if (!consent) {
      setError('Please accept the privacy policy and terms to register.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; student: StudentProfile }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobile: digits,
          college: college.trim(),
          semesterId,
          password,
          photoUrl,
          consentAccepted: consent,
        }),
      });
      setStudentToken(res.token);
      onSuccess(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F8FE] dark:bg-[#071426] flex flex-col">
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-5 py-6">
        <button
          onClick={() => onNavigate('welcome')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#42A5F5] min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="mt-2 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 sm:p-8 animate-fade-up overflow-hidden">
          <div className="flex items-center gap-3 mb-6 min-w-0">
            <BrandEmblem size={40} />
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B52] dark:text-white">
                Student Registration
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 break-words">
                Minimal details needed to sync your study profile and bookmarks.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300 break-words">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-4 pb-2">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#0D2B52] border border-[#1565C0]/40 flex items-center justify-center shrink-0 text-[#42A5F5] font-display text-xl font-bold">
                {photoUrl ? (
                  <img src={photoUrl} alt="Profile preview" className="w-full h-full object-cover" />
                ) : (
                  (fullName.trim()[0] || 'S').toUpperCase()
                )}
              </div>
              <label className="cursor-pointer inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-[#F4F8FE] dark:bg-[#132B4C] text-xs font-medium text-[#0D2B52] dark:text-zinc-200 hover:border-[#1565C0]/60 transition-colors">
                <Upload className="w-4 h-4 text-[#42A5F5]" />
                Upload Photo (Optional)
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhoto} />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Priya Sharma"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] px-3.5 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={15}
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] px-3.5 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  College Name (Optional)
                </label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Your Nursing College"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] px-3.5 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Current Semester *
                </label>
                <select
                  value={semesterId}
                  onChange={(e) => setSemesterId(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] px-3.5 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                >
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Create Password * (min. 6 characters)
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a secure password"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] pl-3.5 pr-11 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-3 pt-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-zinc-500 accent-[#1565C0]"
              />
              <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="text-[#1565C0] dark:text-[#42A5F5] font-medium hover:underline"
                >
                  Privacy Policy & Terms
                </button>
                . My profile data is used strictly for learning progress, bookmarks, and membership verification, and I can delete my account anytime.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow disabled:opacity-60 text-white font-semibold text-sm transition-all mt-2 inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account…
                </>
              ) : (
                'Complete Registration'
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
            <span>Already registered?</span>
            <button
              onClick={() => onNavigate('login')}
              className="font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:underline"
            >
              Log in here
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-blue-100/80 dark:border-[#1E3A5F] flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#42A5F5] shrink-0" />
            <span>Passwords are salted and hashed server-side using scrypt.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LoginScreen({
  onSuccess,
  onNavigate,
}: {
  onSuccess: (student: StudentProfile) => void;
  onNavigate: (screen: AppScreen) => void;
}) {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = normalizeMobileInput(mobile);
    if (!/^\d{10}$/.test(digits)) {
      setError('Please enter your valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; student: StudentProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ mobile: digits, password }),
      });
      setStudentToken(res.token);
      onSuccess(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F8FE] dark:bg-[#071426] flex flex-col">
      <div className="w-full max-w-md mx-auto px-4 sm:px-5 py-8">
        <button
          onClick={() => onNavigate('welcome')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#42A5F5] min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="mt-2 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 sm:p-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-6">
            <BrandEmblem size={40} />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
                Welcome Back
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Sign in to continue studying.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={15}
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit registered mobile"
                className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] px-3.5 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0A192D] pl-3.5 pr-11 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-[#1565C0] dark:hover:text-[#42A5F5]"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow disabled:opacity-60 text-white font-semibold text-sm transition-all inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
            <span>New student?</span>
            <button
              onClick={() => onNavigate('register')}
              className="font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:underline"
            >
              Create Account
            </button>
          </div>
          <div className="mt-4 pt-4 border-t border-blue-100/80 dark:border-[#1E3A5F] flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#42A5F5]" />
              Secure session token
            </span>
            <button
              onClick={() => onNavigate('admin-login')}
              className="font-medium hover:text-[#42A5F5]"
            >
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
