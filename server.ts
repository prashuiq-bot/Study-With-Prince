import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import express from 'express';
import QRCode from 'qrcode';
import {
  DEFAULT_SETTINGS,
  SEED_DIAGRAMS,
  SEED_DOUBTS,
  SEED_FLASHCARDS,
  SEED_MINDMAPS,
  SEED_NOTIFICATIONS,
  SEED_PYQ_PAPERS,
  SEED_QUIZZES,
  SEED_SEMESTERS,
  SEED_VVI_QUESTIONS,
  SEED_NOTES,
} from './src/shared/seedData.ts';
import type {
  ActivityLog,
  AnatomyModelOverride,
  AppSettings,
  CustomAnatomyQuizQuestion,
  DoubtItem,
  Flashcard,
  MindMap,
  NotificationItem,
  NursingDiagram,
  PaymentTransaction,
  PyqPaper,
  QuizAttempt,
  QuizSet,
  Semester,
  StudentProfile,
  StudyNote,
  VviQuestion,
} from './src/shared/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'swp-store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SANDBOX_PAY_SECRET = crypto.randomBytes(32).toString('hex');

interface StoredStudent extends StudentProfile {
  passwordHash: string;
}

interface DataStore {
  version: number;
  adminAuth: {
    passwordHash: string;
    updatedAt: string;
  } | null;
  settings: AppSettings;
  semesters: Semester[];
  vviQuestions: VviQuestion[];
  pyqPapers: PyqPaper[];
  notes: StudyNote[];
  quizzes: QuizSet[];
  quizAttempts: (QuizAttempt & { studentId: string })[];
  flashcards: Flashcard[];
  diagrams: NursingDiagram[];
  mindMaps: MindMap[];
  notifications: NotificationItem[];
  doubts: DoubtItem[];
  students: StoredStudent[];
  transactions: PaymentTransaction[];
  activityLogs: ActivityLog[];
  anatomyOverrides: AnatomyModelOverride[];
  anatomyQuizQuestions: CustomAnatomyQuizQuestion[];
}

function createInitialStore(): DataStore {
  return {
    version: 1,
    adminAuth: null,
    settings: structuredClone(DEFAULT_SETTINGS),
    semesters: structuredClone(SEED_SEMESTERS),
    vviQuestions: structuredClone(SEED_VVI_QUESTIONS),
    pyqPapers: structuredClone(SEED_PYQ_PAPERS),
    notes: structuredClone(SEED_NOTES),
    quizzes: structuredClone(SEED_QUIZZES),
    quizAttempts: [],
    flashcards: structuredClone(SEED_FLASHCARDS),
    diagrams: structuredClone(SEED_DIAGRAMS),
    mindMaps: structuredClone(SEED_MINDMAPS),
    notifications: structuredClone(SEED_NOTIFICATIONS),
    doubts: structuredClone(SEED_DOUBTS),
    students: [],
    transactions: [],
    activityLogs: [
      {
        id: 'log-init',
        actor: 'System',
        action: 'Initialized',
        target: 'Sample INC B.Sc. Nursing curriculum (Semesters 1–8)',
        timestamp: new Date().toISOString(),
      },
    ],
    anatomyOverrides: [],
    anatomyQuizQuestions: [],
  };
}

function loadStore(): DataStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DataStore>;
      const merged: DataStore = { ...createInitialStore(), ...parsed };
      // Ensure the exact 3 configurable plans (Basic ₹49, Standard ₹69, Advanced ₹99)
      const hasLegacyPlans =
        !Array.isArray(merged.settings?.premiumPlans) ||
        merged.settings.premiumPlans.length !== 3 ||
        merged.settings.premiumPlans.some((p) => p.id === 'plan-semester' || p.id === 'plan-annual' || p.id === 'plan-final-prep');
      if (hasLegacyPlans) {
        merged.settings = {
          ...merged.settings,
          premiumPlans: structuredClone(DEFAULT_SETTINGS.premiumPlans),
        };
        saveStore(merged);
      }
      return merged;
    }
  } catch (err) {
    console.error('Could not load existing datastore, initializing fresh store:', err);
  }
  const fresh = createInitialStore();
  saveStore(fresh);
  return fresh;
}

function saveStore(data: DataStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

const store: DataStore = loadStore();

function logActivity(actor: string, action: string, target: string): void {
  store.activityLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    actor,
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  if (store.activityLogs.length > 200) {
    store.activityLogs = store.activityLogs.slice(0, 200);
  }
}

// ---------- Password Hashing & Timing-Safe Verification ----------

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---------- HMAC Bearer Session Tokens ----------

interface TokenPayload {
  role: 'student' | 'admin';
  sub: string;
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): TokenPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!safeEqualString(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    if (payload.role !== 'student' && payload.role !== 'admin') return null;
    return payload;
  } catch {
    return null;
  }
}

function getCaller(req: express.Request): TokenPayload | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return verifyToken(authHeader.slice(7).trim());
}

function isStudentPremiumActive(student: StoredStudent | undefined): boolean {
  if (!student || !student.isPremium) return false;
  if (!student.premiumExpiresAt) return true;
  return new Date(student.premiumExpiresAt).getTime() > Date.now();
}

function publicStudent(student: StoredStudent): StudentProfile {
  const { passwordHash: _omit, ...profile } = student;
  const active = isStudentPremiumActive(student);
  return {
    ...profile,
    isPremium: active,
  };
}

function isSafeUrl(url: string | undefined): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/png;base64,') || trimmed.startsWith('data:image/jpeg;base64,') || trimmed.startsWith('data:image/webp;base64,')) {
    return trimmed.length <= 350_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

// ---------- In-Memory Auth Rate Limiter ----------

const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: express.Request, res: express.Response, next: express.NextFunction): void {
  const ip = req.ip || 'local';
  const now = Date.now();
  const bucket = rateBucket.get(ip);
  if (!bucket || bucket.resetAt < now) {
    rateBucket.set(ip, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (bucket.count >= 25) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    return;
  }
  bucket.count += 1;
  next();
}

// ---------- Express App Setup ----------

interface RawBodyRequest extends express.Request {
  rawBody?: string;
}

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = new Set<string>([
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  ...(process.env.APP_URL ? [process.env.APP_URL.trim().replace(/\/+$/, '')] : []),
  ...(process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean)
    : []),
]);

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use(
  express.json({
    limit: '2mb',
    verify: (req: RawBodyRequest, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);

function buildUpiIntentUri(params: {
  vpa: string;
  merchantName: string;
  orderId: string;
  amountInr: number;
  planName: string;
}): string {
  const qs = new URLSearchParams({
    pa: params.vpa,
    pn: params.merchantName,
    tr: params.orderId,
    am: params.amountInr.toFixed(2),
    cu: 'INR',
    tn: `${params.planName} - Study With Prince`,
  });
  return `upi://pay?${qs.toString()}`;
}

function activateStudentPremium(
  student: StoredStudent | undefined,
  tx: PaymentTransaction,
  durationDays: number
): string {
  const nowIso = new Date().toISOString();
  const baseTime =
    student?.premiumExpiresAt && new Date(student.premiumExpiresAt).getTime() > Date.now()
      ? new Date(student.premiumExpiresAt).getTime()
      : Date.now();
  const expiresAt = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000).toISOString();
  tx.purchasedAt = nowIso;
  tx.verifiedAt = nowIso;
  tx.expiresAt = expiresAt;
  if (student) {
    student.isPremium = true;
    student.premiumPlanId = tx.planId;
    student.premiumPlanName = tx.planName;
    student.premiumPurchasedAt = nowIso;
    student.premiumExpiresAt = expiresAt;
  }
  return expiresAt;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: store.settings.appName });
});

// Public bootstrap payload (gates premium body content server-side!)
app.get('/api/bootstrap', (req, res) => {
  const caller = getCaller(req);
  let hasPremiumAccess = caller?.role === 'admin';
  if (caller?.role === 'student') {
    const s = store.students.find((st) => st.id === caller.sub);
    hasPremiumAccess = isStudentPremiumActive(s);
  }

  const gatedNotes = store.notes.map((n) => {
    if (n.isPremium && !hasPremiumAccess) {
      return {
        ...n,
        body: 'Unlock Study With Prince Premium Membership to read this full handwritten/revision note and download it for offline study.',
        attachmentUrl: undefined,
      };
    }
    return n;
  });

  const gatedVvi = store.vviQuestions.map((q) => {
    if (q.isPremium && !hasPremiumAccess) {
      return {
        ...q,
        answer: 'This high-yield model answer is part of Premium Membership. Upgrade to view the full structured university answer.',
        attachmentUrl: undefined,
      };
    }
    return q;
  });

  const publishedQuizzes = caller?.role === 'admin'
    ? store.quizzes
    : store.quizzes.filter((q) => q.isPublished);

  res.json({
    settings: store.settings,
    semesters: store.semesters,
    vviQuestions: gatedVvi,
    pyqPapers: store.pyqPapers,
    notes: gatedNotes,
    quizzes: publishedQuizzes,
    flashcards: store.flashcards,
    diagrams: store.diagrams,
    mindMaps: store.mindMaps,
    notifications: store.notifications,
    anatomyOverrides: store.anatomyOverrides,
    anatomyQuizQuestions: store.anatomyQuizQuestions,
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  });
});

