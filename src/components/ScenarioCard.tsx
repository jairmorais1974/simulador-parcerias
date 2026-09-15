import { motion } from 'framer-motion';
import { ScenarioResult, formatBRL } from '../lib/calc';
import { TrendingUp, Landmark, Server, Crown, CheckCircle2, Receipt } from 'lucide-react';

interface Props {
  scenario: ScenarioResult;
  brutoTotal: number;
  index: number;
  isFeatured?: boolean;
  periodo: 'mensal' | 'anual';
}

function Row({ label, value, sub, color = 'text-slate-800', icon }: {
  label: string; value: string; sub?: string; color?: string; icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-200/60 last:border-0">
      <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
        {icon && <span className="text-blue-600 shrink-0">{icon}</span>}
        <span className="flex flex-col">
          {label}
          {sub && <span className="text-[10px] text-slate-500 font-normal">{sub}</span>}
        </span>
      </div>
      <span className={`text-xs md:text-sm font-bold font-mono ${color}`}>{value}</span>
    </div>
  );
}

export function ScenarioCard({ scenario, index, isFeatured, periodo }: Props) {
  const s = scenario;
  const t = periodo === 'anual' ? 'Anual' : 'Mensal';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`
        relative overflow-hidden rounded-[32px] border p-8 flex flex-col gap-6
        ${isFeatured
          ? 'bg-gradient-to-br from-blue-50/50 via-white to-white border-blue-200 shadow-lg shadow-blue-900/5 ring-1 ring-blue-100'
          : 'bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300'}
        transition-all duration-300 group
      `}
    >
      {/* Header do Card */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isFeatured ? 'bg-blue-600 animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.6)]' : 'bg-slate-400'}`} />
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
              {s.isEquilibrium ? 'Equilíbrio Tributário 50/50' : 'Partilha Flexível'}
            </span>
          </div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">{s.label}</h3>
        </div>
        {isFeatured && (
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 shadow-sm">
            <Crown className="w-4 h-4 text-emerald-600" />
            Recomendado
          </div>
        )}
      </div>

      {/* Card da Nota Fiscal de Repasse (VR) - Inspirado no gemini-code */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Receipt className="w-4 h-4 text-blue-400" />
            Base da Nota Fiscal (VR)
          </div>
          <span className="text-xs font-mono font-bold text-blue-300 bg-slate-800/90 px-2.5 py-1 rounded-lg border border-slate-700/80">
            {s.isEquilibrium ? 'VR = VB×(1-AA)/(2-AB)' : 'VR = k×VB×(1-AA)/(1-AB×(1-k))'}
          </span>
        </div>
        <div className="text-3xl md:text-4xl font-extrabold text-white font-mono tracking-tight">
          {formatBRL(s.vr)}
        </div>
        <p className="text-xs font-medium text-slate-300 leading-relaxed">
          Valor exato que a <strong className="text-white font-bold">Empresa B (Dev)</strong> deve emitir na Nota Fiscal de Serviço contra o Parceiro ({t}).
        </p>
      </div>

      {/* Seção Parceiro (Empresa A) */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Empresa A (Parceiro)</span>
          <span className="text-xs font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md">{s.pShare} das Vendas</span>
        </div>
        
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-1">
          <Row label={`Faturamento Bruto da Venda (VB - ${t})`} value={formatBRL(s.pBruto)} color="text-slate-900" />
          <Row label={`(-) Imposto da Venda DAS/PJ [AA ${s.aaPct}%]`} value={`- ${formatBRL(s.pImpostos)}`} color="text-rose-600" />
          <Row label={`(-) Repasse contratual ao Dev (VR)`} value={`- ${formatBRL(s.vr)}`} color="text-amber-600" />
          {s.pCustos > 0 && <Row label={`(-) Custos Operacionais (${t})`} value={`- ${formatBRL(s.pCustos)}`} color="text-rose-500" />}
          
          <div className="flex items-center justify-between mt-4 pt-4 border-t-2 border-slate-200">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">{`Saldo Líquido Parceiro (${t})`}</span>
            <span className={`text-xl font-extrabold font-mono ${s.pLiq >= 0 ? 'text-slate-900' : 'text-rose-600 animate-pulse'}`}>
              {formatBRL(s.pLiq)}
            </span>
          </div>
        </div>
      </div>

      {/* Seção Desenvolvedor (Empresa B) */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Empresa B (Desenvolvedor)</span>
          <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">{s.dShare} da Receita</span>
        </div>

        <div className={`rounded-2xl p-5 border space-y-1 ${
          isFeatured ? 'bg-blue-50/50 border-blue-100' : 'bg-slate-50 border-slate-200/80'
        }`}>
          <Row label={`Valor da NF de Serviço (VR - ${t})`} value={formatBRL(s.dBruto)} color="text-blue-900" icon={<TrendingUp className="w-4 h-4" />} />
          <Row label={`(-) Imposto Serviço [AB ${s.abPct.toFixed(1)}%] (${s.dImpostoLabel})`} value={`- ${formatBRL(s.dIRPF)}`} color="text-rose-600" icon={<Landmark className="w-4 h-4" />} />
          {s.dInfra > 0 && <Row label={`(-) Custo Infra/Servidor (${t})`} value={`- ${formatBRL(s.dInfra)}`} color="text-amber-800" icon={<Server className="w-4 h-4" />} />}
          
          <div className="flex items-center justify-between mt-4 pt-4 border-t-2 border-blue-100">
            <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">{`Saldo Líquido Dev (${t})`}</span>
            <span className="text-xl font-extrabold font-mono text-blue-700">
              {formatBRL(s.dLiq)}
            </span>
          </div>
        </div>
      </div>

      {/* Indicador de Equilíbrio Real para 50/50 */}
      {s.isEquilibrium && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-4 rounded-xl text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="leading-normal font-semibold">
            <strong className="text-emerald-900">Equilíbrio Tributário Atingido:</strong> Saldo líquido antes dos custos fixos é 100% idêntico para ambas as partes após a quitação dos impostos.
          </p>
        </div>
      )}
    </motion.div>
  );
}

