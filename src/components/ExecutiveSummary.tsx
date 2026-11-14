import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Scale,
  Receipt,
  Landmark,
  Wallet,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  ComparativeAnalysis,
  formatDeltaBRL,
  formatPercent,
} from '../lib/analytics';
import { RegimeDev, formatBRL } from '../lib/calc';

interface Props {
  analysis: ComparativeAnalysis;
  periodo: 'mensal' | 'anual';
  onSelectRegime?: (regime: RegimeDev) => void;
}

const TONE_STYLES = {
  emerald: {
    container: 'bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/40 border-emerald-200/90',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    accentText: 'text-emerald-800',
  },
  blue: {
    container: 'bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/40 border-blue-200/90',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-700 border-blue-200',
    accentText: 'text-blue-800',
  },
  amber: {
    container: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/30 border-amber-200/90',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700 border-amber-200',
    accentText: 'text-amber-800',
  },
  rose: {
    container: 'bg-gradient-to-br from-rose-50/90 via-white to-red-50/40 border-rose-200/90',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    iconBg: 'bg-rose-100 text-rose-700 border-rose-200',
    accentText: 'text-rose-800',
  },
} as const;

const INSIGHT_STYLES = {
  positive: {
    border: 'border-emerald-200/80 bg-emerald-50/50',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  info: {
    border: 'border-blue-200/80 bg-blue-50/50',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
  },
  warning: {
    border: 'border-amber-200/80 bg-amber-50/60',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  neutral: {
    border: 'border-slate-200/90 bg-slate-50/70',
    badge: 'bg-slate-200/80 text-slate-700 border-slate-300/80',
    dot: 'bg-slate-400',
  },
} as const;

export function ExecutiveSummary({ analysis, periodo, onSelectRegime }: Props) {
  const {
    current,
    totalImpostos,
    totalLiquido,
    cargaTributariaPct,
    eficienciaLiquidaPct,
    ticketPorLicenca,
    vrPctBruto,
    regimeComparison,
    verdict,
    insights,
  } = analysis;

  const tone = TONE_STYLES[verdict.tone];
  const periodUnit = periodo === 'anual' ? 'anual' : 'mensal';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-5"
    >
      {/* Card de Veredito Analítico */}
      <div
        className={`rounded-3xl border p-6 md:p-7 shadow-sm transition-colors ${tone.container}`}
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${tone.iconBg}`}
            >
              {verdict.tone === 'rose' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : verdict.tone === 'emerald' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <Scale className="w-5 h-5" />
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                  Síntese Executiva & Veredito
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tone.badge}`}
                >
                  {verdict.badge}
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {verdict.title}
              </h2>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed max-w-3xl">
                {verdict.subtitle}
              </p>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-1 pt-3 md:pt-0 border-t md:border-t-0 border-slate-200/70 shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Eficiência Líquida
            </span>
            <span className={`text-2xl md:text-3xl font-extrabold tabular-nums ${tone.accentText}`}>
              {formatPercent(eficienciaLiquidaPct)}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              do faturamento bruto
            </span>
          </div>
        </div>
      </div>

      {/* Grade de 4 KPIs Executivos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Faturamento Bruto ({periodUnit})
            </span>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-slate-900 tabular-nums">
            {formatBRL(current.vb)}
          </div>
          <div className="text-[11px] text-slate-500 font-medium tabular-nums">
            Média de <strong className="text-slate-700">{formatBRL(ticketPorLicenca)}</strong> / licença
          </div>
        </div>

        <div className="bg-white border border-blue-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              NF de Repasse Dev (VR)
            </span>
            <Receipt className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-blue-700 tabular-nums">
            {formatBRL(current.vr)}
          </div>
          <div className="text-[11px] text-slate-500 font-medium tabular-nums">
            Equivale a <strong className="text-blue-700">{formatPercent(vrPctBruto)}</strong> do bruto
          </div>
        </div>

        <div className="bg-white border border-emerald-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Líquido Consolidado
            </span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-emerald-700 tabular-nums">
            {formatBRL(totalLiquido)}
          </div>
          <div className="text-[11px] text-slate-500 font-medium tabular-nums">
            Parceiro + Dev após impostos e custos
          </div>
        </div>

        <div className="bg-white border border-amber-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Carga Tributária Total
            </span>
            <Landmark className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-amber-700 tabular-nums">
            {formatBRL(totalImpostos)}
          </div>
          <div className="text-[11px] text-slate-500 font-medium tabular-nums">
            Alíquota global efetiva de <strong className="text-amber-800">{formatPercent(cargaTributariaPct)}</strong>
          </div>
        </div>
      </div>

      {/* Insights Automáticos + Comparativo de Regimes Tributários do Dev */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Insights */}
        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Leitura Analítica Automática
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              Baseado nos parâmetros atuais
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {insights.map(insight => {
              const st = INSIGHT_STYLES[insight.type];
              return (
                <div
                  key={insight.id}
                  className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${st.border}`}
                >
                  <div className="flex items-start gap-2.5">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${st.dot}`} />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-900">
                        {insight.title}
                      </span>
                      <span className="text-[11px] text-slate-600 leading-relaxed">
                        {insight.description}
                      </span>
                    </div>
                  </div>
                  {insight.metric && (
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-bold tabular-nums shrink-0 ${st.badge}`}
                    >
                      {insight.metric}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Comparativo de Regimes Tributários (Dev) */}
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Eficiência por Regime do Dev
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Partilha {current.dShare}/{current.pShare}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {regimeComparison.map(item => (
              <button
                key={item.regime}
                type="button"
                onClick={() => onSelectRegime?.(item.regime)}
                className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  item.isCurrent
                    ? 'border-blue-300 bg-blue-50/70 ring-1 ring-blue-200'
                    : item.isBestForDev
                      ? 'border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50/70'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {item.label}
                    </span>
                    {item.isBestForDev && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                        Maior Líquido
                      </span>
                    )}
                    {item.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 border border-blue-200 text-blue-800 text-[10px] font-bold">
                        Em uso
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                    {formatBRL(item.dLiq)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="tabular-nums">
                    Alíquota efetiva: <strong className="text-slate-700">{formatPercent(item.abPct)}</strong> • NF: {formatBRL(item.vr)}
                  </span>
                  {!item.isCurrent && (
                    <span
                      className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                        item.deltaDevVsCurrent >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatDeltaBRL(item.deltaDevVsCurrent)}
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