// Fetch single note with strict Premium / Admin entitlement check
app.get('/api/notes/:id', (req, res) => {
  const note = store.notes.find((n) => n.id === req.params.id);
  if (!note) {
    res.status(404).json({ error: 'Note not found.' });
    return;
  }
  const caller = getCaller(req);
  let allowed = !note.isPremium || caller?.role === 'admin';
  if (!allowed && caller?.role === 'student') {
    const s = store.students.find((st) => st.id === caller.sub);
    allowed = isStudentPremiumActive(s);
  }
  if (!allowed) {
    res.status(403).json({ error: 'Premium membership required to access this note.' });
    return;
  }
  res.json({ note });
});

// ---------- Student Authentication & Profile ----------

app.post('/api/auth/register', checkRateLimit, (req, res) => {
  const fullName = sanitizeText(req.body?.fullName, 80);
  const mobile = sanitizeText(req.body?.mobile, 16).replace(/\D/g, '');
  const college = sanitizeText(req.body?.college, 120);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const semesterId = Math.min(8, Math.max(1, Number(req.body?.semesterId) || 1));
  const photoUrl = sanitizeText(req.body?.photoUrl, 340_000);
  const consentAccepted = Boolean(req.body?.consentAccepted);

  if (fullName.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (mobile.length < 10) {
    res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Please choose a password of at least 6 characters.' });
    return;
  }
  if (!consentAccepted) {
    res.status(400).json({ error: 'Please accept the privacy policy and terms to register.' });
    return;
  }
  if (!isSafeUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid profile photo format.' });
    return;
  }
  if (store.students.some((s) => s.mobile === mobile)) {
    res.status(409).json({ error: 'An account with this mobile number already exists. Please log in.' });
    return;
  }

  const now = new Date().toISOString();
  const student: StoredStudent = {
    id: `stu-${crypto.randomUUID().slice(0, 10)}`,
    fullName,
    mobile,
    college,
    semesterId,
    photoUrl: photoUrl || '/assets/aistudio/file_000000007a9c82119bc158238f511009_8b303d52.png',
    passwordHash: hashPassword(password),
    isPremium: false,
    isBlocked: false,
    consentAcceptedAt: now,
    createdAt: now,
    lastActiveAt: now,
    streakDays: 1,
    dailyGoalMinutes: 30,
    minutesStudiedToday: 5,
    notificationPrefs: {
      newNotes: true,
      newPyqs: true,
      dailyQuiz: true,
      announcements: true,
    },
    privacyPrefs: {
      showCollegeOnDoubts: true,
      saveSearchHistory: true,
    },
  };

  store.students.unshift(student);
  logActivity(fullName, 'Registered', `Semester ${semesterId}`);
  saveStore(store);

  const token = signToken({
    role: 'student',
    sub: student.id,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({ token, student: publicStudent(student) });
});

app.post('/api/auth/login', checkRateLimit, (req, res) => {
  const mobile = sanitizeText(req.body?.mobile, 16).replace(/\D/g, '');
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const student = store.students.find((s) => s.mobile === mobile);
  if (!student || !verifyPassword(password, student.passwordHash)) {
    res.status(401).json({ error: 'Invalid mobile number or password.' });
    return;
  }
  if (student.isBlocked) {
    res.status(403).json({ error: 'Your account has been restricted. Please contact support on WhatsApp.' });
    return;
  }

  student.lastActiveAt = new Date().toISOString();
  saveStore(store);

  const token = signToken({
    role: 'student',
    sub: student.id,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });

  res.json({ token, student: publicStudent(student) });
});

app.get('/api/student/me', (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const student = store.students.find((s) => s.id === caller.sub);
  if (!student) {
    res.status(404).json({ error: 'Student account not found.' });
    return;
  }
  if (student.isBlocked) {
    res.status(403).json({ error: 'Your account has been restricted.' });
    return;
  }
  const attempts = store.quizAttempts.filter((a) => a.studentId === student.id).slice(0, 50);
  const transactions = store.transactions.filter((t) => t.studentId === student.id);
  const doubts = store.doubts.filter((d) => d.studentId === student.id || d.id === 'doubt-1');
  res.json({ student: publicStudent(student), attempts, transactions, doubts });
});

app.put('/api/student/me', (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const student = store.students.find((s) => s.id === caller.sub);
  if (!student || student.isBlocked) {
    res.status(403).json({ error: 'Unable to update profile.' });
    return;
  }
  if (typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2) {
    student.fullName = sanitizeText(req.body.fullName, 80);
  }
  if (typeof req.body?.college === 'string') {
    student.college = sanitizeText(req.body.college, 120);
  }
  if (req.body?.semesterId !== undefined) {
    student.semesterId = Math.min(8, Math.max(1, Number(req.body.semesterId) || student.semesterId));
  }
  if (typeof req.body?.photoUrl === 'string' && isSafeUrl(req.body.photoUrl)) {
    student.photoUrl = req.body.photoUrl;
  }
  if (req.body?.dailyGoalMinutes !== undefined) {
    student.dailyGoalMinutes = Math.min(360, Math.max(10, Number(req.body.dailyGoalMinutes) || 30));
  }
  if (req.body?.minutesStudiedDelta !== undefined) {
    const delta = Math.min(120, Math.max(0, Number(req.body.minutesStudiedDelta) || 0));
    student.minutesStudiedToday += delta;
  }
  if (req.body?.notificationPrefs && typeof req.body.notificationPrefs === 'object') {
    student.notificationPrefs = {
      newNotes: Boolean(req.body.notificationPrefs.newNotes),
      newPyqs: Boolean(req.body.notificationPrefs.newPyqs),
      dailyQuiz: Boolean(req.body.notificationPrefs.dailyQuiz),
      announcements: Boolean(req.body.notificationPrefs.announcements),
    };
  }
  if (req.body?.privacyPrefs && typeof req.body.privacyPrefs === 'object') {
    student.privacyPrefs = {
      showCollegeOnDoubts: Boolean(req.body.privacyPrefs.showCollegeOnDoubts),
      saveSearchHistory: Boolean(req.body.privacyPrefs.saveSearchHistory),
    };
  }
  student.lastActiveAt = new Date().toISOString();
  saveStore(store);
  res.json({ student: publicStudent(student) });
});

app.delete('/api/student/me', (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const idx = store.students.findIndex((s) => s.id === caller.sub);
  if (idx === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const [removed] = store.students.splice(idx, 1);
  store.doubts = store.doubts.filter((d) => d.studentId !== removed.id);
  store.quizAttempts = store.quizAttempts.filter((a) => a.studentId !== removed.id);
  logActivity(removed.fullName, 'Deleted Account', removed.mobile);
  saveStore(store);
  res.json({ deleted: true });
});

// Quiz attempt submission
app.post('/api/quiz-attempts', (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Please sign in to save quiz results.' });
    return;
  }
  const quizId = sanitizeText(req.body?.quizId, 80);
  const quiz = store.quizzes.find((q) => q.id === quizId);
  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found.' });
    return;
  }
  const rawAnswers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const answers = quiz.questions.map((_, i) => (typeof rawAnswers[i] === 'number' ? rawAnswers[i] : -1));
  let score = 0;
  quiz.questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) score += 1;
  });
  const total = quiz.questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const attempt = {
    id: `att-${crypto.randomUUID().slice(0, 8)}`,
    studentId: caller.sub,
    quizId: quiz.id,
    quizTitle: quiz.title,
    semesterId: quiz.semesterId,
    score,
    total,
    percentage,
    durationSeconds: Math.max(0, Number(req.body?.durationSeconds) || 0),
    answers,
    completedAt: new Date().toISOString(),
  };
  store.quizAttempts.unshift(attempt);
  const student = store.students.find((s) => s.id === caller.sub);
  if (student) {
    student.minutesStudiedToday += Math.max(2, Math.round(attempt.durationSeconds / 60));
    student.lastActiveAt = new Date().toISOString();
  }
  saveStore(store);
  res.status(201).json({ attempt });
});

