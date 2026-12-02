// UI copy in English and Spanish. Pure data + functions: unit tested, no React.
import type { Category } from '../../../src/analysis/category.ts';
import type { StatusTone } from '../lib/format.ts';

export type Lang = 'en' | 'es';
export const LANGS: readonly Lang[] = ['en', 'es'];

export interface Messages {
  dateLocale: string;
  switchTo: string;
  switchLabel: string;
  title: string;
  lede: string;
  allure: string;
  source: string;
  loading: string;
  loadError: string;
  loadErrorHint: string;
  noRuns: string;
  updated: (date: string) => string;
  tiles: {
    expected: string; expectedDetail: (ok: number, total: number) => string;
    planted: string; plantedDetail: string;
    problems: string; problemsDetail: string;
    attention: string; attentionDetail: (runs: number) => string;
  };
  trend: {
    title: string; aria: (runs: number) => string; run: string; started: string; total: string;
    showTable: string; segments: Record<'passed' | 'plantedDetected' | 'problems', string>;
  };
  verdicts: {
    title: string; intro: (runs: number) => string; none: string;
    failedIn: (failed: number, observed: number) => string; next: string;
    category: Record<Category, string>;
    /** Spanish view explains the category itself; English shows the analyzer's own reason. */
    reason?: Record<Category, string>;
    action?: Record<Category, string>;
  };
  findings: { title: string; intro: string; check: string; what: string; expected: string; actual: string };
  results: {
    title: (date: string) => string; status: string; browser: string; all: string;
    test: string; duration: string; empty: string; tone: Record<StatusTone, string>;
  };
  footer: string;
}

const en: Messages = {
  dateLocale: 'en-GB',
  switchTo: 'Español',
  switchLabel: 'Ver en español',
  title: 'Quality dashboard',
  lede: 'Governed Playwright runs on Firefox and Chromium, cross-view oracles and a rule-based BugAnalyzer that separates product defects from flaky tests and environment noise.',
  allure: 'Allure report',
  source: 'Source on GitHub',
  loading: 'Loading run history…',
  loadError: 'Could not load the run history.',
  loadErrorHint: 'Locally, generate it with',
  noRuns: 'No runs recorded yet. Run npm run test:e2e first.',
  updated: (date) => `Data generated ${date}`,
  tiles: {
    expected: 'Behaved as expected', expectedDetail: (ok, total) => `${ok} of ${total} tests in the latest run`,
    planted: 'Planted defects detected', plantedDetail: 'Known bugs the suite must keep catching',
    problems: 'Problems', problemsDetail: 'Unexpected failures in the latest run',
    attention: 'Need attention', attentionDetail: (runs) => `BugAnalyzer verdicts over ${runs} runs`,
  },
  trend: {
    title: 'Runs over time', aria: (runs) => `Stacked results of the last ${runs} runs`, run: 'Run',
    started: 'Started', total: 'Total', showTable: 'Show as table',
    segments: { passed: 'Passed', plantedDetected: 'Planted defects detected', problems: 'Problems' },
  },
  verdicts: {
    title: 'BugAnalyzer verdicts',
    intro: (runs) => `Deterministic rules over the last ${runs} runs. A single failure is never called a product defect.`,
    none: 'Nothing needs attention: every test behaved consistently.',
    failedIn: (failed, observed) => `Failed in ${failed} of ${observed} runs.`, next: 'Next action',
    category: {
      'product-defect-candidate': 'Product defect candidate', 'planted-defect-lost': 'Planted defect lost',
      flaky: 'Flaky', environment: 'Environment', 'insufficient-evidence': 'Insufficient evidence',
    },
  },
  findings: {
    title: 'FunctionalValidator findings',
    intro: 'Cross-view oracles of the latest run. Each one produced a screenshot and a bug-report draft for human review.',
    check: 'Check', what: 'What', expected: 'Expected', actual: 'Actual',
  },
  results: {
    title: (date) => `Latest run · ${date}`, status: 'Status', browser: 'Browser', all: 'All',
    test: 'Test', duration: 'Duration', empty: 'No tests match these filters.',
    tone: { good: 'Passed', detected: 'Planted defect detected', critical: 'Problem', neutral: 'Skipped' },
  },
  footer: 'Governed automation: runs only against authorized practice targets (SauceDemo). No customer sites, no real personal data, no purchases. Every candidate defect is reproduced by a human before it is reported.',
};

