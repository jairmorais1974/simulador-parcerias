import React from 'react';
import { motion } from 'framer-motion';
import { ScenarioResult, formatBRL } from '../lib/calc';
import { formatDeltaBRL, formatPercent } from '../lib/analytics';
import {
  TrendingUp,
  Landmark,
  Server,
  Crown,
  CheckCircle2,
  Receipt,
  Scale,
} from 'lucide-react';

interface Props {
  scenario: ScenarioResult;
  brutoTotal: number;
  index: number;
  isFeatured?: boolean;
  periodo: 'mensal' | 'anual';
  badgeText?: string;
  badgeTone?: 'emerald' | 'blue' | 'amber' | 'slate';
  deltaVsBaseline?: {
    devLiq: number;
    partnerLiq: number;
  };
}

function Row({
  label,
  value,
  sub,
  color = 'text-slate-800',
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-200/60 last:border-0">
      <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
        {icon && <span className="text-blue-600 shrink-0">{icon}</span>}
        <span className="flex flex-col">
          <span>{label}</span>
          {sub && <span className="text-[10px] text-slate-500 font-normal">{sub}</span>}
        </span>
      </div>
      <span className={`text-xs md:text-sm font-bold font-mono tabular-nums shrink-0 ${color}`}>
        {value}
      </span>
    </div>
  );
}

const BADGE_CLASSES = {
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  blue: 'bg-blue-50 border-blue-200 text-blue-800',
  amber: 'bg-amber-50 border-amber-200 text-amber-800',
  slate: 'bg-slate-100 border-slate-200 text-slate-700',
} as const;