// Doubts (student submit & list)
app.get('/api/doubts', (req, res) => {
  const caller = getCaller(req);
  if (caller?.role === 'admin') {
    res.json({ doubts: store.doubts });
    return;
  }
  if (caller?.role === 'student') {
    res.json({
      doubts: store.doubts.filter((d) => d.studentId === caller.sub || d.studentId === 'sample-student'),
    });
    return;
  }
  res.json({ doubts: store.doubts.filter((d) => d.studentId === 'sample-student') });
});

app.post('/api/doubts', (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Please register or sign in to submit a doubt.' });
    return;
  }
  const student = store.students.find((s) => s.id === caller.sub);
  if (!student || student.isBlocked) {
    res.status(403).json({ error: 'Unable to submit doubt.' });
    return;
  }
  const subjectName = sanitizeText(req.body?.subjectName, 80);
  const question = sanitizeText(req.body?.question, 1000);
  const imageUrl = sanitizeText(req.body?.imageUrl, 340_000);
  if (!subjectName || question.length < 6) {
    res.status(400).json({ error: 'Please select a subject and describe your question.' });
    return;
  }
  if (!isSafeUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image attachment.' });
    return;
  }
  const doubt: DoubtItem = {
    id: `doubt-${crypto.randomUUID().slice(0, 8)}`,
    studentId: student.id,
    studentName: student.fullName,
    semesterId: Math.min(8, Math.max(1, Number(req.body?.semesterId) || student.semesterId)),
    subjectName,
    question,
    imageUrl: imageUrl || undefined,
    status: 'Open',
    createdAt: new Date().toISOString(),
  };
  store.doubts.unshift(doubt);
  logActivity(student.fullName, 'Submitted Doubt', subjectName);
  saveStore(store);
  res.status(201).json({ doubt });
});

// ---------- Payment Integration (Razorpay-Compatible Server-Side Verification) ----------

app.post('/api/payments/create-order', checkRateLimit, async (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Please sign in before starting a payment.' });
    return;
  }
  const student = store.students.find((s) => s.id === caller.sub);
  if (!student || student.isBlocked) {
    res.status(403).json({ error: 'Account unavailable for purchase.' });
    return;
  }
  const planId = sanitizeText(req.body?.planId, 80);
  const plan = store.settings.premiumPlans.find((p) => p.id === planId);
  if (!plan) {
    res.status(404).json({ error: 'Selected premium plan not found.' });
    return;
  }
  const methodRaw = sanitizeText(req.body?.method, 40);
  const method: PaymentTransaction['method'] =
    methodRaw === 'Razorpay Checkout'
      ? 'Razorpay Checkout'
      : methodRaw === 'Card / Netbanking'
        ? 'Card / Netbanking'
        : 'UPI';

  const rzpKey = process.env.RAZORPAY_KEY_ID?.trim();
  const rzpSecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const merchantVpa = process.env.UPI_MERCHANT_VPA?.trim() || 'studywithprince@upi';
  const amountPaise = Math.round(plan.priceInr * 100);

  let orderId = `order_swp_${crypto.randomUUID().slice(0, 12)}`;
  let gatewayMode: PaymentTransaction['gatewayMode'] = 'sandbox-verification';
  let serverChallengeSignature = '';
  let qrImageUrl = '';
  let qrId = '';
  let upiUri = buildUpiIntentUri({
    vpa: merchantVpa,
    merchantName: store.settings.appName || 'Study With Prince',
    orderId,
    amountInr: plan.priceInr,
    planName: plan.name,
  });

  if (rzpKey && rzpSecret) {
    const auth = Buffer.from(`${rzpKey}:${rzpSecret}`).toString('base64');
    try {
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `swp_${Date.now()}`,
          notes: { studentId: student.id, planId: plan.id, planName: plan.name },
        }),
      });
      if (!rzpRes.ok) {
        res.status(502).json({ error: 'Unable to create payment order with gateway. Please retry.' });
        return;
      }
      const rzpData = (await rzpRes.json()) as { id: string };
      orderId = rzpData.id;
      gatewayMode = 'live-razorpay';

      upiUri = buildUpiIntentUri({
        vpa: merchantVpa,
        merchantName: store.settings.appName || 'Study With Prince',
        orderId,
        amountInr: plan.priceInr,
        planName: plan.name,
      });

      // Request genuine single-use dynamic UPI QR from Razorpay QR Codes API
      try {
        const closeBy = Math.floor(Date.now() / 1000) + 15 * 60;
        const qrRes = await fetch('https://api.razorpay.com/v1/payments/qr_codes', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'upi_qr',
            name: `${store.settings.appName} - ${plan.name}`.slice(0, 48),
            usage: 'single_use',
            fixed_amount: true,
            payment_amount: amountPaise,
            description: `${plan.name} (${plan.durationLabel})`,
            close_by: closeBy,
            notes: {
              orderId,
              studentId: student.id,
              planId: plan.id,
            },
          }),
        });
        if (qrRes.ok) {
          const qrData = (await qrRes.json()) as { id?: string; image_url?: string };
          if (qrData.id) qrId = qrData.id;
          if (qrData.image_url) qrImageUrl = qrData.image_url;
        }
      } catch {
        // Fallback below generates a dynamic scannable UPI QR image locally
      }
    } catch {
      res.status(502).json({ error: 'Payment gateway connection error.' });
      return;
    }
  } else {
    // Server-signed sandbox challenge nonce (never client-generated!)
    serverChallengeSignature = crypto
      .createHmac('sha256', SANDBOX_PAY_SECRET)
      .update(`${orderId}|${student.id}|${plan.id}|${plan.priceInr}`)
      .digest('hex');
  }

  // Generate dynamic scannable QR code data URL on server if gateway did not return one
  if (!qrImageUrl) {
    try {
      qrImageUrl = await QRCode.toDataURL(upiUri, {
        width: 300,
        margin: 2,
        color: { dark: '#0D2B52', light: '#FFFFFF' },
        errorCorrectionLevel: 'M',
      });
    } catch {
      qrImageUrl = '';
    }
  }

  const tx: PaymentTransaction = {
    id: `tx-${crypto.randomUUID().slice(0, 8)}`,
    orderId,
    studentId: student.id,
    studentName: student.fullName,
    studentMobile: student.mobile,
    planId: plan.id,
    planName: plan.name,
    amountInr: plan.priceInr,
    currency: 'INR',
    method,
    status: 'pending',
    verifiedByServer: false,
    gatewayMode,
    upiUri,
    qrImageUrl: qrImageUrl || undefined,
    qrId: qrId || undefined,
    createdAt: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);

  res.status(201).json({
    transaction: tx,
    orderId,
    amountPaise,
    amountInr: plan.priceInr,
    currency: 'INR',
    gatewayMode,
    upiUri,
    qrImageUrl,
    qrId: qrId || undefined,
    razorpayKeyId: rzpKey || '',
    sandboxChallenge: gatewayMode === 'sandbox-verification' ? serverChallengeSignature : undefined,
  });
});

