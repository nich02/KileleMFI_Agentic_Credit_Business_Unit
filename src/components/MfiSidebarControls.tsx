import { RotateCcw } from 'lucide-react';
import {
  INSTITUTIONAL_BASELINE,
  type MfiForecastResult,
  type MfiScenarioInputs,
  type OperationalInputs,
  type RegulatoryGuardrails,
} from '../lib/mfiModel';

interface MfiSidebarControlsProps {
  inputs: MfiScenarioInputs;
  forecast: MfiForecastResult;
  isDefault: boolean;
  onLeverChange: <K extends keyof OperationalInputs>(key: K, value: number) => void;
  onGuardrailChange: <K extends keyof RegulatoryGuardrails>(key: K, value: number) => void;
  onReset: () => void;
}

function sliderBackground(
  value: number,
  min: number,
  max: number,
  activeColor: string
): string {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return `linear-gradient(to right, ${activeColor} 0%, ${activeColor} ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`;
}

export function MfiSidebarControls({
  inputs,
  forecast,
  isDefault,
  onLeverChange,
  onGuardrailChange,
  onReset,
}: MfiSidebarControlsProps) {
  const { levers, guardrails } = inputs;
  const { balanceSheet, comparisons, passesAll } = forecast;
  const activeColor = passesAll ? '#0b4f4a' : '#dc2626';

  const statusMap = new Map(comparisons.map((c) => [c.key, c.passes]));

  const leverSliderClass = `studio-slider ${!passesAll ? 'studio-slider-danger' : ''}`;

  return (
    <aside
      aria-label="Operational levers and regulatory guardrails"
      className="w-full lg:w-[332px] xl:w-[356px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-mfi-border lg:sticky lg:top-[64px] lg:h-[calc(100vh-64px)] lg:overflow-y-auto"
    >
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 tracking-tight">
              Operational Levers
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              All values in KES Millions unless noted.
            </p>
          </div>
          {!isDefault && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded px-1.5 py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        {/* 5 Operational Levers */}
        <section className="space-y-5 pt-5 border-t border-slate-200/80" aria-label="Lending and risk levers">
          {/* 1. New Monthly Loan Disbursements */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="lever-disbursements" className="text-[13px] font-medium text-slate-800">
                Monthly Disbursements
              </label>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                KES {levers.newDisbursements}M
              </span>
            </div>
            <input
              id="lever-disbursements"
              type="range"
              min={20}
              max={150}
              step={5}
              value={levers.newDisbursements}
              onChange={(e) => onLeverChange('newDisbursements', Number(e.target.value))}
              style={{ background: sliderBackground(levers.newDisbursements, 20, 150, activeColor) }}
              className={leverSliderClass}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
              <span>20M</span>
              <span className="font-sans text-slate-500">
                Book: KES {balanceSheet.totalLoanBook.toFixed(0)}M
              </span>
              <span>150M</span>
            </div>
          </div>

          {/* 2. Average Effective Lending Yield */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="lever-yield" className="text-[13px] font-medium text-slate-800">
                Effective Lending Yield
              </label>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                {levers.lendingYieldPct.toFixed(1)}% p.a.
              </span>
            </div>
            <input
              id="lever-yield"
              type="range"
              min={14}
              max={28}
              step={0.5}
              value={levers.lendingYieldPct}
              onChange={(e) => onLeverChange('lendingYieldPct', Number(e.target.value))}
              style={{ background: sliderBackground(levers.lendingYieldPct, 14, 28, activeColor) }}
              className={leverSliderClass}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
              <span>14.0%</span>
              <span className="font-sans text-slate-500">
                Spread: +{(levers.lendingYieldPct - INSTITUTIONAL_BASELINE.costOfFundsPct).toFixed(1)}%
              </span>
              <span>28.0%</span>
            </div>
          </div>

          {/* 3. Mobile / Digital Loan Share (M-Pesa) */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="lever-digital" className="text-[13px] font-medium text-slate-800">
                Mobile / Digital Share (M-Pesa)
              </label>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                {levers.digitalSharePct}%
              </span>
            </div>
            <input
              id="lever-digital"
              type="range"
              min={10}
              max={90}
              step={5}
              value={levers.digitalSharePct}
              onChange={(e) => onLeverChange('digitalSharePct', Number(e.target.value))}
              style={{ background: sliderBackground(levers.digitalSharePct, 10, 90, activeColor) }}
              className={leverSliderClass}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
              <span>10%</span>
              <span className="font-sans text-slate-500">
                {balanceSheet.digitalParSurchargePct > 0
                  ? `+${balanceSheet.digitalParSurchargePct.toFixed(2)}% PAR sensitivity`
                  : 'Within 60% PAR neutral band'}
              </span>
              <span>90%</span>
            </div>
          </div>

          {/* 4. Single-Borrower Max Exposure Limit */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="lever-borrower" className="text-[13px] font-medium text-slate-800">
                Single-Borrower Limit
              </label>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                KES {levers.singleBorrowerMax.toFixed(1)}M
              </span>
            </div>
            <input
              id="lever-borrower"
              type="range"
              min={1}
              max={15}
              step={0.5}
              value={levers.singleBorrowerMax}
              onChange={(e) => onLeverChange('singleBorrowerMax', Number(e.target.value))}
              style={{ background: sliderBackground(levers.singleBorrowerMax, 1, 15, activeColor) }}
              className={leverSliderClass}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
              <span>1.0M</span>
              <span className="font-sans text-slate-500">
                {balanceSheet.singleBorrowerConcentrationPct.toFixed(2)}% of Core Capital
              </span>
              <span>15.0M</span>
            </div>
          </div>

          {/* 5. PAR > 30 Days Stress Shock */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="lever-shock" className="text-[13px] font-medium text-slate-800">
                PAR &gt; 30d Stress Shock
              </label>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                +{levers.parStressShockPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="lever-shock"
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={levers.parStressShockPct}
              onChange={(e) => onLeverChange('parStressShockPct', Number(e.target.value))}
              style={{ background: sliderBackground(levers.parStressShockPct, 0, 10, activeColor) }}
              className={leverSliderClass}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
              <span>0.0%</span>
              <span className="font-sans text-slate-500">
                ECL: KES {balanceSheet.expectedCreditLossProvision.toFixed(1)}M
              </span>
              <span>+10.0%</span>
            </div>
          </div>
        </section>

        {/* Configurable Prudential Regulatory Guardrails */}
        <section
          className="space-y-3.5 pt-5 border-t border-slate-200/80"
          aria-labelledby="prudential-rules-heading"
        >
          <div>
            <h3 id="prudential-rules-heading" className="text-xs font-semibold text-slate-700">
              Prudential Guardrails
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              CBK Microfinance / SASRA thresholds
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="guard-liquidity" className="block text-[11px] text-slate-600">
                Min Liquidity (%)
              </label>
              <input
                id="guard-liquidity"
                type="number"
                min={5}
                max={60}
                step={0.5}
                value={guardrails.minLiquidityRatioPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  onGuardrailChange('minLiquidityRatioPct', Number.isFinite(v) ? Math.min(60, Math.max(1, v)) : 1);
                }}
                className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums focus:outline-none focus:ring-2 ${
                  statusMap.get('liquidity')
                    ? 'border-slate-300 bg-white text-slate-900 focus:border-teal-700 focus:ring-teal-700/15'
                    : 'border-red-300 bg-red-50/50 text-red-900 focus:border-red-600 focus:ring-red-600/15'
                }`}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="guard-car" className="block text-[11px] text-slate-600">
                Min CAR (%)
              </label>
              <input
                id="guard-car"
                type="number"
                min={4}
                max={40}
                step={0.5}
                value={guardrails.minCarPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  onGuardrailChange('minCarPct', Number.isFinite(v) ? Math.min(40, Math.max(1, v)) : 1);
                }}
                className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums focus:outline-none focus:ring-2 ${
                  statusMap.get('car')
                    ? 'border-slate-300 bg-white text-slate-900 focus:border-teal-700 focus:ring-teal-700/15'
                    : 'border-red-300 bg-red-50/50 text-red-900 focus:border-red-600 focus:ring-red-600/15'
                }`}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="guard-par" className="block text-[11px] text-slate-600">
                Max PAR &gt; 30d (%)
              </label>
              <input
                id="guard-par"
                type="number"
                min={1}
                max={25}
                step={0.5}
                value={guardrails.maxParPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  onGuardrailChange('maxParPct', Number.isFinite(v) ? Math.min(25, Math.max(0.5, v)) : 0.5);
                }}
                className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums focus:outline-none focus:ring-2 ${
                  statusMap.get('par')
                    ? 'border-slate-300 bg-white text-slate-900 focus:border-teal-700 focus:ring-teal-700/15'
                    : 'border-red-300 bg-red-50/50 text-red-900 focus:border-red-600 focus:ring-red-600/15'
                }`}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="guard-conc" className="block text-[11px] text-slate-600">
                Max Single Borr. (%)
              </label>
              <input
                id="guard-conc"
                type="number"
                min={1}
                max={25}
                step={0.5}
                value={guardrails.maxSingleBorrowerPct}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  onGuardrailChange('maxSingleBorrowerPct', Number.isFinite(v) ? Math.min(25, Math.max(0.5, v)) : 0.5);
                }}
                className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums focus:outline-none focus:ring-2 ${
                  statusMap.get('concentration')
                    ? 'border-slate-300 bg-white text-slate-900 focus:border-teal-700 focus:ring-teal-700/15'
                    : 'border-red-300 bg-red-50/50 text-red-900 focus:border-red-600 focus:ring-red-600/15'
                }`}
              />
            </div>
          </div>
        </section>

        {/* Institutional Baseline Ledger */}
        <section
          id="baseline"
          className="space-y-2.5 pt-5 border-t border-mfi-border-soft scroll-mt-24"
          aria-labelledby="baseline-heading"
        >
          <h3 id="baseline-heading" className="text-xs font-semibold text-slate-700">
            Balance Sheet Baseline
          </h3>
          <dl className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <dt>Core Capital (Tier 1)</dt>
              <dd className="font-mono tabular-nums text-slate-900">KES 180.0M</dd>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <dt>Customer Deposits</dt>
              <dd className="font-mono tabular-nums text-slate-900">KES 650.0M</dd>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <dt>Initial Liquid Assets</dt>
              <dd className="font-mono tabular-nums text-slate-900">KES 165.0M</dd>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <dt>Existing Loan Book</dt>
              <dd className="font-mono tabular-nums text-slate-900">KES 620.0M</dd>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <dt>Cost of Funds / Monthly OpEx</dt>
              <dd className="font-mono tabular-nums text-slate-900">8.5% · 14.5M</dd>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <dt>Baseline PD / LGD</dt>
              <dd className="font-mono tabular-nums text-slate-900">4.5% · 50%</dd>
            </div>
          </dl>
        </section>
      </div>
    </aside>
  );
}