export function ScenarioCard({
  scenario,
  index,
  isFeatured,
  periodo,
  badgeText,
  badgeTone,
  deltaVsBaseline,
}: Props) {
  const s = scenario;
  const t = periodo === 'anual' ? 'Anual' : 'Mensal';

  const resolvedTone =
    badgeTone ?? (s.isEquilibrium ? 'emerald' : isFeatured ? 'blue' : 'slate');
  const resolvedBadge =
    badgeText ??
    (s.isEquilibrium
      ? 'Cenário Base • Equilíbrio 50/50'
      : 'Simulação Personalizada');

  const partnerMarginPct = s.pBruto > 0 ? (s.pLiq / s.pBruto) * 100 : 0;
  const devMarginPct = s.dBruto > 0 ? (s.dLiq / s.dBruto) * 100 : 0;

  // Percentuais para barra de composição do faturamento bruto (VB)
  const vbSafe = s.vb > 0 ? s.vb : 1;
  const pLiqPct = Math.max(0, (s.pLiq / vbSafe) * 100);
  const dLiqPct = Math.max(0, (s.dLiq / vbSafe) * 100);
  const impPct = Math.max(0, ((s.pImpostos + s.dIRPF) / vbSafe) * 100);
  const costPct = Math.max(0, ((s.pCustos + s.dInfra) / vbSafe) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      className={`
        relative overflow-hidden rounded-3xl border p-6 md:p-7 flex flex-col gap-5
        ${
          isFeatured
            ? 'bg-gradient-to-br from-blue-50/40 via-white to-white border-blue-200/90 shadow-md shadow-blue-900/5 ring-1 ring-blue-100/80'
            : 'bg-white border-slate-200/90 shadow-sm hover:shadow-md hover:border-slate-300/90'
        }
        transition-all duration-300
      `}
    >
      {/* Header do Card */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                resolvedTone === 'emerald'
                  ? 'bg-emerald-500'
                  : resolvedTone === 'blue'
                    ? 'bg-blue-600'
                    : resolvedTone === 'amber'
                      ? 'bg-amber-500'
                      : 'bg-slate-400'
              }`}
            />
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest">
              {s.isEquilibrium ? 'Equilíbrio Tributário 50/50' : 'Partilha Flexível'}
            </span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            {s.isEquilibrium
              ? 'Cenário Base (50% Dev / 50% Par)'
              : s.label}
          </h3>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold shadow-2xs ${BADGE_CLASSES[resolvedTone]}`}
        >
          {resolvedTone === 'emerald' ? (
            <Crown className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Scale className="w-3.5 h-3.5" />
          )}
          {resolvedBadge}
        </div>
      </div>

      {/* Card da Nota Fiscal de Repasse (VR) */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-lg flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-blue-400 text-[11px] font-bold uppercase tracking-wider">
            <Receipt className="w-4 h-4 text-blue-400" />
            Base da Nota Fiscal (VR)
          </div>
          <span className="text-[11px] font-mono font-bold text-blue-300 bg-slate-800/90 px-2.5 py-1 rounded-lg border border-slate-700/80">
            {s.isEquilibrium
              ? 'VR = VB×(1-AA)/(2-AB)'
              : 'VR = k×VB×(1-AA)/(1-AB×(1-k))'}
          </span>
        </div>
        <div className="text-2xl md:text-3xl font-extrabold text-white font-mono tabular-nums tracking-tight">
          {formatBRL(s.vr)}
        </div>
        <p className="text-xs font-medium text-slate-300 leading-relaxed">
          Valor exato que a <strong className="text-white font-bold">Empresa B (Dev)</strong> emite na NF de Serviço contra o Parceiro ({t}).
        </p>
      </div>

      {/* Barra de Decomposição do Faturamento Bruto */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <span>Destino do Faturamento Bruto</span>
          <span className="tabular-nums">{formatPercent(pLiqPct + dLiqPct)} líquido</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
          <div
            style={{ width: `${pLiqPct}%` }}
            className="bg-slate-600 h-full transition-all duration-300"
            title={`Líquido Parceiro: ${formatPercent(pLiqPct)}`}
          />
          <div
            style={{ width: `${dLiqPct}%` }}
            className="bg-blue-600 h-full transition-all duration-300"
            title={`Líquido Dev: ${formatPercent(dLiqPct)}`}
          />
          <div
            style={{ width: `${impPct}%` }}
            className="bg-amber-400 h-full transition-all duration-300"
            title={`Impostos Totais: ${formatPercent(impPct)}`}
          />
          <div
            style={{ width: `${costPct}%` }}
            className="bg-rose-400 h-full transition-all duration-300"
            title={`Custos Operacionais: ${formatPercent(costPct)}`}
          />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-semibold text-slate-500 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-600" />
            Parceiro {formatPercent(pLiqPct)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            Dev {formatPercent(dLiqPct)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Impostos {formatPercent(impPct)}
          </span>
          {costPct > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Custos {formatPercent(costPct)}
            </span>
          )}
        </div>
      </div>

      {/* Seção Parceiro (Empresa A) */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Empresa A (Parceiro)
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-600 tabular-nums">
              Margem: {formatPercent(partnerMarginPct)}
            </span>
            <span className="text-xs font-extrabold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200/80 tabular-nums">
              {s.pShare}
            </span>
          </div>
        </div>

        <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/80 space-y-0.5">
          <Row
            label={`Faturamento Bruto (VB - ${t})`}
            value={formatBRL(s.pBruto)}
            color="text-slate-900"
          />
          <Row
            label={`(-) Imposto da Venda [AA ${formatPercent(s.aaPct)}]`}
            value={`- ${formatBRL(s.pImpostos)}`}
            color="text-rose-600"
          />
          <Row
            label="(-) Repasse contratual ao Dev (VR)"
            value={`- ${formatBRL(s.vr)}`}
            color="text-amber-700"
          />
          {s.pCustos > 0 && (
            <Row
              label={`(-) Custos Operacionais (${t})`}
              value={`- ${formatBRL(s.pCustos)}`}
              color="text-rose-600"
            />
          )}

          <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t-2 border-slate-200">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Saldo Líquido Parceiro ({t})
              </span>
              {deltaVsBaseline && Math.abs(deltaVsBaseline.partnerLiq) >= 1 && (
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    deltaVsBaseline.partnerLiq > 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {formatDeltaBRL(deltaVsBaseline.partnerLiq)} vs 50/50
                </span>
              )}
            </div>
            <span
              className={`text-lg md:text-xl font-extrabold font-mono tabular-nums ${
                s.pLiq >= 0 ? 'text-slate-900' : 'text-rose-600'
              }`}
            >
              {formatBRL(s.pLiq)}
            </span>
          </div>
        </div>
      </div>

      {/* Seção Desenvolvedor (Empresa B) */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
            Empresa B (Desenvolvedor)
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-blue-700 tabular-nums">
              Margem: {formatPercent(devMarginPct)}
            </span>
            <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200/80 tabular-nums">
              {s.dShare}
            </span>
          </div>
        </div>

        <div
          className={`rounded-2xl p-4 border space-y-0.5 ${
            isFeatured
              ? 'bg-blue-50/50 border-blue-200/70'
              : 'bg-slate-50/90 border-slate-200/80'
          }`}
        >
          <Row
            label={`Valor da NF de Serviço (VR - ${t})`}
            value={formatBRL(s.dBruto)}
            color="text-blue-900"
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <Row
            label={`(-) Imposto [AB ${formatPercent(s.abPct)}]`}
            sub={s.dImpostoLabel}
            value={`- ${formatBRL(s.dIRPF)}`}
            color="text-rose-600"
            icon={<Landmark className="w-4 h-4" />}
          />
          {s.dInfra > 0 && (
            <Row
              label={`(-) Custo Infra/Servidor (${t})`}
              value={`- ${formatBRL(s.dInfra)}`}
              color="text-amber-700"
              icon={<Server className="w-4 h-4" />}
            />
          )}

          <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t-2 border-blue-200/70">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                Saldo Líquido Dev ({t})
              </span>
              {deltaVsBaseline && Math.abs(deltaVsBaseline.devLiq) >= 1 && (
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    deltaVsBaseline.devLiq > 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {formatDeltaBRL(deltaVsBaseline.devLiq)} vs 50/50
                </span>
              )}
            </div>
            <span
              className={`text-lg md:text-xl font-extrabold font-mono tabular-nums ${
                s.dLiq >= 0 ? 'text-blue-700' : 'text-rose-600'
              }`}
            >
              {formatBRL(s.dLiq)}
            </span>
          </div>
        </div>
      </div>

      {/* Indicador de Equilíbrio Real para 50/50 */}
      {s.isEquilibrium && (
        <div className="bg-emerald-50/90 border border-emerald-200 text-emerald-950 p-3.5 rounded-xl text-xs flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="leading-normal font-semibold">
            <strong className="text-emerald-900">Equilíbrio Tributário Atingido:</strong> Saldo líquido antes dos custos fixos é idêntico para ambas as partes após os impostos.
          </p>
        </div>
      )}
    </motion.div>
  );
}