// Poll payment order / QR status (checks live Razorpay API when configured)
app.get('/api/payments/status/:orderId', checkRateLimit, async (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const orderId = sanitizeText(req.params.orderId, 120);
  const tx = store.transactions.find((t) => t.orderId === orderId && t.studentId === caller.sub);
  if (!tx) {
    res.status(404).json({ error: 'Payment order not found.' });
    return;
  }

  if (
    tx.status === 'pending' &&
    tx.gatewayMode === 'live-razorpay' &&
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET
  ) {
    try {
      const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
      const rzpRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(tx.orderId)}/payments`, {
        headers: { Authorization: `Basic ${auth}` },
      });
      if (rzpRes.ok) {
        const list = (await rzpRes.json()) as {
          items?: Array<{ id: string; status: string; amount: number; order_id: string }>;
        };
        const captured = (list.items || []).find(
          (p) =>
            p.status === 'captured' &&
            p.order_id === tx.orderId &&
            p.amount === Math.round(tx.amountInr * 100)
        );
        if (captured) {
          const duplicate = store.transactions.some(
            (other) => other.id !== tx.id && other.paymentId === captured.id && other.status === 'verified'
          );
          if (!duplicate) {
            const plan = store.settings.premiumPlans.find((p) => p.id === tx.planId);
            const student = store.students.find((s) => s.id === tx.studentId);
            tx.status = 'verified';
            tx.paymentId = captured.id;
            tx.verifiedByServer = true;
            tx.note = 'Automatically verified via Razorpay server API.';
            activateStudentPremium(student, tx, plan?.durationDays || 30);
            if (student) {
              logActivity(student.fullName, 'Activated Premium (UPI QR)', `${tx.planName} (₹${tx.amountInr})`);
            }
            saveStore(store);
          }
        }
      }
    } catch {
      // Transient gateway poll error; keep pending status cleanly
    }
  }

  const student = store.students.find((s) => s.id === caller.sub);
  res.json({
    status: tx.status,
    verified: tx.status === 'verified',
    transaction: tx,
    student: student ? publicStudent(student) : undefined,
  });
});

app.post('/api/payments/verify', checkRateLimit, async (req, res) => {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'student') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const orderId = sanitizeText(req.body?.orderId, 120);
  const paymentId = sanitizeText(req.body?.paymentId, 120);
  const signature = sanitizeText(req.body?.signature, 256);
  const simulateFailure = Boolean(req.body?.simulateFailure);

  const tx = store.transactions.find((t) => t.orderId === orderId && t.studentId === caller.sub);
  if (!tx) {
    res.status(404).json({ error: 'Payment order not found.' });
    return;
  }
  // Idempotent return if already verified
  if (tx.status === 'verified') {
    const student = store.students.find((s) => s.id === caller.sub);
    res.json({ verified: true, duplicate: true, transaction: tx, student: student ? publicStudent(student) : undefined });
    return;
  }
  if (tx.status === 'refunded') {
    res.status(409).json({ verified: false, error: 'This payment was refunded.', transaction: tx });
    return;
  }

  // Prevent duplicate transaction ID replay across orders
  if (
    paymentId &&
    store.transactions.some((other) => other.id !== tx.id && other.paymentId === paymentId && other.status === 'verified')
  ) {
    res.status(409).json({ verified: false, error: 'Duplicate payment ID detected. Transaction rejected.' });
    return;
  }

  if (simulateFailure && tx.gatewayMode === 'sandbox-verification') {
    tx.status = 'failed';
    tx.note = 'Payment declined or cancelled during UPI checkout.';
    saveStore(store);
    res.status(400).json({ verified: false, error: 'Payment failed or cancelled.', transaction: tx });
    return;
  }

  let isValid = false;
  let confirmedPaymentId = paymentId || `pay_swp_${crypto.randomUUID().slice(0, 10)}`;

  if (tx.gatewayMode === 'live-razorpay' && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    const sigOk = safeEqualString(expected, signature);
    if (sigOk && paymentId) {
      // Confirm captured status & exact amount directly with Razorpay API
      try {
        const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
        const payRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
          headers: { Authorization: `Basic ${auth}` },
        });
        if (payRes.ok) {
          const payData = (await payRes.json()) as {
            id: string;
            status: string;
            amount: number;
            order_id: string;
          };
          if (
            payData.status === 'captured' &&
            payData.order_id === tx.orderId &&
            payData.amount === Math.round(tx.amountInr * 100)
          ) {
            isValid = true;
            confirmedPaymentId = payData.id;
          }
        }
      } catch {
        isValid = false;
      }
    }
  } else if (tx.gatewayMode === 'sandbox-verification') {
    const expected = crypto
      .createHmac('sha256', SANDBOX_PAY_SECRET)
      .update(`${tx.orderId}|${tx.studentId}|${tx.planId}|${tx.amountInr}`)
      .digest('hex');
    isValid = safeEqualString(expected, signature);
  }

  if (!isValid) {
    tx.status = 'failed';
    tx.note = 'Server-side payment verification failed (signature/amount mismatch).';
    saveStore(store);
    res.status(400).json({ verified: false, error: 'Payment signature verification failed.', transaction: tx });
    return;
  }

  const plan = store.settings.premiumPlans.find((p) => p.id === tx.planId);
  const days = plan?.durationDays || 30;
  const student = store.students.find((s) => s.id === caller.sub);

  tx.status = 'verified';
  tx.paymentId = confirmedPaymentId;
  tx.verifiedByServer = true;
  tx.note =
    tx.gatewayMode === 'live-razorpay'
      ? 'Verified via Razorpay HMAC-SHA256 & server API capture check.'
      : 'Verified via server-side sandbox HMAC signature. Connect RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET for live UPI billing.';

  activateStudentPremium(student, tx, days);
  if (student) {
    logActivity(student.fullName, 'Activated Premium', `${tx.planName} (₹${tx.amountInr})`);
  }
  saveStore(store);

  res.json({ verified: true, transaction: tx, student: student ? publicStudent(student) : undefined });
});

// Verified Razorpay Webhook (exact raw body HMAC-SHA256 verification)
app.post('/api/payments/webhook', (req: RawBodyRequest, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];
  if (!webhookSecret || typeof signature !== 'string') {
    res.status(400).json({ error: 'Webhook secret not configured or signature missing.' });
    return;
  }
  const rawPayload = req.rawBody ?? JSON.stringify(req.body || {});
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawPayload).digest('hex');
  if (!safeEqualString(expected, signature)) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }

  const event = req.body?.event;
  if (event === 'payment.captured' || event === 'qr_code.credited') {
    const payEntity = req.body?.payload?.payment?.entity;
    const qrEntity = req.body?.payload?.qr_code?.entity;
    const orderId = payEntity?.order_id || qrEntity?.notes?.orderId;
    const paymentId = payEntity?.id;
    const amountPaise = Number(payEntity?.amount || 0);

    const tx = store.transactions.find(
      (t) =>
        (orderId && t.orderId === orderId) ||
        (qrEntity?.id && t.qrId === qrEntity.id)
    );

    if (tx && tx.status !== 'verified' && tx.status !== 'refunded') {
      const amountMatches = !amountPaise || amountPaise === Math.round(tx.amountInr * 100);
      const duplicate =
        paymentId &&
        store.transactions.some((other) => other.id !== tx.id && other.paymentId === paymentId && other.status === 'verified');
      if (amountMatches && !duplicate) {
        const plan = store.settings.premiumPlans.find((p) => p.id === tx.planId);
        const student = store.students.find((s) => s.id === tx.studentId);
        tx.status = 'verified';
        tx.paymentId = paymentId || tx.paymentId;
        tx.verifiedByServer = true;
        tx.note = `Activated automatically via verified Razorpay webhook (${event}).`;
        activateStudentPremium(student, tx, plan?.durationDays || 30);
        if (student) {
          logActivity(student.fullName, 'Webhook Activated Premium', `${tx.planName} (₹${tx.amountInr})`);
        }
        saveStore(store);
      }
    }
  }
  res.json({ received: true });
});

// ---------- Secure Admin Authentication & RBAC Middleware ----------

app.get('/api/admin/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
  const claimed = Boolean(store.adminAuth?.passwordHash);
  res.json({
    envConfigured,
    needsSetup: !envConfigured && !claimed,
  });
});

app.post('/api/admin/setup', checkRateLimit, (req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
  if (envConfigured || store.adminAuth?.passwordHash) {
    res.status(403).json({ error: 'Admin password is already configured.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8) {
    res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
    return;
  }
  store.adminAuth = {
    passwordHash: hashPassword(password),
    updatedAt: new Date().toISOString(),
  };
  logActivity('Admin', 'Claimed Admin Account', 'Owner password configured securely');
  saveStore(store);

  const token = signToken({
    role: 'admin',
    sub: 'owner-admin',
    exp: Date.now() + 12 * 60 * 60 * 1000,
  });
  res.status(201).json({ token });
});

app.post('/api/admin/login', checkRateLimit, (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  let ok = false;

  if (envPass) {
    ok = safeEqualString(password, envPass);
  } else if (store.adminAuth?.passwordHash) {
    ok = verifyPassword(password, store.adminAuth.passwordHash);
  } else {
    res.status(400).json({ error: 'First-run setup required. Create your Admin password first.' });
    return;
  }

  if (!ok) {
    res.status(401).json({ error: 'Incorrect administrator password.' });
    return;
  }

  const token = signToken({
    role: 'admin',
    sub: 'owner-admin',
    exp: Date.now() + 12 * 60 * 60 * 1000,
  });
  logActivity('Admin', 'Signed In', 'Admin Panel');
  saveStore(store);
  res.json({ token });
});

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  const caller = getCaller(req);
  if (!caller || caller.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  if (process.env.ADMIN_PASSWORD?.trim()) {
    res.status(400).json({
      error: 'ADMIN_PASSWORD is set via environment secrets. Update it in Settings → Secrets.',
    });
    return;
  }
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  if (!store.adminAuth || !verifyPassword(currentPassword, store.adminAuth.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }
  store.adminAuth = {
    passwordHash: hashPassword(newPassword),
    updatedAt: new Date().toISOString(),
  };
  logActivity('Admin', 'Changed Password', 'Admin Account');
  saveStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const now = Date.now();
  const activeStudents = store.students.filter(
    (s) => now - new Date(s.lastActiveAt).getTime() <= 7 * 24 * 60 * 60 * 1000
  ).length;
  const premiumStudents = store.students.filter((s) => isStudentPremiumActive(s)).length;
  const verifiedTx = store.transactions.filter((t) => t.status === 'verified');
  const revenueByPlan: Record<string, { planName: string; count: number; revenueInr: number }> = {};
  for (const plan of store.settings.premiumPlans) {
    revenueByPlan[plan.id] = { planName: plan.name, count: 0, revenueInr: 0 };
  }
  for (const t of verifiedTx) {
    if (!revenueByPlan[t.planId]) {
      revenueByPlan[t.planId] = { planName: t.planName, count: 0, revenueInr: 0 };
    }
    revenueByPlan[t.planId].count += 1;
    revenueByPlan[t.planId].revenueInr += t.amountInr;
  }

  res.json({
    metrics: {
      totalStudents: store.students.length,
      activeStudents,
      premiumStudents,
      totalNotes: store.notes.length,
      totalPyqs: store.pyqPapers.length,
      totalVvi: store.vviQuestions.length,
      totalQuizzes: store.quizzes.length,
      openDoubts: store.doubts.filter((d) => d.status === 'Open').length,
      verifiedRevenueInr: verifiedTx.reduce((sum, t) => sum + t.amountInr, 0),
    },
    paymentAnalytics: {
      totalOrders: store.transactions.length,
      verifiedCount: verifiedTx.length,
      pendingCount: store.transactions.filter((t) => t.status === 'pending').length,
      failedCount: store.transactions.filter((t) => t.status === 'failed').length,
      refundedCount: store.transactions.filter((t) => t.status === 'refunded').length,
      verifiedRevenueInr: verifiedTx.reduce((sum, t) => sum + t.amountInr, 0),
      revenueByPlan: Object.values(revenueByPlan),
    },
    students: store.students.map(publicStudent),
    transactions: store.transactions,
    doubts: store.doubts,
    activityLogs: store.activityLogs.slice(0, 60),
    settings: store.settings,
    semesters: store.semesters,
    vviQuestions: store.vviQuestions,
    pyqPapers: store.pyqPapers,
    notes: store.notes,
    quizzes: store.quizzes,
    notifications: store.notifications,
    anatomyOverrides: store.anatomyOverrides,
    anatomyQuizQuestions: store.anatomyQuizQuestions,
  });
});

// Admin: Student management
app.patch('/api/admin/students/:id', requireAdmin, (req, res) => {
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  if (typeof req.body?.isBlocked === 'boolean') {
    student.isBlocked = req.body.isBlocked;
    logActivity('Admin', student.isBlocked ? 'Blocked Student' : 'Unblocked Student', student.fullName);
  }
  if (typeof req.body?.isPremium === 'boolean') {
    student.isPremium = req.body.isPremium;
    if (req.body.isPremium) {
      const days = Math.max(1, Number(req.body?.days) || 180);
      student.premiumPlanName = sanitizeText(req.body?.planName, 60) || 'Admin Grant';
      student.premiumExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    } else {
      student.premiumPlanName = undefined;
      student.premiumExpiresAt = undefined;
    }
    logActivity('Admin', req.body.isPremium ? 'Granted Premium' : 'Revoked Premium', student.fullName);
  }
  if (typeof req.body?.premiumExpiresAt === 'string' && req.body.premiumExpiresAt.trim()) {
    const parsed = new Date(req.body.premiumExpiresAt);
    if (!Number.isNaN(parsed.getTime())) {
      student.premiumExpiresAt = parsed.toISOString();
      student.isPremium = parsed.getTime() > Date.now();
      logActivity('Admin', 'Updated Premium Expiry', `${student.fullName} → ${parsed.toISOString().slice(0, 10)}`);
    }
  }
  if (req.body?.semesterId !== undefined) {
    student.semesterId = Math.min(8, Math.max(1, Number(req.body.semesterId) || student.semesterId));
  }
  saveStore(store);
  res.json({ student: publicStudent(student) });
});

// Admin: Generic content CRUD endpoints
app.post('/api/admin/notes', requireAdmin, (req, res) => {
  const title = sanitizeText(req.body?.title, 180);
  const body = sanitizeText(req.body?.body, 50_000);
  if (!title || !body) {
    res.status(400).json({ error: 'Title and note content are required.' });
    return;
  }
  const note: StudyNote = {
    id: `note-${crypto.randomUUID().slice(0, 8)}`,
    title,
    semesterId: Math.min(8, Math.max(1, Number(req.body?.semesterId) || 1)),
    subjectId: sanitizeText(req.body?.subjectId, 60) || 'sem1-anat',
    category: req.body?.category || 'Chapter Notes',
    isPremium: Boolean(req.body?.isPremium),
    noteType: req.body?.noteType === 'Text' ? 'Text' : 'PDF',
    summary: sanitizeText(req.body?.summary, 400) || body.slice(0, 140),
    body,
    author: sanitizeText(req.body?.author, 80) || store.settings.founder,
    readMinutes: Math.max(1, Number(req.body?.readMinutes) || 8),
    sizeLabel: sanitizeText(req.body?.sizeLabel, 24) || '1.0 MB',
    isSample: false,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  store.notes.unshift(note);
  logActivity('Admin', note.isPremium ? 'Added Premium Note' : 'Added Free Note', note.title);
  saveStore(store);
  res.status(201).json({ note });
});

app.delete('/api/admin/notes/:id', requireAdmin, (req, res) => {
  const idx = store.notes.findIndex((n) => n.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Note not found.' });
    return;
  }
  const [removed] = store.notes.splice(idx, 1);
  logActivity('Admin', 'Deleted Note', removed.title);
  saveStore(store);
  res.json({ deleted: true });
});

app.post('/api/admin/vvi', requireAdmin, (req, res) => {
  const title = sanitizeText(req.body?.title, 400);
  const answer = sanitizeText(req.body?.answer, 20_000);
  if (!title || !answer) {
    res.status(400).json({ error: 'Question title and answer are required.' });
    return;
  }
  const q: VviQuestion = {
    id: `vvi-${crypto.randomUUID().slice(0, 8)}`,
    semesterId: Math.min(8, Math.max(1, Number(req.body?.semesterId) || 1)),
    subjectId: sanitizeText(req.body?.subjectId, 60) || 'sem1-anat',
    category: req.body?.category || 'Short Answer',
    title,
    answer,
    marks: Math.max(1, Math.min(25, Number(req.body?.marks) || 5)),
    isImportant: Boolean(req.body?.isImportant),
    isPremium: Boolean(req.body?.isPremium),
    isSample: false,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  store.vviQuestions.unshift(q);
  logActivity('Admin', 'Added VVI Question', q.title.slice(0, 60));
  saveStore(store);
  res.status(201).json({ question: q });
});

app.delete('/api/admin/vvi/:id', requireAdmin, (req, res) => {
  const idx = store.vviQuestions.findIndex((q) => q.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }
  const [removed] = store.vviQuestions.splice(idx, 1);
  logActivity('Admin', 'Deleted VVI Question', removed.title.slice(0, 60));
  saveStore(store);
  res.json({ deleted: true });
});

app.post('/api/admin/pyq', requireAdmin, (req, res) => {
  const title = sanitizeText(req.body?.title, 200);
  const pdfContent = sanitizeText(req.body?.pdfContent, 50_000);
  if (!title || !pdfContent) {
    res.status(400).json({ error: 'Paper title and content are required.' });
    return;
  }
  const paper: PyqPaper = {
    id: `pyq-${crypto.randomUUID().slice(0, 8)}`,
    title,
    semesterId: Math.min(8, Math.max(1, Number(req.body?.semesterId) || 1)),
    subjectId: sanitizeText(req.body?.subjectId, 60) || 'sem1-anat',
    year: Math.min(2030, Math.max(2000, Number(req.body?.year) || 2025)),
    university: sanitizeText(req.body?.university, 140) || 'University Paper',
    paperType: req.body?.paperType === 'Verified Official' ? 'Verified Official' : 'Unofficial Practice',
    repeatedTopics: Array.isArray(req.body?.repeatedTopics)
      ? req.body.repeatedTopics.map((t: unknown) => sanitizeText(t, 80)).filter(Boolean).slice(0, 8)
      : [],
    pdfContent,
    isSample: false,
    uploadedAt: new Date().toISOString().slice(0, 10),
  };
  store.pyqPapers.unshift(paper);
  logActivity('Admin', 'Uploaded PYQ Paper', paper.title);
  saveStore(store);
  res.status(201).json({ paper });
});

app.delete('/api/admin/pyq/:id', requireAdmin, (req, res) => {
  const idx = store.pyqPapers.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'PYQ paper not found.' });
    return;
  }
  const [removed] = store.pyqPapers.splice(idx, 1);
  logActivity('Admin', 'Deleted PYQ Paper', removed.title);
  saveStore(store);
  res.json({ deleted: true });
});

app.post('/api/admin/quizzes', requireAdmin, (req, res) => {
  const title = sanitizeText(req.body?.title, 180);
  const rawQuestions = Array.isArray(req.body?.questions) ? req.body.questions : [];
  if (!title || rawQuestions.length === 0) {
    res.status(400).json({ error: 'Quiz title and at least one MCQ are required.' });
    return;
  }
  const quiz: QuizSet = {
    id: `quiz-${crypto.randomUUID().slice(0, 8)}`,
    title,
    description: sanitizeText(req.body?.description, 300),
    quizType: req.body?.quizType || 'Subject MCQ',
    semesterId: Math.min(8, Math.max(1, Number(req.body?.semesterId) || 1)),
    durationMinutes: Math.max(2, Math.min(180, Number(req.body?.durationMinutes) || 10)),
    isPublished: req.body?.isPublished !== false,
    isSample: false,
    createdAt: new Date().toISOString().slice(0, 10),
    questions: rawQuestions.slice(0, 50).map((q: Record<string, unknown>, i: number) => ({
      id: `qq-${Date.now()}-${i}`,
      question: sanitizeText(q?.question, 500),
      options: [
        sanitizeText((q?.options as unknown[])?.[0], 200) || 'Option A',
        sanitizeText((q?.options as unknown[])?.[1], 200) || 'Option B',
        sanitizeText((q?.options as unknown[])?.[2], 200) || 'Option C',
        sanitizeText((q?.options as unknown[])?.[3], 200) || 'Option D',
      ],
      correctIndex: Math.min(3, Math.max(0, Number(q?.correctIndex) || 0)),
      explanation: sanitizeText(q?.explanation, 600),
    })),
  };
  store.quizzes.unshift(quiz);
  logActivity('Admin', 'Created Quiz', quiz.title);
  saveStore(store);
  res.status(201).json({ quiz });
});

app.patch('/api/admin/quizzes/:id', requireAdmin, (req, res) => {
  const quiz = store.quizzes.find((q) => q.id === req.params.id);
  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found.' });
    return;
  }
  if (typeof req.body?.isPublished === 'boolean') {
    quiz.isPublished = req.body.isPublished;
    logActivity('Admin', quiz.isPublished ? 'Published Quiz' : 'Unpublished Quiz', quiz.title);
  }
  saveStore(store);
  res.json({ quiz });
});

app.delete('/api/admin/quizzes/:id', requireAdmin, (req, res) => {
  const idx = store.quizzes.findIndex((q) => q.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Quiz not found.' });
    return;
  }
  const [removed] = store.quizzes.splice(idx, 1);
  logActivity('Admin', 'Deleted Quiz', removed.title);
  saveStore(store);
  res.json({ deleted: true });
});

app.post('/api/admin/doubts/:id/reply', requireAdmin, (req, res) => {
  const doubt = store.doubts.find((d) => d.id === req.params.id);
  if (!doubt) {
    res.status(404).json({ error: 'Doubt not found.' });
    return;
  }
  const reply = sanitizeText(req.body?.reply, 2000);
  if (!reply) {
    res.status(400).json({ error: 'Please write a response.' });
    return;
  }
  doubt.adminReply = reply;
  doubt.status = 'Answered';
  doubt.repliedAt = new Date().toISOString();
  logActivity('Admin', 'Answered Doubt', doubt.studentName);
  saveStore(store);
  res.json({ doubt });
});

app.post('/api/admin/notifications', requireAdmin, (req, res) => {
  const title = sanitizeText(req.body?.title, 160);
  const message = sanitizeText(req.body?.message, 800);
  if (!title || !message) {
    res.status(400).json({ error: 'Title and message are required.' });
    return;
  }
  const notif: NotificationItem = {
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    title,
    message,
    category: req.body?.category || 'Announcement',
    createdAt: new Date().toISOString(),
    isPinned: Boolean(req.body?.isPinned),
  };
  store.notifications.unshift(notif);
  logActivity('Admin', 'Sent Notification', notif.title);
  saveStore(store);
  res.status(201).json({ notification: notif });
});

app.patch('/api/admin/transactions/:id', requireAdmin, (req, res) => {
  const tx = store.transactions.find((t) => t.id === req.params.id);
  if (!tx) {
    res.status(404).json({ error: 'Transaction not found.' });
    return;
  }
  const nextStatus = req.body?.status;
  if (nextStatus === 'refunded' || nextStatus === 'verified' || nextStatus === 'failed') {
    tx.status = nextStatus;
    tx.note = sanitizeText(req.body?.note, 300) || `Updated by Admin to ${nextStatus}`;
    const student = store.students.find((s) => s.id === tx.studentId);
    if (nextStatus === 'refunded' && student) {
      student.isPremium = false;
      student.premiumPlanName = undefined;
      student.premiumExpiresAt = undefined;
    } else if (nextStatus === 'verified' && student) {
      const plan = store.settings.premiumPlans.find((p) => p.id === tx.planId);
      tx.verifiedByServer = true;
      tx.verifiedAt = new Date().toISOString();
      tx.expiresAt = new Date(Date.now() + (plan?.durationDays || 180) * 24 * 60 * 60 * 1000).toISOString();
      student.isPremium = true;
      student.premiumPlanName = tx.planName;
      student.premiumExpiresAt = tx.expiresAt;
    }
    logActivity('Admin', `Transaction ${nextStatus}`, `${tx.orderId} (${tx.studentName})`);
    saveStore(store);
  }
  res.json({ transaction: tx });
});

// Admin: Gateway-backed Refund Endpoint
app.post('/api/admin/transactions/:id/refund', requireAdmin, async (req, res) => {
  const tx = store.transactions.find((t) => t.id === req.params.id);
  if (!tx) {
    res.status(404).json({ error: 'Transaction not found.' });
    return;
  }
  if (tx.status !== 'verified') {
    res.status(400).json({ error: 'Only verified transactions can be refunded.' });
    return;
  }
  const reason = sanitizeText(req.body?.reason, 200) || 'Admin-initiated refund';
  let refundId = `rfnd_swp_${crypto.randomUUID().slice(0, 10)}`;

  if (tx.gatewayMode === 'live-razorpay' && tx.paymentId && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    try {
      const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
      const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(tx.paymentId)}/refund`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(tx.amountInr * 100),
          notes: { reason, orderId: tx.orderId },
        }),
      });
      if (!rzpRes.ok) {
        res.status(502).json({ error: 'Payment gateway rejected refund request. Check Razorpay dashboard.' });
        return;
      }
      const rzpData = (await rzpRes.json()) as { id?: string };
      if (rzpData.id) refundId = rzpData.id;
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay refund endpoint.' });
      return;
    }
  }

  tx.status = 'refunded';
  tx.refundId = refundId;
  tx.refundedAt = new Date().toISOString();
  tx.refundReason = reason;
  tx.note =
    tx.gatewayMode === 'live-razorpay'
      ? `Refund processed via Razorpay (${refundId}).`
      : `Sandbox refund recorded (${refundId}).`;

  const student = store.students.find((s) => s.id === tx.studentId);
  if (student) {
    student.isPremium = false;
    student.premiumPlanId = undefined;
    student.premiumPlanName = undefined;
    student.premiumExpiresAt = undefined;
  }
  logActivity('Admin', 'Processed Refund', `${tx.orderId} · ₹${tx.amountInr} (${refundId})`);
  saveStore(store);
  res.json({ transaction: tx });
});

