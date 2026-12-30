import { ShieldAlert, ShieldCheck, Wrench } from 'lucide-react';
import type { MfiForecastResult } from '../lib/mfiModel';

interface ComplianceBannerProps {
  forecast: MfiForecastResult;
  onApplySuggestedFix: () => void;
}

export function ComplianceBanner({ forecast, onApplySuggestedFix }: ComplianceBannerProps) {
  const { passesAll, breaches, comparisons, suggestedFix } = forecast;

  if (passesAll) {
    const liq = comparisons.find((c) => c.key === 'liquidity');
    const car = comparisons.find((c) => c.key === 'car');
    const par = comparisons.find((c) => c.key === 'par');
    const conc = comparisons.find((c) => c.key === 'concentration');

    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-emerald-200 bg-emerald-50/90 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-emerald-950">
              All Prudential &amp; Risk Guardrails Satisfied — Safe to Disburse
            </p>
            <p className="text-xs text-emerald-800 mt-0.5 font-mono tabular-nums">
              Liquidity {liq?.actualPct.toFixed(1)}% · CAR {car?.actualPct.toFixed(1)}% · PAR {par?.actualPct.toFixed(2)}% · Single-Borrower {conc?.actualPct.toFixed(2)}%
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
          CBK/SASRA compliant
        </span>
      </div>
    );
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-red-950">
            Regulatory Alert — {breaches.length}{' '}
            {breaches.length === 1 ? 'Prudential Breach' : 'Prudential Breaches'} Active
          </p>
          <ul className="space-y-1 text-xs text-red-900">
            {breaches.map((b) => (
              <li key={b.key} className="leading-relaxed">
                {b.message}
              </li>
            ))}
          </ul>
          {suggestedFix && (
            <p className="text-xs text-red-800 pt-0.5 font-medium">
              {suggestedFix.summary}
            </p>
          )}
        </div>
      </div>

      {suggestedFix && (
        <button
          type="button"
          onClick={onApplySuggestedFix}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 hover:bg-red-800 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
        >
          <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
          Apply Suggested Fix
        </button>
      )}
    </div>
  );
}
