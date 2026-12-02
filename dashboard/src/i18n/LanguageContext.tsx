import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { initialLang, MESSAGES, type Lang, type Messages } from './messages.ts';

const STORAGE_KEY = 'agentic-qa.lang';

interface LanguageValue {
  lang: Lang;
  t: Messages;
  toggle: () => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

// Storage can be blocked (private mode, disabled site data): the language just stops being remembered.
function readSaved(): string | null {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function save(lang: Lang): void {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* not remembered, still works */ }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => initialLang(readSaved(), navigator.language));

  useEffect(() => {
    document.documentElement.lang = lang;
    save(lang);
  }, [lang]);

  const toggle = () => setLang((current) => (current === 'en' ? 'es' : 'en'));
  return <LanguageContext.Provider value={{ lang, t: MESSAGES[lang], toggle }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return value;
}