// Admin: Configure exact 3 Premium Plans
app.put('/api/admin/plans', requireAdmin, (req, res) => {
  const incoming = req.body?.plans;
  if (!Array.isArray(incoming) || incoming.length !== 3) {
    res.status(400).json({ error: 'Exactly three Premium plans (Basic, Standard, Advanced) must be provided.' });
    return;
  }
  const normalized = incoming.map((p: Record<string, unknown>, idx: number) => {
    const existing = store.settings.premiumPlans[idx] || DEFAULT_SETTINGS.premiumPlans[idx];
    const durationDays = Math.min(730, Math.max(1, Number(p?.durationDays) || existing.durationDays));
    const priceInr = Math.min(99999, Math.max(1, Math.round(Number(p?.priceInr) || existing.priceInr)));
    const originalPriceInr = Math.max(priceInr, Math.round(Number(p?.originalPriceInr) || existing.originalPriceInr));
    const features = Array.isArray(p?.features)
      ? p.features.map((f) => sanitizeText(f, 120)).filter(Boolean).slice(0, 12)
      : existing.features;
    return {
      id: existing.id,
      name: sanitizeText(p?.name, 60) || existing.name,
      durationLabel: sanitizeText(p?.durationLabel, 32) || `${durationDays} Days`,
      durationDays,
      priceInr,
      originalPriceInr,
      isPopular: Boolean(p?.isPopular),
      features: features.length > 0 ? features : existing.features,
    };
  });
  store.settings = { ...store.settings, premiumPlans: normalized };
  logActivity('Admin', 'Updated Premium Plans', normalized.map((p) => `${p.name} ₹${p.priceInr}`).join(', '));
  saveStore(store);
  res.json({ premiumPlans: store.settings.premiumPlans });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const incoming = req.body?.settings;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid settings payload.' });
    return;
  }
  store.settings = {
    ...store.settings,
    appName: sanitizeText(incoming.appName, 80) || store.settings.appName,
    tagline: sanitizeText(incoming.tagline, 140) || store.settings.tagline,
    founder: sanitizeText(incoming.founder, 60) || store.settings.founder,
    whatsappNumber: sanitizeText(incoming.whatsappNumber, 16).replace(/\D/g, '') || store.settings.whatsappNumber,
    whatsappMessage: sanitizeText(incoming.whatsappMessage, 400) || store.settings.whatsappMessage,
    announcementBanner: sanitizeText(incoming.announcementBanner, 300),
    dailyMotivation: sanitizeText(incoming.dailyMotivation, 300),
    homeSections: incoming.homeSections ? { ...store.settings.homeSections, ...incoming.homeSections } : store.settings.homeSections,
    premiumPlans: Array.isArray(incoming.premiumPlans) ? incoming.premiumPlans : store.settings.premiumPlans,
  };
  logActivity('Admin', 'Updated App Settings', store.settings.appName);
  saveStore(store);
  res.json({ settings: store.settings });
});

