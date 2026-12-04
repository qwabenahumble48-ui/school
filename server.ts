import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');

// Session signing key from env, or ephemeral in-memory random 32-byte key
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const ALLOWED_ENQUIRY_TYPES = [
  'General Enquiry',
  'Admission Enquiry',
  'Academic Information',
  'School Fees',
  'Other',
] as const;

interface EnquiryRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  enquiryType: string;
  subject: string;
  message: string;
  isRead: boolean;
  emailSent: boolean;
  emailProvider: string;
  createdAt: string;
}

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

// Simple sliding-window rate limiter per IP for contact submissions
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 6;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function assertSafeDataPath(targetPath: string): void {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  ensureDataDir();
  assertSafeDataPath(filePath);
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFileAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  assertSafeDataPath(filePath);
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createSessionToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000,
    jti: crypto.randomUUID(),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/xoewanqo';

function getFormspreeEndpoint(): string | null {
  const raw =
    process.env.FORMSPREE_ENDPOINT !== undefined
      ? process.env.FORMSPREE_ENDPOINT.trim()
      : DEFAULT_FORMSPREE_ENDPOINT;

  if (!raw) return null;

  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'formspree.io' &&
      /^\/f\/[a-zA-Z0-9_-]+$/.test(parsed.pathname)
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function getEmailConfigurationStatus(): {
  configured: boolean;
  provider: 'formspree' | 'resend' | 'smtp' | 'none';
  recipientSet: boolean;
} {
  const formspreeEndpoint = getFormspreeEndpoint();
  const recipient = (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim();
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim());
  const hasSmtp = Boolean(
    (process.env.SMTP_HOST || '').trim() &&
      (process.env.SMTP_USER || '').trim() &&
      (process.env.SMTP_PASS || '').trim()
  );

  if (formspreeEndpoint) {
    return { configured: true, provider: 'formspree', recipientSet: true };
  }
  if (recipient && hasResend) {
    return { configured: true, provider: 'resend', recipientSet: true };
  }
  if (recipient && hasSmtp) {
    return { configured: true, provider: 'smtp', recipientSet: true };
  }
  return { configured: false, provider: 'none', recipientSet: Boolean(recipient) };
}

async function sendEnquiryNotificationEmail(enquiry: EnquiryRecord): Promise<{
  sent: boolean;
  provider: string;
  reason?: string;
}> {
  const formspreeEndpoint = getFormspreeEndpoint();
  const recipient = (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim();
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim());
  const hasSmtp = Boolean(
    (process.env.SMTP_HOST || '').trim() &&
      (process.env.SMTP_USER || '').trim() &&
      (process.env.SMTP_PASS || '').trim()
  );

  if (!formspreeEndpoint && !(recipient && (hasResend || hasSmtp))) {
    return {
      sent: false,
      provider: 'none',
      reason: 'Formspree endpoint or server email delivery credentials are not configured.',
    };
  }

  const accraTime = new Intl.DateTimeFormat('en-GH', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Africa/Accra',
  }).format(new Date(enquiry.createdAt));

  const emailSubjectLine =
    enquiry.subject && enquiry.subject !== `${enquiry.enquiryType} — ${enquiry.fullName}`
      ? `[Pedal Prestige Enquiry] ${enquiry.enquiryType}: ${enquiry.subject}`
      : `[Pedal Prestige Enquiry] ${enquiry.enquiryType} — ${enquiry.fullName}`;

  const textBody = [
    'NEW ENQUIRY - PEDAL PRESTIGE SCHOOL',
    '====================================',
    `Reference: ${enquiry.referenceCode}`,
    `Date & Time (Ghana/GMT): ${accraTime}`,
    `Enquiry Type: ${enquiry.enquiryType}`,
    '',
    'SENDER DETAILS',
    `Full Name: ${enquiry.fullName}`,
    `Email Address: ${enquiry.email}`,
    `Phone Number: ${enquiry.phone}`,
    '',
    'MESSAGE',
    enquiry.message,
  ].join('\n');

  let formspreeSent = false;
  let formspreeReason: string | undefined;

  if (formspreeEndpoint) {
    try {
      const response = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: enquiry.fullName,
          email: enquiry.email,
          _replyto: enquiry.email,
          phone: enquiry.phone,
          enquiryType: enquiry.enquiryType,
          _subject: emailSubjectLine,
          message: enquiry.message,
          referenceCode: enquiry.referenceCode,
          submittedAt: accraTime,
        }),
      });

      if (response.ok) {
        formspreeSent = true;
      } else {
        const errText = await response.text();
        console.error('Formspree delivery failed:', response.status, errText);
        formspreeReason = `Formspree returned status ${response.status}.`;
      }
    } catch (err) {
      console.error('Formspree network error:', err);
      formspreeReason = 'Network error contacting Formspree.';
    }
  }

  let secondarySent = false;
  let secondaryProvider = 'none';

  if (recipient && hasResend) {
    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    const fromAddress = (process.env.SMTP_FROM || 'Pedal Prestige School <onboarding@resend.dev>').trim();

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: enquiry.email,
        subject: emailSubjectLine,
        text: textBody,
      }),
    });

    if (response.ok) {
      secondarySent = true;
      secondaryProvider = 'resend';
    } else {
      const errText = await response.text();
      console.error('Resend API email delivery failed:', response.status, errText);
    }
  } else if (recipient && hasSmtp) {
    const port = Number.parseInt(process.env.SMTP_PORT || '587', 10);
    const transporter = nodemailer.createTransport({
      host: (process.env.SMTP_HOST || '').trim(),
      port: Number.isFinite(port) ? port : 587,
      secure: port === 465,
      auth: {
        user: (process.env.SMTP_USER || '').trim(),
        pass: (process.env.SMTP_PASS || '').trim(),
      },
    });

    await transporter.sendMail({
      from: (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim(),
      to: recipient,
      replyTo: enquiry.email,
      subject: emailSubjectLine,
      text: textBody,
    });

    secondarySent = true;
    secondaryProvider = 'smtp';
  }

  if (formspreeSent) {
    return { sent: true, provider: 'formspree' };
  }
  if (secondarySent) {
    return { sent: true, provider: secondaryProvider };
  }

  return {
    sent: false,
    provider: formspreeEndpoint ? 'formspree' : 'none',
    reason: formspreeReason || 'Email delivery failed.',
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number.parseInt(process.env.PORT || '3000', 10) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Public health & delivery capability check (exposes no secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    const emailConfig = getEmailConfigurationStatus();
    res.json({
      status: 'ok',
      emailDeliveryConfigured: emailConfig.configured,
      emailProvider: emailConfig.provider,
    });
  });

  // Server-side Geocoding proxy (avoids browser CORS trap on Google Geocoding REST API)
  app.get('/api/geocode', async (req: Request, res: Response) => {
    const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';
    if (address.length < 3 || address.length > 240) {
      res.status(400).json({ error: 'Valid address query parameter is required.' });
      return;
    }

    const mapsKey = (
      process.env.GOOGLE_MAPS_API_KEY ||
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      ''
    ).trim();

    if (!mapsKey) {
      res.status(503).json({ error: 'Google Maps API key is not configured.' });
      return;
    }

    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&region=gh&key=${encodeURIComponent(mapsKey)}`;
      const upstream = await fetch(url);
      if (upstream.status === 429) {
        res.status(429).json({ status: 'OVER_QUERY_LIMIT' });
        return;
      }
      const data = (await upstream.json()) as {
        status?: string;
        results?: Array<{
          formatted_address?: string;
          geometry?: { location?: { lat?: number; lng?: number } };
        }>;
      };

      if (data.status === 'OVER_QUERY_LIMIT') {
        res.status(429).json({ status: 'OVER_QUERY_LIMIT' });
        return;
      }

      const top = data.results?.[0];
      const lat = top?.geometry?.location?.lat;
      const lng = top?.geometry?.location?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        res.status(404).json({ status: data.status || 'ZERO_RESULTS' });
        return;
      }

      res.json({
        status: 'OK',
        lat,
        lng,
        formattedAddress: top?.formatted_address || address,
      });
    } catch {
      res.status(502).json({ error: 'Failed to query Geocoding service.' });
    }
  });

  // Public enquiry submission endpoint
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many enquiries submitted recently. Please wait a few minutes before trying again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    // Honeypot check (bots typically fill hidden fields)
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Submission rejected by spam protection.' });
      return;
    }

    // Timing check to deter instant automated bots
    if (typeof body.formDwellMs === 'number' && body.formDwellMs < 800) {
      res.status(400).json({ error: 'Please review your message briefly before submitting.' });
      return;
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const enquiryType = typeof body.enquiryType === 'string' ? body.enquiryType.trim() : '';
    const rawSubject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Full Name must be between 2 and 120 characters.' });
      return;
    }
    if (!isValidEmail(email) || email.length > 160) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (phone.length < 7 || phone.length > 30) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (!(ALLOWED_ENQUIRY_TYPES as readonly string[]).includes(enquiryType)) {
      res.status(400).json({ error: 'Please select a valid enquiry type.' });
      return;
    }
    if (rawSubject.length > 160) {
      res.status(400).json({ error: 'Subject must be 160 characters or fewer.' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
      return;
    }

    const subject = rawSubject || `${enquiryType} — ${fullName}`;
    const referenceCode = `PPS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const record: EnquiryRecord = {
      id: crypto.randomUUID(),
      referenceCode,
      fullName,
      email,
      phone,
      enquiryType,
      subject,
      message,
      isRead: false,
      emailSent: false,
      emailProvider: 'none',
      createdAt: new Date().toISOString(),
    };

    try {
      const emailResult = await sendEnquiryNotificationEmail(record);
      record.emailSent = emailResult.sent;
      record.emailProvider = emailResult.provider;
    } catch (err) {
      console.error('Error sending enquiry email:', err);
      record.emailSent = false;
      record.emailProvider = 'error';
    }

    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    enquiries.unshift(record);
    writeJsonFileAtomic(ENQUIRIES_FILE, enquiries);

    res.status(201).json({
      saved: true,
      referenceCode: record.referenceCode,
      emailSent: record.emailSent,
      emailProvider: record.emailProvider,
      createdAt: record.createdAt,
    });
  });

  // Admin authentication status
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envPasscodeSet = Boolean((process.env.ADMIN_ACCESS_CODE || '').trim());
    const storedAdmin = readJsonFile<AdminCredentialRecord | null>(ADMIN_FILE, null);
    const emailConfig = getEmailConfigurationStatus();

    res.json({
      needsInitialSetup: !envPasscodeSet && storedAdmin === null,
      authMode: envPasscodeSet ? 'env_passcode' : 'claimed_password',
      emailDeliveryConfigured: emailConfig.configured,
      emailProvider: emailConfig.provider,
      adminRecipientConfigured: emailConfig.recipientSet,
    });
  });

  // First-run admin password claim (only active if ADMIN_ACCESS_CODE is unset and no admin exists yet)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envPasscodeSet = Boolean((process.env.ADMIN_ACCESS_CODE || '').trim());
    if (envPasscodeSet) {
      res.status(403).json({
        error: 'Admin passcode is managed via server environment configuration.',
      });
      return;
    }

    const existingAdmin = readJsonFile<AdminCredentialRecord | null>(ADMIN_FILE, null);
    if (existingAdmin !== null) {
      res.status(409).json({ error: 'Administrator password has already been claimed.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    writeJsonFileAtomic(ADMIN_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    } satisfies AdminCredentialRecord);

    const token = createSessionToken();
    res.status(201).json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter your administrator password.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_ACCESS_CODE || '').trim();
    if (envPasscode) {
      if (!timingSafeStringEqual(password, envPasscode)) {
        res.status(401).json({ error: 'Incorrect administrator passcode.' });
        return;
      }
      res.json({ token: createSessionToken() });
      return;
    }

    const storedAdmin = readJsonFile<AdminCredentialRecord | null>(ADMIN_FILE, null);
    if (!storedAdmin) {
      res.status(400).json({ error: 'Administrator password has not been set up yet.' });
      return;
    }

    const candidateHash = hashPassword(password, storedAdmin.salt);
    if (!timingSafeStringEqual(candidateHash, storedAdmin.hash)) {
      res.status(401).json({ error: 'Incorrect administrator password.' });
      return;
    }

    res.json({ token: createSessionToken() });
  });

  // Protected Admin Enquiry Management Endpoints
  app.get('/api/admin/enquiries', requireAdminAuth, (_req: Request, res: Response) => {
    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const emailConfig = getEmailConfigurationStatus();
    res.json({
      enquiries,
      emailDeliveryConfigured: emailConfig.configured,
      emailProvider: emailConfig.provider,
      adminRecipientConfigured: emailConfig.recipientSet,
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = req.params.id;
    const body = req.body as Record<string, unknown> | undefined;
    if (typeof body?.isRead !== 'boolean') {
      res.status(400).json({ error: 'isRead boolean value is required.' });
      return;
    }

    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const index = enquiries.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    enquiries[index] = {
      ...enquiries[index],
      isRead: body.isRead,
    };
    writeJsonFileAtomic(ENQUIRIES_FILE, enquiries);
    res.json({ enquiry: enquiries[index] });
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = req.params.id;
    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const filtered = enquiries.filter((item) => item.id !== id);
    if (filtered.length === enquiries.length) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    writeJsonFileAtomic(ENQUIRIES_FILE, filtered);
    res.json({ deleted: true, id });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Pedal Prestige School server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
