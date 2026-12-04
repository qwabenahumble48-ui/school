import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MailOpen,
  Phone,
  RefreshCw,
  Settings,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { EASE_EDITORIAL } from './MotionPrimitives';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AdminEnquiry {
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

interface AdminStatusResponse {
  needsInitialSetup: boolean;
  authMode: 'env_passcode' | 'claimed_password';
  emailDeliveryConfigured: boolean;
  emailProvider: 'formspree' | 'resend' | 'smtp' | 'none';
  adminRecipientConfigured: boolean;
}

export function AdminPortalModal({ isOpen, onClose }: AdminPortalModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'inbox' | 'setup'>('inbox');
  const [filterMode, setFilterMode] = useState<'all' | 'unread' | 'read'>('all');
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    setStatusLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/status');
      if (!res.ok) throw new Error('Failed to load admin status');
      const data = (await res.json()) as AdminStatusResponse;
      setStatusInfo(data);
    } catch {
      setAuthError('Unable to reach server administration endpoint.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const fetchEnquiries = useCallback(async (authToken: string) => {
    setInboxLoading(true);
    setInboxError(null);
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Failed to load enquiries');
      const data = (await res.json()) as {
        enquiries: AdminEnquiry[];
        emailDeliveryConfigured: boolean;
        emailProvider: 'formspree' | 'resend' | 'smtp' | 'none';
        adminRecipientConfigured: boolean;
      };
      setEnquiries(data.enquiries);
      setStatusInfo((prev) =>
        prev
          ? {
              ...prev,
              emailDeliveryConfigured: data.emailDeliveryConfigured,
              emailProvider: data.emailProvider,
              adminRecipientConfigured: data.adminRecipientConfigured,
            }
          : prev
      );
      if (data.enquiries.length > 0) {
        setSelectedId((prev) =>
          prev && data.enquiries.some((e) => e.id === prev) ? prev : data.enquiries[0].id
        );
      } else {
        setSelectedId(null);
      }
    } catch {
      setInboxError('Could not load submitted enquiries.');
    } finally {
      setInboxLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    fetchStatus();
  }, [isOpen, fetchStatus]);

  useEffect(() => {
    if (isOpen && token) {
      fetchEnquiries(token);
    }
  }, [isOpen, token, fetchEnquiries]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authSubmitting || !statusInfo) return;

    setAuthError(null);

    if (statusInfo.needsInitialSetup) {
      if (password.length < 8) {
        setAuthError('Please choose a password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setAuthError('Please enter your administrator password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = statusInfo.needsInitialSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleToggleRead = async (enquiry: AdminEnquiry) => {
    if (!token || actionBusyId) return;
    setActionBusyId(enquiry.id);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(enquiry.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isRead: !enquiry.isRead }),
      });
      if (!res.ok) throw new Error('Update failed');
      const data = (await res.json()) as { enquiry: AdminEnquiry };
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enquiry.id ? data.enquiry : item))
      );
    } catch {
      setInboxError('Unable to update enquiry status.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token || actionBusyId) return;
    setActionBusyId(id);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error('Delete failed');
      setEnquiries((prev) => {
        const remaining = prev.filter((item) => item.id !== id);
        if (selectedId === id) {
          setSelectedId(remaining[0]?.id ?? null);
          setMobileShowDetail(false);
        }
        return remaining;
      });
    } catch {
      setInboxError('Unable to delete enquiry.');
    } finally {
      setActionBusyId(null);
    }
  };

  const filteredEnquiries = useMemo(() => {
    if (filterMode === 'unread') return enquiries.filter((e) => !e.isRead);
    if (filterMode === 'read') return enquiries.filter((e) => e.isRead);
    return enquiries;
  }, [enquiries, filterMode]);

  const unreadCount = useMemo(
    () => enquiries.filter((e) => !e.isRead).length,
    [enquiries]
  );

  const selectedEnquiry = useMemo(
    () => enquiries.find((e) => e.id === selectedId) ?? null,
    [enquiries, selectedId]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Pedal Prestige School Staff Admin Portal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05193E]/80 p-2 sm:p-6 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            className="flex h-[92dvh] sm:h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 sm:gap-4 border-b border-white/15 bg-[#08265C] px-4 py-3.5 sm:px-5 sm:py-4 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFC928] text-[#08265C]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold truncate">
                Staff Admin Portal
              </h2>
              <p className="text-xs text-white/75 truncate">
                Pedal Prestige School — Enquiry Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {token && (
              <button
                type="button"
                onClick={() => {
                  setToken(null);
                  setEnquiries([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Staff Admin Portal"
              className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!token ? (
          <div className="flex flex-1 items-center justify-center overflow-y-auto p-6 bg-[#F2F6FC]">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              {statusLoading ? (
                <div className="flex items-center justify-center py-10 text-sm text-slate-600 gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#08265C]" />
                  Checking administrator status...
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#138A52]">
                      {statusInfo?.needsInitialSetup
                        ? 'Initial Administrator Setup'
                        : 'Authorized Access Only'}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#08265C]">
                      {statusInfo?.needsInitialSetup
                        ? 'Claim Admin Password'
                        : 'Administrator Sign In'}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {statusInfo?.needsInitialSetup
                        ? 'No ADMIN_ACCESS_CODE environment variable is set yet. Create a strong administrator password (minimum 8 characters) to secure the school enquiry inbox.'
                        : 'Enter your school administrator password or passcode to view and manage enquiries.'}
                    </p>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-sm font-medium text-[#08265C]"
                    >
                      {statusInfo?.needsInitialSetup ? 'New Admin Password' : 'Password / Passcode'}
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-base sm:text-sm text-[#08265C] focus:outline-none focus:ring-2 focus:ring-[#FFC928]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {statusInfo?.needsInitialSetup && (
                    <div>
                      <label
                        htmlFor="admin-password-confirm"
                        className="block text-sm font-medium text-[#08265C]"
                      >
                        Confirm Admin Password
                      </label>
                      <input
                        id="admin-password-confirm"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-[#08265C] focus:outline-none focus:ring-2 focus:ring-[#FFC928]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-3 text-sm font-semibold text-[#08265C] hover:bg-[#F2B705] disabled:opacity-60 cursor-pointer"
                  >
                    {authSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : statusInfo?.needsInitialSetup ? (
                      'Save Password & Open Dashboard'
                    ) : (
                      'Sign In to Dashboard'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Dashboard Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F2F6FC] px-5 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('inbox')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'inbox'
                      ? 'bg-[#08265C] text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Inbox className="h-4 w-4" aria-hidden="true" />
                  <span>Enquiries</span>
                  <span className="font-mono tabular-nums">({enquiries.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('setup')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'setup'
                      ? 'bg-[#08265C] text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Email &amp; Backend Setup
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-600 tabular-nums">
                  Unread: <strong className="text-[#08265C]">{unreadCount}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => fetchEnquiries(token)}
                  disabled={inboxLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#08265C] hover:bg-slate-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${inboxLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            {activeTab === 'setup' ? (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div
                  className={`rounded-xl border p-5 ${
                    statusInfo?.emailDeliveryConfigured
                      ? 'border-[#138A52]/30 bg-[#138A52]/5'
                      : 'border-amber-200 bg-amber-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {statusInfo?.emailDeliveryConfigured ? (
                      <CheckCircle2 className="h-5 w-5 text-[#138A52] shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#08265C]">
                        {statusInfo?.emailDeliveryConfigured
                          ? `Email Notifications Active (${statusInfo.emailProvider.toUpperCase()})`
                          : 'Email Notifications Not Yet Configured'}
                      </h3>
                      <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                        {statusInfo?.emailDeliveryConfigured
                          ? statusInfo.emailProvider === 'formspree'
                            ? 'Every new contact form enquiry is saved here and forwarded to your connected Formspree email endpoint (https://formspree.io/f/xoewanqo).'
                            : 'Every new contact form enquiry is saved here and emailed directly to your configured ADMIN_NOTIFICATION_EMAIL.'
                          : 'Enquiries submitted through the website are saved safely in this Admin Portal, but automated email forwarding requires environment variables on the server.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-5 space-y-3">
                    <h4 className="font-semibold text-[#08265C]">
                      1. Email Forwarding &amp; Secrets Configuration
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Formspree forwarding is active by default. You can optionally override or add server-side email transports in your Secrets panel:
                    </p>
                    <ul className="space-y-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 overflow-x-auto">
                      <li>FORMSPREE_ENDPOINT=https://formspree.io/f/xoewanqo</li>
                      <li>ADMIN_ACCESS_CODE=your-strong-passcode</li>
                      <li className="text-slate-500 pt-1"># Optional Resend API:</li>
                      <li>ADMIN_NOTIFICATION_EMAIL=pedalprestige@gmail.com</li>
                      <li>RESEND_API_KEY=re_...</li>
                      <li className="text-slate-500 pt-1"># Optional Gmail / SMTP:</li>
                      <li>SMTP_HOST=smtp.gmail.com</li>
                      <li>SMTP_PORT=587</li>
                      <li>SMTP_USER=pedalprestige@gmail.com</li>
                      <li>SMTP_PASS=your-app-password</li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-5 space-y-3">
                    <h4 className="font-semibold text-[#08265C]">
                      2. Update School Details &amp; Photos
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Edit <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">src/config/schoolConfig.ts</code> to update:
                    </p>
                    <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700">
                      <li>Verified phone numbers, email, and exact campus street address</li>
                      <li>Confirmed WhatsApp number (<code className="font-mono">whatsapp.phoneNumber</code> &amp; <code className="font-mono">isConfigured: true</code>)</li>
                      <li>Official school logo image path (<code className="font-mono">identity.logoUrl</code>)</li>
                      <li>Actual campus &amp; student photographs in the Gallery &amp; Programmes</li>
                    </ul>
                    <p className="text-xs text-slate-500 pt-1">
                      See <code className="font-mono">SETUP_GUIDE.md</code> in the repository root for optional Firebase Firestore &amp; Cloud Functions instructions.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
                {/* Left Enquiry List */}
                <div
                  className={`${
                    mobileShowDetail ? 'hidden md:flex' : 'flex'
                  } flex-1 md:flex-none w-full md:w-2/5 border-b md:border-b-0 md:border-r border-slate-200 flex-col overflow-hidden`}
                >
                  <div className="flex items-center gap-1 border-b border-slate-200 p-2.5 bg-white">
                    {(['all', 'unread', 'read'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFilterMode(mode)}
                        className={`flex-1 rounded-md px-2.5 py-2 sm:py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          filterMode === mode
                            ? 'bg-[#08265C] text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {inboxError && (
                    <div className="m-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                      {inboxError}
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                    {inboxLoading && enquiries.length === 0 ? (
                      <div className="flex items-center justify-center py-12 text-xs text-slate-500 gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading enquiries...
                      </div>
                    ) : filteredEnquiries.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-500">
                        No enquiries match this filter yet.
                      </div>
                    ) : (
                      filteredEnquiries.map((item) => {
                        const isSelected = item.id === selectedId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedId(item.id);
                              setMobileShowDetail(true);
                            }}
                            className={`w-full text-left p-4 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#F2F6FC]'
                                : 'bg-white hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] tabular-nums text-slate-500">
                                {item.referenceCode}
                              </span>
                              <span
                                className={`text-[11px] font-semibold ${
                                  item.isRead ? 'text-slate-400' : 'text-[#138A52]'
                                }`}
                              >
                                {item.isRead ? 'Read' : 'Unread'}
                              </span>
                            </div>
                            <p
                              className={`mt-1 text-sm truncate ${
                                item.isRead
                                  ? 'font-medium text-slate-700'
                                  : 'font-bold text-[#08265C]'
                              }`}
                            >
                              {item.fullName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600 truncate">
                              {item.enquiryType} · {item.subject}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Detail Reader */}
                <div
                  className={`${
                    mobileShowDetail ? 'flex' : 'hidden md:flex'
                  } flex-1 flex-col overflow-y-auto bg-white p-4 sm:p-6`}
                >
                  {selectedEnquiry && (
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="md:hidden mb-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F2F6FC] px-3 py-2 text-xs font-semibold text-[#08265C] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Back to Enquiries
                    </button>
                  )}
                  {selectedEnquiry ? (
                    <div className="space-y-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            <span className="font-mono tabular-nums text-[#08265C] font-semibold">
                              {selectedEnquiry.referenceCode}
                            </span>
                            <span aria-hidden="true" className="mx-2">
                              ·
                            </span>
                            <span>{selectedEnquiry.enquiryType}</span>
                            <span aria-hidden="true" className="mx-2">
                              ·
                            </span>
                            <span className="tabular-nums">
                              {new Date(selectedEnquiry.createdAt).toLocaleString()}
                            </span>
                          </p>
                          <h3 className="mt-2 font-display text-2xl font-bold text-[#08265C]">
                            {selectedEnquiry.subject}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={actionBusyId === selectedEnquiry.id}
                            onClick={() => handleToggleRead(selectedEnquiry)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#08265C] hover:bg-slate-50 cursor-pointer"
                          >
                            {selectedEnquiry.isRead ? (
                              <>
                                <Mail className="h-3.5 w-3.5" />
                                Mark Unread
                              </>
                            ) : (
                              <>
                                <MailOpen className="h-3.5 w-3.5 text-[#138A52]" />
                                Mark as Read
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={actionBusyId === selectedEnquiry.id}
                            onClick={() => handleDelete(selectedEnquiry.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Sender Contact Information */}
                      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-[#F2F6FC]/60 p-4 sm:grid-cols-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Sender Name
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#08265C]">
                            {selectedEnquiry.fullName}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Email Address
                          </p>
                          <a
                            href={`mailto:${selectedEnquiry.email}`}
                            className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#08265C] hover:text-[#138A52] hover:underline break-all"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            {selectedEnquiry.email}
                          </a>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Phone Number
                          </p>
                          <a
                            href={`tel:${selectedEnquiry.phone}`}
                            className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-[#08265C] hover:text-[#138A52] hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5 shrink-0" />
                            {selectedEnquiry.phone}
                          </a>
                        </div>
                      </div>

                      {/* Full Message */}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Message
                        </p>
                        <div className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-800">
                          {selectedEnquiry.message}
                        </div>
                      </div>

                      <p className="text-xs text-slate-500">
                        Email Alert Status:{' '}
                        {selectedEnquiry.emailSent
                          ? `Sent via ${selectedEnquiry.emailProvider}`
                          : 'Stored in Admin Inbox (email transport not configured)'}
                      </p>
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">
                      Select an enquiry from the list to read its full message.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