// Admin: Add Subject to Semester
app.post('/api/admin/semesters/:id/subjects', requireAdmin, (req, res) => {
  const sem = store.semesters.find((s) => s.id === Number(req.params.id));
  if (!sem) {
    res.status(404).json({ error: 'Semester not found.' });
    return;
  }
  const name = sanitizeText(req.body?.name, 120);
  const code = sanitizeText(req.body?.code, 30) || `SUB ${sem.id}0${sem.subjects.length + 1}`;
  if (!name) {
    res.status(400).json({ error: 'Subject name is required.' });
    return;
  }
  const subject = {
    id: `sub-${sem.id}-${crypto.randomUUID().slice(0, 6)}`,
    semesterId: sem.id,
    code,
    name,
    introduction: sanitizeText(req.body?.introduction, 400) || 'Added via Admin syllabus manager.',
    credits: sanitizeText(req.body?.credits, 30) || '3 Credits',
    chapters: [
      {
        id: `ch-${crypto.randomUUID().slice(0, 6)}`,
        title: 'Unit 1: Introduction & Core Concepts',
        summary: 'Editable chapter placeholder created by Admin.',
        durationMinutes: 40,
        topics: ['Overview', 'Key Definitions'],
      },
    ],
  };
  sem.subjects.push(subject);
  logActivity('Admin', 'Added Subject', `${sem.name} — ${subject.name}`);
  saveStore(store);
  res.status(201).json({ semester: sem, subject });
});

