import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building2,
  Code2,
  ShieldCheck,
  CalendarClock,
  Scale,
  Sparkles,
  Gavel,
} from 'lucide-react';
import { SimInputs } from '../lib/calc';
import {
  CONTRACT_METADATA,
  evaluateContractCompliance,
} from '../lib/contractRules';

interface Props {
  inputs: SimInputs;
  onAlignWithContract: () => void;
}

type TabKey = 'compliance' | 'parties' | 'clauses';

const STATUS_STYLE = {
  conforme: {
    card: 'border-emerald-200/80 bg-emerald-50/40',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    label: 'Conforme',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  atencao: {
    card: 'border-amber-200/90 bg-amber-50/50',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    label: 'Atenção',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  divergente: {
    card: 'border-rose-200/90 bg-rose-50/50',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    label: 'Divergente',
    icon: XCircle,
    iconColor: 'text-rose-600',
  },
} as const;

export function ContractFramework({ inputs, onAlignWithContract }: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>('compliance');
  const compliance = evaluateContractCompliance(inputs);

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-sm backdrop-blur-md flex flex-col gap-6"
    >
      {/* Cabeçalho do Painel Contratual */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200/80 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-700">
                Enquadramento Contratual • Minuta V3
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border tabular-nums ${
                  compliance.allCompliant
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border-amber-200'
                }`}
              >
                {compliance.scoreLabel}
              </span>
            </div>
            <h3 className="text-lg md:text-xl font-extrabold text-slate-900 tracking-tight">
              Regras da Parceria: Jair Morais &amp; Imperial Master ({CONTRACT_METADATA.product})
            </h3>
          </div>
        </div>

        {!compliance.allCompliant && (
          <button
            type="button"
            onClick={onAlignWithContract}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0 self-start md:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Alinhar Simulador à Minuta V3
          </button>
        )}
      </div>

      {/* Navegação por Abas */}
      <div className="flex flex-wrap gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80 w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('compliance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'compliance'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Aderência &amp; Regras Financeiras
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('parties')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'parties'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Partes &amp; Responsabilidades
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clauses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'clauses'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Vigência, Sigilo &amp; Cláusulas-Chave
        </button>
      </div>

      {/* Conteúdo da Aba 1: Aderência & Regras Financeiras */}
      {activeTab === 'compliance' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 grid grid-cols-1 gap-3">
            {compliance.items.map(item => {
              const st = STATUS_STYLE[item.status];
              const Icon = st.icon;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex items-start justify-between gap-3 ${st.card}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${st.iconColor}`} />
                    <div className="flex flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {item.clause}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${st.badge}`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="xl:col-span-5 bg-slate-50/90 border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                <Scale className="w-4 h-4 text-indigo-600" />
                Fluxo Financeiro Previsto (Cláusula 4ª)
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-slate-900">Faturamento Centralizado:</strong> A Licenciada (Imperial Master) realiza vendas, emissão de NF e cobrança junto aos clientes finais.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-slate-900">Deduções Autorizadas:</strong> Impostos diretos incidentes sobre a NF de venda e custos operacionais diretos estritamente necessários (ex.: gateways de pagamento).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-slate-900">Divisão Igualitária 50/50:</strong> Resultado líquido apurado é dividido em partes iguais entre Licenciante e Licenciada.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-slate-900">Prazo de Repasse:</strong> Até{' '}
                    <span className="font-mono font-bold tabular-nums text-slate-900">
                      {CONTRACT_METADATA.payoutBusinessDays} dias úteis
                    </span>{' '}
                    após a compensação financeira de cada pagamento, com demonstrativo de cálculo.
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-200/80 grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  Repasse
                </span>
                <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                  {CONTRACT_METADATA.payoutBusinessDays} dias úteis
                </span>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  Vigência
                </span>
                <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                  {CONTRACT_METADATA.termYears} anos
                </span>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  Partilha
                </span>
                <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                  50% / 50%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo da Aba 2: Partes & Responsabilidades */}
      {activeTab === 'parties' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Licenciante */}
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/30 p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center">
                  <Code2 className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 block">
                    {CONTRACT_METADATA.licenciante.role}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {CONTRACT_METADATA.licenciante.name}
                  </h4>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[11px] font-mono font-bold text-blue-800 tabular-nums">
                CNPJ {CONTRACT_METADATA.licenciante.cnpj}
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 pt-1">
              {CONTRACT_METADATA.licenciante.obligations.map(ob => (
                <li key={ob} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
                  <span>{ob}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Licenciada */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 border border-slate-300 flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-slate-700" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 block">
                    {CONTRACT_METADATA.licenciada.role}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {CONTRACT_METADATA.licenciada.name}
                  </h4>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-700 tabular-nums">
                  CNPJ {CONTRACT_METADATA.licenciada.cnpj}
                </span>
                <span className="text-[10px] font-semibold text-slate-500">
                  {CONTRACT_METADATA.licenciada.location}
                </span>
              </div>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 pt-1">
              {CONTRACT_METADATA.licenciada.obligations.map(ob => (
                <li key={ob} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 mt-0.5 shrink-0" />
                  <span>{ob}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Conteúdo da Aba 3: Vigência, Sigilo & Cláusulas-Chave */}
      {activeTab === 'clauses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
              <CalendarClock className="w-4 h-4 text-indigo-600" />
              Exclusividade &amp; Vigência
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Exclusividade nacional absoluta à Licenciada por{' '}
              <strong className="text-slate-900 tabular-nums">2 anos</strong>, com renovação automática sucessiva, salvo aviso prévio por escrito com{' '}
              <strong className="text-slate-900 tabular-nums">30 dias</strong> de antecedência.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Propriedade Intelectual
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Códigos-fonte, algoritmos, banco de dados, marca e melhorias do{' '}
              <strong className="text-slate-900">Preço Aberto</strong> pertencem 100% ao Licenciante. Exploração restrita ao modelo SaaS, vedada engenharia reversa ou sublicenciamento.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Rescisão &amp; Eventos
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Rescisão de pleno direito por inadimplência no repasse superior a{' '}
              <strong className="text-slate-900 tabular-nums">30 dias</strong>, violação de sigilo/PI ou falência. Eventos de mercado devem buscar autossustentabilidade ou aporte em comum acordo.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
              <Gavel className="w-4 h-4 text-slate-700" />
              Sigilo &amp; Foro
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sigilo absoluto sobre informações técnicas, comerciais, <em>know-how</em> e dados de clientes (Cláusula 8ª). Foro eleito: <strong className="text-slate-900">{CONTRACT_METADATA.forum}</strong>.
            </p>
          </div>
        </div>
      )}
    </motion.section>
  );
}
