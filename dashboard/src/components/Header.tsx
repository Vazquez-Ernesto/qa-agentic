const REPO_URL = 'https://github.com/Vazquez-Ernesto/qa-agentic';

export function Header() {
  return (
    <header className="header">
      <div>
        <p className="eyebrow">agentic-qa</p>
        <h1>Quality dashboard</h1>
        <p className="lede">
          Governed Playwright runs on Firefox and Chromium, cross-view oracles and a rule-based BugAnalyzer that
          separates product defects from flaky tests and environment noise.
        </p>
      </div>
      <nav className="header__links" aria-label="Project links">
        <a href="./allure/index.html">Allure report</a>
        <a href={REPO_URL}>Source on GitHub</a>
      </nav>
    </header>
  );
}
