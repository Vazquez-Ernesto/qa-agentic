import { useLanguage } from '../i18n/LanguageContext.tsx';

const REPO_URL = 'https://github.com/Vazquez-Ernesto/qa-agentic';

export function Header() {
  const { t, lang, toggle } = useLanguage();
  return (
    <header className="header">
      <div>
        <p className="eyebrow">agentic-qa</p>
        <h1>{t.title}</h1>
        <p className="lede">{t.lede}</p>
      </div>
      <nav className="header__links" aria-label="Project links">
        <button type="button" className="lang-toggle" onClick={toggle} aria-label={t.switchLabel}
          lang={lang === 'en' ? 'es' : 'en'}>
          {t.switchTo}
        </button>
        <a href="./allure/index.html">{t.allure}</a>
        <a href={REPO_URL}>{t.source}</a>
      </nav>
    </header>
  );
}
