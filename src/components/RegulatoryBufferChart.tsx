import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MfiForecastResult, RegulatoryMetricComparison } from '../lib/mfiModel';

interface RegulatoryBufferChartProps {
  forecast: MfiForecastResult;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: RegulatoryMetricComparison;
  }>;
}

function BufferTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-3 shadow-lg text-xs min-w-[220px]">
      <div className="font-semibold text-slate-900 pb-2 mb-2 border-b border-slate-100 flex items-center justify-between gap-3">
        <span>{item.label}</span>
        <span className={item.passes ? 'text-emerald-700' : 'text-red-700'}>
          {item.passes ? 'Pass' : 'Breach'}
        </span>
      </div>
      <div className="space-y-1.5 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-slate-600">Projected</span>
          <span className={`font-semibold ${item.passes ? 'text-slate-900' : 'text-red-700'}`}>
            {item.actualPct.toFixed(2)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-slate-600">
            {item.operator === 'min' ? 'Statutory Floor' : 'Statutory Ceiling'}
          </span>
          <span className="text-slate-700">{item.thresholdPct.toFixed(1)}%</span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-slate-100">
          <span className="font-sans text-slate-600">
            {item.passes ? 'Headroom' : 'Shortfall / Excess'}
          </span>
          <span className={`font-semibold ${item.passes ? 'text-emerald-700' : 'text-red-700'}`}>
            {item.bufferPp >= 0 ? `+${item.bufferPp.toFixed(2)}` : item.bufferPp.toFixed(2)} pp
          </span>
        </div>
      </div>
    </div>
  );
}

export function RegulatoryBufferChart({ forecast }: RegulatoryBufferChartProps) {
  const { comparisons } = forecast;

  return (
    <section
      id="ratios"
      aria-labelledby="buffer-chart-heading"
      className="rounded-xl border border-mfi-border bg-white p-6 flex flex-col justify-between scroll-mt-24"
    >
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
          <div>
            <h2 id="buffer-chart-heading" className="text-base font-semibold text-mfi-ink tracking-tight">
              Regulatory Buffer vs. Statutory Limits
            </h2>
            <p className="text-xs text-mfi-ink-muted mt-0.5">
              Projected prudential ratios compared with CBK/SASRA floors &amp; ceilings
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
              Compliant
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-600" aria-hidden="true" />
              Breach
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-300" aria-hidden="true" />
              Limit
            </span>
          </div>
        </div>

        <div className="w-full h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisons}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
              barGap={4}
              barCategoryGap="24%"
            >
              <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis
                type="number"
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                tickFormatter={(v: number) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="shortLabel"
                axisLine={false}
                tickLine={false}
                width={98}
                tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
                content={<BufferTooltip />}
              />
              <Bar
                dataKey="actualPct"
                name="Projected"
                radius={[0, 4, 4, 0]}
                maxBarSize={18}
                isAnimationActive={false}
              >
                {comparisons.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.passes ? '#059669' : '#dc2626'}
                  />
                ))}
              </Bar>
              <Bar
                dataKey="thresholdPct"
                name="Statutory Limit"
                fill="#cbd5e1"
                radius={[0, 4, 4, 0]}
                maxBarSize={18}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Compact Tabular Summary Ledger */}
      <div className="mt-4 pt-3 border-t border-slate-100 divide-y divide-slate-100 text-xs">
        {comparisons.map((c) => (
          <div key={c.key} className="py-1.5 flex items-center justify-between gap-3">
            <span className="text-slate-700 truncate">{c.label}</span>
            <span className="font-mono tabular-nums whitespace-nowrap shrink-0 flex items-center gap-3">
              <span className="text-slate-400">
                {c.operator === 'min' ? '≥' : '≤'} {c.thresholdPct.toFixed(1)}%
              </span>
              <span className={`font-semibold w-14 text-right ${c.passes ? 'text-slate-900' : 'text-red-700'}`}>
                {c.actualPct.toFixed(1)}%
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
