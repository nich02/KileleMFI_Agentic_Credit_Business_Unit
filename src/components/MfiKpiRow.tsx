import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { type MfiForecastResult, formatKesM } from '../lib/mfiModel';

interface MfiKpiRowProps {
  forecast: MfiForecastResult;
}

export function MfiKpiRow({ forecast }: MfiKpiRowProps) {
  const { balanceSheet, incomeStatement, comparisons } = forecast;

  const liq = comparisons.find((c) => c.key === 'liquidity')!;
  const car = comparisons.find((c) => c.key === 'car')!;
  const par = comparisons.find((c) => c.key === 'par')!;
  const surplusPositive = incomeStatement.monthlyNetSurplus >= 0;

  return (
    <section
      aria-label="Key prudential and profitability metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* KPI 1: Liquidity Ratio % */}
      <div
        className={`rounded-xl border p-5 flex flex-col justify-between ${
          liq.passes ? 'border-mfi-border bg-white' : 'border-red-300 bg-red-50/40'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Liquidity Ratio</p>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                liq.passes ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {liq.passes ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {liq.passes ? 'Pass' : 'Breach'}
            </span>
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              liq.passes ? 'text-slate-900' : 'text-red-700'
            }`}
          >
            {balanceSheet.liquidityRatioPct.toFixed(1)}%
          </p>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-slate-500">
            KES {balanceSheet.remainingLiquidAssets.toFixed(1)}M cash
          </span>
          <span className={liq.passes ? 'text-emerald-700' : 'text-red-700'}>
            {liq.bufferPp >= 0 ? `+${liq.bufferPp.toFixed(1)}` : liq.bufferPp.toFixed(1)} pp
          </span>
        </div>
      </div>

      {/* KPI 2: Capital Adequacy Ratio % */}
      <div
        className={`rounded-xl border p-5 flex flex-col justify-between ${
          car.passes ? 'border-mfi-border bg-white' : 'border-red-300 bg-red-50/40'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Capital Adequacy (CAR)</p>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                car.passes ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {car.passes ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {car.passes ? 'Pass' : 'Breach'}
            </span>
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              car.passes ? 'text-slate-900' : 'text-red-700'
            }`}
          >
            {balanceSheet.carPct.toFixed(1)}%
          </p>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-slate-500">
            RWA KES {balanceSheet.rwa.toFixed(0)}M
          </span>
          <span className={car.passes ? 'text-emerald-700' : 'text-red-700'}>
            {car.bufferPp >= 0 ? `+${car.bufferPp.toFixed(1)}` : car.bufferPp.toFixed(1)} pp
          </span>
        </div>
      </div>

      {/* KPI 3: Projected PAR > 30 Days % */}
      <div
        className={`rounded-xl border p-5 flex flex-col justify-between ${
          par.passes ? 'border-mfi-border bg-white' : 'border-red-300 bg-red-50/40'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Projected PAR &gt; 30d</p>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                par.passes ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {par.passes ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {par.passes ? 'Pass' : 'Breach'}
            </span>
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              par.passes ? 'text-slate-900' : 'text-red-700'
            }`}
          >
            {balanceSheet.adjustedParPct.toFixed(2)}%
          </p>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-slate-500">
            ECL KES {balanceSheet.expectedCreditLossProvision.toFixed(1)}M
          </span>
          <span className={par.passes ? 'text-emerald-700' : 'text-red-700'}>
            {par.bufferPp >= 0 ? `${par.bufferPp.toFixed(2)} pp left` : `${Math.abs(par.bufferPp).toFixed(2)} pp over`}
          </span>
        </div>
      </div>

      {/* KPI 4: Monthly Net Surplus (KES M) */}
      <div
        className={`rounded-xl border p-5 flex flex-col justify-between ${
          surplusPositive ? 'border-mfi-border bg-white' : 'border-amber-300 bg-amber-50/40'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Monthly Net Surplus</p>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                surplusPositive ? 'text-emerald-700' : 'text-amber-800'
              }`}
            >
              {surplusPositive ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {surplusPositive ? 'Surplus' : 'Deficit'}
            </span>
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              surplusPositive ? 'text-slate-900' : 'text-amber-900'
            }`}
          >
            {formatKesM(incomeStatement.monthlyNetSurplus, 2, true)}
          </p>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-slate-500">
            NIM {incomeStatement.netInterestMarginPct.toFixed(1)}%
          </span>
          <span className="text-slate-600">
            ROA {incomeStatement.annualizedRoaPct.toFixed(1)}%
          </span>
        </div>
      </div>
    </section>
  );
}