const es: Messages = {
  dateLocale: 'es-AR',
  switchTo: 'English',
  switchLabel: 'View in English',
  title: 'Dashboard de calidad',
  lede: 'Corridas de Playwright gobernadas en Firefox y Chromium, oráculos entre vistas y un BugAnalyzer basado en reglas que separa los defectos del producto de los tests inestables y del ruido del entorno.',
  allure: 'Reporte Allure',
  source: 'Código en GitHub',
  loading: 'Cargando el historial de corridas…',
  loadError: 'No se pudo cargar el historial de corridas.',
  loadErrorHint: 'En local, generalo con',
  noRuns: 'Todavía no hay corridas. Ejecutá primero npm run test:e2e.',
  updated: (date) => `Datos generados el ${date}`,
  tiles: {
    expected: 'Se comportó como se esperaba', expectedDetail: (ok, total) => `${ok} de ${total} tests en la última corrida`,
    planted: 'Defectos sembrados detectados', plantedDetail: 'Bugs conocidos que la suite tiene que seguir atrapando',
    problems: 'Problemas', problemsDetail: 'Fallos inesperados en la última corrida',
    attention: 'Requieren atención', attentionDetail: (runs) => `Veredictos del BugAnalyzer sobre ${runs} corridas`,
  },
  trend: {
    title: 'Corridas en el tiempo', aria: (runs) => `Resultados apilados de las últimas ${runs} corridas`, run: 'Corrida',
    started: 'Inicio', total: 'Total', showTable: 'Ver como tabla',
    segments: { passed: 'Pasados', plantedDetected: 'Defectos sembrados detectados', problems: 'Problemas' },
  },
  verdicts: {
    title: 'Veredictos del BugAnalyzer',
    intro: (runs) => `Reglas deterministas sobre las últimas ${runs} corridas. Un fallo aislado nunca se considera un defecto del producto.`,
    none: 'Nada requiere atención: todos los tests se comportaron de forma consistente.',
    failedIn: (failed, observed) => `Falló en ${failed} de ${observed} corridas.`, next: 'Próxima acción',
    category: {
      'product-defect-candidate': 'Posible defecto del producto', 'planted-defect-lost': 'Defecto sembrado perdido',
      flaky: 'Inestable (flaky)', environment: 'Entorno', 'insufficient-evidence': 'Evidencia insuficiente',
    },
    reason: {
      'product-defect-candidate': 'Falló de la misma forma en corridas consecutivas.',
      'planted-defect-lost': 'Un test marcado con test.fail() pasó: el defecto sembrado no se reprodujo.',
      flaky: 'Falló y después pasó con el mismo código.',
      environment: 'Fallo de infraestructura (timeout, red o navegador), no de una aserción.',
      'insufficient-evidence': 'No hay suficientes corridas fallidas consistentes para concluir.',
    },
    action: {
      'product-defect-candidate': 'Reproducilo a mano 3 veces, después escribí el reporte y corré npm run lint:report.',
      'planted-defect-lost': 'El defecto conocido ya no se reproduce: verificalo a mano y actualizá o quitá el test.fail().',
      flaky: 'Arreglá el test (esperas, oráculo, datos) antes de confiar en él. No lo reportes como defecto del producto.',
      environment: 'Volvé a correrlo y revisá la red, la carga de la máquina y el estado del sitio. No es un defecto del producto.',
      'insufficient-evidence': 'Volvé a correr el spec (npx playwright test <archivo> --repeat-each=3) para juntar evidencia.',
    },
  },
  findings: {
    title: 'Hallazgos del FunctionalValidator',
    intro: 'Oráculos entre vistas de la última corrida. Cada uno generó una captura y un borrador de bug report para revisión humana.',
    check: 'Chequeo', what: 'Qué', expected: 'Esperado', actual: 'Obtenido',
  },
  results: {
    title: (date) => `Última corrida · ${date}`, status: 'Estado', browser: 'Navegador', all: 'Todos',
    test: 'Test', duration: 'Duración', empty: 'Ningún test coincide con estos filtros.',
    tone: { good: 'Pasó', detected: 'Defecto sembrado detectado', critical: 'Problema', neutral: 'Omitido' },
  },
  footer: 'Automatización gobernada: corre solo contra sitios de práctica autorizados (SauceDemo). Sin sitios de clientes, sin datos personales reales, sin compras. Cada posible defecto lo reproduce una persona antes de reportarlo.',
};

export const MESSAGES: Record<Lang, Messages> = { en, es };

/** Saved choice first, then the browser language; English otherwise. */
export function initialLang(saved: string | null, browserLanguage: string | undefined): Lang {
  if (saved === 'en' || saved === 'es') return saved;
  return browserLanguage?.toLowerCase().startsWith('es') ? 'es' : 'en';
}
