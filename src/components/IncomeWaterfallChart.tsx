import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { type MfiForecastResult, type WaterfallStep, formatKesM } from '../lib/mfiModel';

interface IncomeWaterfallChartProps {
  forecast: MfiForecastResult;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: WaterfallStep;
  }>;
}

const STEP_COLOR: Record<WaterfallStep['kind'], string> = {
  income: '#0f766e',
  cost: '#d97706',
  surplus: '#059669',
  deficit: '#dc2626',
};

function WaterfallTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const step = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-3 shadow-lg text-xs min-w-[215px]">
      <div className="font-semibold text-slate-900 pb-1.5 mb-1.5 border-b border-slate-100">
        {step.name}
      </div>
      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
        <span className="font-sans text-slate-600">Monthly Impact</span>
        <span
          className={`font-semibold ${
            step.amount >= 0 ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {formatKesM(step.amount, 2, true)}
        </span>
      </div>
      <p className="text-[11px] text-slate-500 mt-1.5">{step.description}</p>
    </div>
  );
}

export function IncomeWaterfallChart({ forecast }: IncomeWaterfallChartProps) {
  const { waterfall, incomeStatement } = forecast;

  return (
    <section
      id="waterfall"
      aria-labelledby="waterfall-chart-heading"
      className="rounded-xl border border-mfi-border bg-white p-6 flex flex-col justify-between scroll-mt-24"
    >
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
          <div>
            <h2 id="waterfall-chart-heading" className="text-base font-semibold text-mfi-ink tracking-tight">
              Monthly Income Waterfall
            </h2>
            <p className="text-xs text-mfi-ink-muted mt-0.5">
              Interest income bridged to net operating surplus (KES Millions)
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-700" aria-hidden="true" />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-600" aria-hidden="true" />
              Outflow
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className={`w-2.5 h-2.5 rounded-xs ${
                  incomeStatement.monthlyNetSurplus >= 0 ? 'bg-emerald-600' : 'bg-red-600'
                }`}
                aria-hidden="true"
              />
              Net
            </span>
          </div>
        </div>

        <div className="w-full h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={waterfall}
              margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
              barCategoryGap="22%"
            >
              <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis
                dataKey="shortName"
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
                tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={52}
                tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                tickFormatter={(v: number) => `${v.toFixed(0)}M`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
                content={<WaterfallTooltip />}
              />
              <ReferenceLine y={0} stroke="#64748b" strokeWidth={1.2} />
              <Bar
                dataKey="range"
                radius={[4, 4, 4, 4]}
                maxBarSize={48}
                isAnimationActive={false}
              >
                {waterfall.map((entry) => (
                  <Cell key={entry.name} fill={STEP_COLOR[entry.kind]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Compact P&L Bridge Table */}
      <div className="mt-4 pt-3 border-t border-slate-100 divide-y divide-slate-100 text-xs">
        {waterfall.map((s) => (
          <div
            key={s.name}
            className={`py-1.5 flex items-center justify-between gap-3 ${
              s.kind === 'surplus' || s.kind === 'deficit' ? 'font-semibold' : ''
            }`}
          >
            <span className="text-slate-700 truncate">{s.name}</span>
            <span
              className={`font-mono tabular-nums whitespace-nowrap shrink-0 ${
                s.amount >= 0
                  ? s.kind === 'income'
                    ? 'text-teal-800'
                    : 'text-emerald-700'
                  : s.kind === 'deficit'
                    ? 'text-red-700'
                    : 'text-slate-700'
              }`}
            >
              {formatKesM(s.amount, 2, true)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
