import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Receipt, Building2, Code2, Landmark } from 'lucide-react';
import { ScenarioResult, formatBRL } from '../lib/calc';
import { formatDeltaBRL } from '../lib/analytics';

interface Props {
  current: ScenarioResult;
  periodo: 'mensal' | 'anual';
  deltaVsBaseline?: { devLiq: number; partnerLiq: number };
  isCustomSplit: boolean;
}

function Kpi({
  icon,
  label,
  value,
  tone,
  sub,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: 'blue' | 'slate' | 'indigo' | 'amber';
  sub?: ReactNode;
}) {
  const toneCls = {
    blue: 'text-blue-700 bg-blue-50 border-blue-100',
    slate: 'text-slate-700 bg-slate-100 border-slate-200',
    indigo: 'text-indigo-700 bg-indigo-50 border-indigo-100',
    amber: 'text-amber-700 bg-amber-50 border-amber-100',
  }[tone];
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${toneCls}`}>
        {icon}
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
          {label}
        </span>
        <motion.span
          key={Math.round(value)}
          initial={{ opacity: 0.5, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-base md:text-lg font-extrabold font-mono tabular-nums leading-tight truncate ${
            value < 0 ? 'text-rose-600' : 'text-slate-900'
          }`}
        >
          {formatBRL(value)}
        </motion.span>
        {sub}
      </div>
    </div>
  );
}

function Delta({ value }: { value?: number }) {
  if (value === undefined || Math.abs(value) < 1) return null;
  return (
    <span
      className={`text-[10px] font-bold tabular-nums ${value > 0 ? 'text-emerald-700' : 'text-rose-600'}`}
    >
      {formatDeltaBRL(value)} vs 50/50
    </span>
  );
}

/** Barra fixa com os resultados principais sempre visíveis enquanto o usuário ajusta os parâmetros */
export function ResultsBar({ current, periodo, deltaVsBaseline, isCustomSplit }: Props) {
  const t = periodo === 'anual' ? 'ano' : 'mês';
  return (
    <div className="sticky top-0 z-30 -mx-4 md:-mx-8 px-4 md:px-8 py-3 mb-8 bg-white/85 backdrop-blur-lg border-y border-slate-200/80 shadow-sm print:static print:shadow-none">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
        <Kpi
          icon={<Receipt className="w-4 h-4" />}
          label={`NF de repasse (VR) / ${t}`}
          value={current.vr}
          tone="blue"
        />
        <Kpi
          icon={<Building2 className="w-4 h-4" />}
          label={`Líquido Parceiro (${current.pShare}) / ${t}`}
          value={current.pLiq}
          tone="slate"
          sub={isCustomSplit ? <Delta value={deltaVsBaseline?.partnerLiq} /> : undefined}
        />
        <Kpi
          icon={<Code2 className="w-4 h-4" />}
          label={`Líquido Dev (${current.dShare}) / ${t}`}
          value={current.dLiq}
          tone="indigo"
          sub={isCustomSplit ? <Delta value={deltaVsBaseline?.devLiq} /> : undefined}
        />
        <Kpi
          icon={<Landmark className="w-4 h-4" />}
          label={`Impostos totais / ${t}`}
          value={current.pImpostos + current.dIRPF}
          tone="amber"
        />
      </div>
    </div>
  );
}