// Admin: Database Backup Export & Restore
app.get('/api/admin/backup', requireAdmin, (_req, res) => {
  const { adminAuth: _omit, ...exportable } = store;
  logActivity('Admin', 'Exported Backup', 'JSON Snapshot');
  saveStore(store);
  res.json({ exportedAt: new Date().toISOString(), backup: exportable });
});

app.post('/api/admin/restore', requireAdmin, (req, res) => {
  const backup = req.body?.backup;
  if (!backup || typeof backup !== 'object' || !Array.isArray(backup.semesters)) {
    res.status(400).json({ error: 'Invalid backup JSON file.' });
    return;
  }
  store.settings = { ...store.settings, ...(backup.settings || {}) };
  store.semesters = backup.semesters;
  if (Array.isArray(backup.vviQuestions)) store.vviQuestions = backup.vviQuestions;
  if (Array.isArray(backup.pyqPapers)) store.pyqPapers = backup.pyqPapers;
  if (Array.isArray(backup.notes)) store.notes = backup.notes;
  if (Array.isArray(backup.quizzes)) store.quizzes = backup.quizzes;
  if (Array.isArray(backup.notifications)) store.notifications = backup.notifications;
  if (Array.isArray(backup.anatomyOverrides)) store.anatomyOverrides = backup.anatomyOverrides;
  if (Array.isArray(backup.anatomyQuizQuestions)) store.anatomyQuizQuestions = backup.anatomyQuizQuestions;
  logActivity('Admin', 'Restored Backup', 'Content synchronized from snapshot');
  saveStore(store);
  res.json({ restored: true });
});

// Admin: 3D Anatomy Overrides (GLB/GLTF URLs, Free/Premium flags, descriptions, notes)
app.put('/api/admin/anatomy/models/:modelId', requireAdmin, (req, res) => {
  const modelId = sanitizeText(req.params.modelId, 80);
  if (!modelId) {
    res.status(400).json({ error: 'Invalid model ID.' });
    return;
  }
  const rawGlbUrl = sanitizeText(req.body?.glbUrl, 500);
  if (rawGlbUrl && !isSafeUrl(rawGlbUrl)) {
    res.status(400).json({ error: 'GLB/GLTF URL must use http://, https://, or a relative / path.' });
    return;
  }
  if (!Array.isArray(store.anatomyOverrides)) store.anatomyOverrides = [];
  const existingIdx = store.anatomyOverrides.findIndex((o) => o.modelId === modelId);
  const override: AnatomyModelOverride = {
    modelId,
    glbUrl: rawGlbUrl || undefined,
    isPremium: typeof req.body?.isPremium === 'boolean' ? req.body.isPremium : undefined,
    summary: sanitizeText(req.body?.summary, 400) || undefined,
    customNote: sanitizeText(req.body?.customNote, 600) || undefined,
    updatedAt: new Date().toISOString(),
  };
  if (existingIdx >= 0) {
    store.anatomyOverrides[existingIdx] = override;
  } else {
    store.anatomyOverrides.push(override);
  }
  logActivity('Admin', 'Updated 3D Model', modelId);
  saveStore(store);
  res.json({ override });
});

app.delete('/api/admin/anatomy/models/:modelId', requireAdmin, (req, res) => {
  const modelId = sanitizeText(req.params.modelId, 80);
  store.anatomyOverrides = (store.anatomyOverrides || []).filter((o) => o.modelId !== modelId);
  logActivity('Admin', 'Reset 3D Model Override', modelId);
  saveStore(store);
  res.json({ reset: true });
});

