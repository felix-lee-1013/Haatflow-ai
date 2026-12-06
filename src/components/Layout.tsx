import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Moon,
  Sun,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  Menu,
} from 'lucide-react';
import { useHaatFlow } from '../context/HaatFlowContext';

export const ALL_PUBLIC_ROUTES = [
  { path: '/', label: 'Home & Quick-Nav', labelBn: 'হোম ও কুইক-ন্যাভ', group: 'Core' },
  { path: '/app', label: 'Seller OS Workspace', labelBn: 'সেলার অপারেটিং সিস্টেম', group: 'Core' },
  { path: '/demo-user', label: 'Guided Seller Sandbox', labelBn: 'সেলার ডেমো স্যান্ডবক্স', group: 'Demo' },
  { path: '/demo-admin', label: 'Guided Admin Sandbox', labelBn: 'অ্যাডমিন ডেমো স্যান্ডবক্স', group: 'Demo' },
  { path: '/admin', label: 'Platform Admin & RBAC', labelBn: 'প্ল্যাটফর্ম অ্যাডমিন ও RBAC', group: 'Operations' },
  { path: '/audit', label: 'SHA-256 Audit Ledger', labelBn: 'অপরিবর্তনীয় অডিট লেজার', group: 'Governance' },
  { path: '/security', label: 'Security & Guardrails', labelBn: 'সিকিউরিটি ও গার্ডরেইল', group: 'Governance' },
  { path: '/data', label: 'Data, ERD & Sovereignty', labelBn: 'ডেটা ও সার্বভৌমত্ব', group: 'Engineering' },
  { path: '/architecture', label: 'Multi-Agent Architecture', labelBn: 'মাল্টি-এজেন্ট আর্কিটেকচার', group: 'Engineering' },
  { path: '/presentation', label: 'Executive Presentation', labelBn: 'এক্সিকিউটিভ প্রেজেন্টেশন', group: 'Decks' },
  { path: '/pitchdeck', label: 'Investor Pitch Deck', labelBn: 'ইনভেস্টর পিচ ডেক', group: 'Decks' },
  { path: '/docs', label: 'Product & API Docs', labelBn: 'প্রোডাক্ট ও API ডক্স', group: 'Engineering' },
  { path: '/prompt', label: 'Master Prompt & Matrix', labelBn: 'মাস্টার প্রম্পট ও ম্যাট্রিক্স', group: 'Governance' },
];

export const Layout: React.FC<{ children: React.ReactNode; fullWidth?: boolean }> = ({
  children,
  fullWidth = false,
}) => {
  const { pathname } = useLocation();
  const { lang, setLang, t, theme, toggleTheme, activeRole, setActiveRole, toasts, dismissToast } = useHaatFlow();
  const [hubOpen, setHubOpen] = useState(false);

  const primaryNav = [
    { path: '/app', label: t('Workspace', 'ওয়ার্কস্পেস') },
    { path: '/demo-user', label: t('Seller Demo', 'সেলার ডেমো') },
    { path: '/admin', label: t('Admin Ops', 'অ্যাডমিন') },
    { path: '/audit', label: t('Audit & Trust', 'অডিট') },
    { path: '/pitchdeck', label: t('Pitch Deck', 'পিচ ডেক') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-emerald-900 dark:text-emerald-400 whitespace-nowrap shrink-0"
          >
            HaatFlow AI
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {primaryNav.map((item) => {
              const active = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'border-emerald-700 text-emerald-900 dark:border-emerald-400 dark:text-emerald-300'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Compact Judge Hub & Bilingual Control */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              aria-label="Toggle language"
            >
              {lang === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}
            </button>

            <button
              type="button"
              onClick={() => setHubOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0"
            >
              <Menu className="h-3.5 w-3.5 lg:hidden" />
              <span>{t('Routes & Judge Hub', 'সব রুট ও জাজ হাব')}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${hubOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Judge & Evaluator Quick-Nav Drawer */}
        {hubOpen && (
          <div className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-lg">
            <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {t('Active Role View:', 'সক্রিয় রোল:')}
                  </span>
                  <div className="inline-flex rounded-md border border-slate-200 p-0.5 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setActiveRole('seller')}
                      className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                        activeRole === 'seller'
                          ? 'bg-emerald-800 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Seller Demo
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveRole('admin')}
                      className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                        activeRole === 'admin'
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Platform Admin
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                    <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHubOpen(false)}
                    className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Close navigation menu"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {ALL_PUBLIC_ROUTES.map((route) => {
                  const active = pathname === route.path;
                  return (
                    <Link
                      key={route.path}
                      to={route.path}
                      onClick={() => setHubOpen(false)}
                      className={`flex flex-col rounded-lg border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {route.path} · {route.group}
                      </span>
                      <span className="mt-0.5 text-xs font-semibold truncate">
                        {lang === 'bn' ? route.labelBn : route.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className={fullWidth ? 'flex-1 w-full' : 'flex-1 mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6'}>
        {children}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 dark:text-slate-400 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">HaatFlow AI</span>
            <span aria-hidden="true">·</span>
            <span>Zero to Launch · AI Builders Congress 2026</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/docs" className="hover:text-slate-900 dark:hover:text-white">
              {t('Documentation', 'ডকুমেন্টেশন')}
            </Link>
            <Link to="/security" className="hover:text-slate-900 dark:hover:text-white">
              {t('Security & Sovereignty', 'সিকিউরিটি ও সার্বভৌমত্ব')}
            </Link>
            <Link to="/audit" className="hover:text-slate-900 dark:hover:text-white">
              {t('Audit Ledger', 'অডিট লেজার')}
            </Link>
            <Link to="/prompt" className="hover:text-slate-900 dark:hover:text-white">
              {t('Master Prompt', 'মাস্টার প্রম্পট')}
            </Link>
          </div>
        </div>
      </footer>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />}
              {toast.type === 'warning' && <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />}
              {toast.type === 'error' && <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />}
              {toast.type === 'info' && <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />}
              <span className="flex-1 leading-relaxed">{toast.title}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
