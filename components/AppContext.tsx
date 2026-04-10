'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { getTranslations } from '@/lib/i18n';

interface AppContextProps {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: ReturnType<typeof getTranslations>;
  toast: string;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextProps | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('es');
  const [toast, setToast] = useState('');

  const t = getTranslations(locale);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  return (
    <AppContext.Provider value={{ locale, setLocale, t, toast, showToast }}>
      {children}
      {toast && <div className="toast">✓ {toast}</div>}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