// Admin: 3D Anatomy Quiz Questions
app.post('/api/admin/anatomy/quiz', requireAdmin, (req, res) => {
  const modelId = sanitizeText(req.body?.modelId, 80);
  const targetPartId = sanitizeText(req.body?.targetPartId, 80);
  const prompt = sanitizeText(req.body?.prompt, 400);
  const explanation = sanitizeText(req.body?.explanation, 500);
  const rawOptions = Array.isArray(req.body?.options) ? req.body.options : [];
  if (!modelId || !prompt || rawOptions.length < 2) {
    res.status(400).json({ error: 'Model, question prompt, and answer options are required.' });
    return;
  }
  const q: CustomAnatomyQuizQuestion = {
    id: `aq-adm-${crypto.randomUUID().slice(0, 8)}`,
    modelId,
    targetPartId,
    prompt,
    options: [
      sanitizeText(rawOptions[0], 140) || 'Option A',
      sanitizeText(rawOptions[1], 140) || 'Option B',
      sanitizeText(rawOptions[2], 140) || 'Option C',
      sanitizeText(rawOptions[3], 140) || 'Option D',
    ],
    correctIndex: Math.min(3, Math.max(0, Number(req.body?.correctIndex) || 0)),
    explanation,
  };
  if (!Array.isArray(store.anatomyQuizQuestions)) store.anatomyQuizQuestions = [];
  store.anatomyQuizQuestions.push(q);
  logActivity('Admin', 'Added 3D Quiz Question', modelId);
  saveStore(store);
  res.status(201).json({ question: q });
});

app.delete('/api/admin/anatomy/quiz/:id', requireAdmin, (req, res) => {
  const id = sanitizeText(req.params.id, 80);
  store.anatomyQuizQuestions = (store.anatomyQuizQuestions || []).filter((q) => q.id !== id);
  logActivity('Admin', 'Deleted 3D Quiz Question', id);
  saveStore(store);
  res.json({ deleted: true });
});

// ---------- Free 2D & 3D Image Generator (Pollinations Free Public Tier) ----------

const IMAGE_STYLE_PROMPTS: Record<string, Record<string, string>> = {
  '2d': {
    'flat-medical': 'clean 2D flat medical textbook illustration, crisp vector shapes, balanced nursing education colors, uncluttered white background, high clarity, no watermark',
    diagram: 'clean 2D educational scientific diagram, clear anatomical shapes and sharp outlines, modern textbook visual style, crisp white background, no watermark',
    vector: 'sleek 2D minimal vector illustration, sharp geometric contours, refined medical blue and soft neutral palette, studio quality, no watermark',
    watercolor: 'soft 2D watercolor painting illustration, gentle translucent washes, artistic paper texture, calm refined colors, no watermark',
    sketch: 'fine 2D ink and pencil notebook sketch illustration, clean cross-hatching, medical study journal aesthetic, off-white paper, no watermark',
    anime: 'clean 2D cel-shaded anime cartoon illustration, expressive linework, vibrant balanced lighting, modern art style, no watermark',
  },
  '3d': {
    'realistic-3d': 'photorealistic 3D studio render, physically based materials, global illumination, soft reflections, shallow depth of field, ultra-detailed octane render quality, no watermark',
    'medical-3d': 'high-detail 3D scientific medical anatomy model render, clean translucent studio shaders, accurate contours, soft medical blue rim lighting, dark navy backdrop, no watermark',
    'pixar-3d': 'smooth stylized 3D animated render, soft subsurface scattering, rounded charming proportions, warm studio key light, clean background, no watermark',
    'isometric-3d': 'detailed 3D isometric clay diorama render, matte tactile materials, soft ambient occlusion shadows, miniature scene lighting, clean palette, no watermark',
    'glass-3d': 'sleek 3D translucent blue glassmorphism render, refractive crystal edges, soft glowing studio highlights, clean minimal backdrop, no watermark',
    'cinematic-3d': 'cinematic photorealistic 3D render, dramatic volumetric lighting, rich textures, crisp rim light, filmic color grading, high detail, no watermark',
  },
};

const IMAGE_ASPECT_SIZES: Record<string, { width: number; height: number }> = {
  '1:1': { width: 768, height: 768 },
  '4:3': { width: 896, height: 672 },
  '3:4': { width: 672, height: 896 },
  '16:9': { width: 960, height: 540 },
};

const imageRateBuckets = new Map<string, number[]>();

function checkImageRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const windowMs = 60_000;
  const maxPerWindow = 8;
  const now = Date.now();
  const prev = (imageRateBuckets.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (prev.length >= maxPerWindow) {
    const oldest = prev[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    imageRateBuckets.set(ip, prev);
    return { allowed: false, retryAfterSeconds };
  }
  prev.push(now);
  imageRateBuckets.set(ip, prev);
  return { allowed: true, retryAfterSeconds: 0 };
}

async function fetchPollinationsImage(
  enhancedPrompt: string,
  width: number,
  height: number,
  seed: number,
  model: string,
  timeoutMs: number
): Promise<{ buffer: Buffer; mimeType: string } | { status: number; detail: string }> {
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=${width}&height=${height}&seed=${seed}&model=${encodeURIComponent(model)}&nologo=true`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'image/*' },
    });
    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    if (!upstream.ok) {
      let detail = `Upstream returned HTTP ${upstream.status}`;
      try {
        const text = (await upstream.text()).slice(0, 220);
        if (text) detail = text;
      } catch {
        // ignore
      }
      return { status: upstream.status, detail };
    }
    if (!contentType.startsWith('image/')) {
      return { status: 502, detail: 'Upstream free-tier service did not return an image.' };
    }
    const arr = await upstream.arrayBuffer();
    const buffer = Buffer.from(arr);
    if (buffer.length < 1024) {
      return { status: 502, detail: 'Received an incomplete image from the free-tier service.' };
    }
    return { buffer, mimeType: contentType.split(';')[0] || 'image/jpeg' };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { status: 504, detail: 'Free-tier image generation timed out.' };
    }
    return { status: 503, detail: err instanceof Error ? err.message : 'Network error reaching free-tier service.' };
  } finally {
    clearTimeout(timer);
  }
}

app.post('/api/images/generate', async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkImageRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    res.status(429).json({
      error: `Free-tier rate limit reached (max 8 images/minute). Please wait ${rate.retryAfterSeconds}s and try again.`,
    });
    return;
  }

  const prompt = sanitizeText(req.body?.prompt, 320);
  if (prompt.length < 3) {
    res.status(400).json({ error: 'Please describe the image you want (at least 3 characters).' });
    return;
  }

  const dimension = req.body?.dimension === '2d' ? '2d' : '3d';
  const dimStyles = IMAGE_STYLE_PROMPTS[dimension];
  const requestedStyle = sanitizeText(req.body?.style, 40);
  const style = Object.prototype.hasOwnProperty.call(dimStyles, requestedStyle)
    ? requestedStyle
    : Object.keys(dimStyles)[0];

  const requestedAspect = sanitizeText(req.body?.aspect, 10);
  const aspect = Object.prototype.hasOwnProperty.call(IMAGE_ASPECT_SIZES, requestedAspect)
    ? requestedAspect
    : '1:1';
  const { width, height } = IMAGE_ASPECT_SIZES[aspect];

  const rawSeed = Number(req.body?.seed);
  const seed = Number.isFinite(rawSeed) && rawSeed > 0 ? Math.floor(rawSeed) % 10_000_000 : Math.floor(Math.random() * 1_000_000);
  const enhancedPrompt = `${prompt}, ${dimStyles[style]}`;

  // Try Pollinations flux model first, then retry with turbo fallback on transient 429/503/504
  const attempts = ['flux', 'turbo'];
  let lastError: { status: number; detail: string } = { status: 503, detail: 'Service busy.' };
  for (let i = 0; i < attempts.length; i++) {
    const model = attempts[i];
    const result = await fetchPollinationsImage(enhancedPrompt, width, height, seed, model, 28_000);
    if ('buffer' in result) {
      const imageDataUrl = `data:${result.mimeType};base64,${result.buffer.toString('base64')}`;
      res.json({
        imageDataUrl,
        mimeType: result.mimeType,
        prompt,
        enhancedPrompt,
        dimension,
        style,
        aspect,
        seed,
        model,
        provider: 'Pollinations Free Tier',
      });
      return;
    }
    lastError = result;
    if (i < attempts.length - 1 && (result.status === 429 || result.status >= 500)) {
      await new Promise((r) => setTimeout(r, 1200));
    }
  }

  if (lastError.status === 429) {
    res.status(429).json({
      error: 'The free public image generator is temporarily rate-limiting requests. Please wait 15–30 seconds and try again.',
    });
    return;
  }
  if (lastError.status === 504) {
    res.status(504).json({
      error: 'Free-tier image generation took too long during peak load. Please retry with a shorter prompt.',
    });
    return;
  }
  res.status(503).json({
    error: 'The free image-generation service is temporarily busy or unavailable. Please try again in a few moments.',
  });
});

// ---------- Serve Frontend via Vite (dev) or dist/ (production) ----------

async function start(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Study With Prince server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
