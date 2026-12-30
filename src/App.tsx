import { useMemo, useState } from 'react';
import { Menu, RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_MFI_INPUTS,
  INSTITUTION_NAME,
  INSTITUTION_TAGLINE,
  type MfiScenarioInputs,
  type OperationalInputs,
  type RegulatoryGuardrails,
  calculateMfiForecast,
  mfiInputsKey,
} from './lib/mfiModel';
import { KileleLogoMark } from './components/KileleLogo';
import { MfiSidebarControls } from './components/MfiSidebarControls';
import { ComplianceBanner } from './components/ComplianceBanner';
import { MfiKpiRow } from './components/MfiKpiRow';
import { RegulatoryBufferChart } from './components/RegulatoryBufferChart';
import { IncomeWaterfallChart } from './components/IncomeWaterfallChart';

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#ratios', label: 'Prudential Ratios' },
  { href: '#waterfall', label: 'Income Waterfall' },
  { href: '#baseline', label: 'Baseline' },
];

export default function App() {
  const [inputs, setInputs] = useState<MfiScenarioInputs>(DEFAULT_MFI_INPUTS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const forecast = useMemo(() => calculateMfiForecast(inputs), [inputs]);
  const isDefault = mfiInputsKey(inputs) === mfiInputsKey(DEFAULT_MFI_INPUTS);

  const handleLeverChange = <K extends keyof OperationalInputs>(
    key: K,
    value: number
  ) => {
    setInputs((prev) => ({
      ...prev,
      levers: {
        ...prev.levers,
        [key]: value,
      },
    }));
  };

  const handleGuardrailChange = <K extends keyof RegulatoryGuardrails>(
    key: K,
    value: number
  ) => {
    setInputs((prev) => ({
      ...prev,
      guardrails: {
        ...prev.guardrails,
        [key]: value,
      },
    }));
  };

  const handleReset = () => {
    setInputs(DEFAULT_MFI_INPUTS);
    setMobileMenuOpen(false);
  };

  const handleApplySuggestedFix = () => {
    if (!forecast.suggestedFix) return;
    setInputs((prev) => ({
      ...prev,
      levers: { ...forecast.suggestedFix!.levers },
    }));
  };

  return (
    <div className="min-h-screen bg-mfi-canvas text-mfi-ink flex flex-col">
      {/* Branded Kilele Microfinance Top Header Menu Bar */}
      <header className="sticky top-0 z-30 bg-mfi-canopy text-white border-b-2 border-mfi-gold-soft/90">
        <div className="h-[62px] px-5 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark & wordmark */}
          <a
            href="#overview"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-md"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <KileleLogoMark size={30} variant="inverted" />
            <span>{INSTITUTION_NAME}</span>
          </a>

          {/* Zone 2: Primary navigation menu bar */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-teal-100/90"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="py-1 border-b-2 border-transparent hover:border-amber-400 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary utility action + mobile drawer trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              disabled={isDefault}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                isDefault
                  ? 'border-teal-600/60 text-teal-200/50 bg-teal-900/30 cursor-not-allowed'
                  : 'border-amber-400/80 text-mfi-deep bg-amber-400 hover:bg-amber-300 cursor-pointer'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Baseline
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-teal-100 hover:bg-teal-800/60 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-teal-800/80 bg-mfi-deep px-5 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-teal-100 hover:text-amber-300 transition-colors border-b border-teal-900/60 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleReset}
              disabled={isDefault}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-400 px-3.5 py-2 text-xs font-semibold text-mfi-deep disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Baseline
            </button>
          </nav>
        )}
      </header>

      {/* Main Layout: Left Sidebar + Right Analytics Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        <MfiSidebarControls
          inputs={inputs}
          forecast={forecast}
          isDefault={isDefault}
          onLeverChange={handleLeverChange}
          onGuardrailChange={handleGuardrailChange}
          onReset={handleReset}
        />

        <main id="overview" className="flex-1 min-w-0 px-5 py-6 sm:px-8 sm:py-7 lg:py-8 scroll-mt-20">
          <div className="max-w-[1160px] mx-auto space-y-6">
            {/* Page Heading */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-1">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-mfi-ink">
                  MFI Ops &amp; Regulatory Guardrail Studio
                </h1>
                <p className="text-sm text-mfi-ink-muted mt-1">
                  {INSTITUTION_TAGLINE} · Real-time portfolio, liquidity, and CBK/SASRA compliance simulator.
                </p>
              </div>
              <p className="text-xs text-mfi-ink-muted font-mono tabular-nums whitespace-nowrap shrink-0">
                Book KES {forecast.balanceSheet.totalLoanBook.toFixed(0)}M · Deposits KES 650M
              </p>
            </div>

            {/* High-Visibility Guardrail Status Banner */}
            <ComplianceBanner
              forecast={forecast}
              onApplySuggestedFix={handleApplySuggestedFix}
            />

            {/* Top Row: 4 KPI Cards */}
            <MfiKpiRow forecast={forecast} />

            {/* Middle Section: Two Side-by-Side Interactive Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
              <RegulatoryBufferChart forecast={forecast} />
              <IncomeWaterfallChart forecast={forecast} />
            </div>
          </div>
        </main>
      </div>

      {/* Institutional Kilele Microfinance Footer */}
      <footer className="bg-mfi-deep text-teal-100/80 border-t border-teal-900/70">
        <div className="px-5 sm:px-8 py-8 max-w-[1520px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 pb-6 border-b border-teal-900/80">
            <div className="space-y-2.5 max-w-sm">
              <div className="inline-flex items-center gap-2.5 text-white font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                <KileleLogoMark size={24} variant="inverted" />
                <span>{INSTITUTION_NAME}</span>
              </div>
              <p className="text-xs text-teal-100/70 leading-relaxed">
                Internal balance sheet, liquidity, and credit-risk modeling studio supporting real-time treasury and lending decisions under CBK Microfinance &amp; SASRA prudential standards.
              </p>
            </div>

            <div className="flex flex-wrap gap-10 sm:gap-14 text-xs">
              <div className="space-y-2">
                <p className="font-semibold text-white">Navigation</p>
                <ul className="space-y-1.5 text-teal-100/75">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="hover:text-amber-300 transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-white">Framework</p>
                <ul className="space-y-1.5 text-teal-100/75">
                  <li>CBK Microfinance Guidelines</li>
                  <li>SASRA Prudential Standards</li>
                  <li>Reporting Currency: KES Millions</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-teal-200/60">
            <p>© 2026 {INSTITUTION_NAME}. All figures modeled in KES Millions.</p>
            <p>Interactive scenario simulation for internal planning purposes.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
