import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, PieChart, MousePointerClick } from 'lucide-react';
import {
  SimInputs,
  calcScenario,
  projectResult,
  calcBreakEvenLicencas,
  formatBRL,
} from '../lib/calc';

interface Props {
  inputs: SimInputs;
  periodo: 'mensal' | 'anual';
  onApply: <K extends keyof SimInputs>(key: K, value: SimInputs[K]) => void;
}

const VOLUME_FACTORS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SPLITS = [30, 40, 50, 60, 70];

function money(v: number) {
  return (
    <span className={v < 0 ? 'text-rose-600' : undefined}>{formatBRL(v)}</span>
  );
}

export function SensitivityPanel({ inputs, periodo, onApply }: Props) {
  const t = periodo === 'anual' ? 'ano' : 'mês';

  const volumeRows = useMemo(() => {
    const seen = new Set<number>();
    return VOLUME_FACTORS.map(f => Math.max(1, Math.round(inputs.licencas * f)))
      .filter(n => (seen.has(n) ? false : (seen.add(n), true)))
      .map(n => ({
        licencas: n,
        r: projectResult(calcScenario({ ...inputs, licencas: n }), periodo)[0],
      }));
  }, [inputs, periodo]);

  const splitRows = useMemo(
    () =>
      SPLITS.map(k => ({
        k,
        r: projectResult(calcScenario({ ...inputs, pctDevCenario1: k }), periodo)[0],
      })),
    [inputs, periodo],
  );

  const breakEven = useMemo(() => calcBreakEvenLicencas(inputs), [inputs]);
  const hasCosts = inputs.custoP > 0 || inputs.custoD > 0;

  const th = 'px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 text-right first:text-left';
  const td = 'px-3 py-2.5 text-xs font-semibold font-mono tabular-nums text-right first:text-left text-slate-800';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5"
    >
      {/* Ponto de equilíbrio */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
          <Target className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-extrabold text-slate-900">Ponto de equilíbrio (licenças/ano)</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            {!hasCosts
              ? 'Sem custos fixos informados: qualquer venda já gera saldo positivo para ambos. Informe custos para calcular o mínimo de licenças.'
              : breakEven === null
                ? 'Com os custos e preço atuais não há volume que cubra os custos das duas partes. Reveja o preço ou os custos fixos.'
                : `Volume mínimo para que Parceiro e Dev fechem o ano sem prejuízo, com preço de ${formatBRL(inputs.preco)} por licença.`}
          </p>
        </div>
        {hasCosts && breakEven !== null && (
          <div className="flex flex-col items-start md:items-end">
            <span className="text-3xl font-extrabold font-mono tabular-nums text-emerald-700 leading-none">
              {breakEven.toLocaleString('pt-BR')}
            </span>
            <span
              className={`text-[11px] font-bold mt-1 ${
                inputs.licencas >= breakEven ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {inputs.licencas >= breakEven
                ? `Atual: ${inputs.licencas.toLocaleString('pt-BR')} ✓ acima do mínimo`
                : `Faltam ${(breakEven - inputs.licencas).toLocaleString('pt-BR')} licenças`}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5">
        {/* Sensibilidade por volume */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              E se o volume mudar? (valores por {t})
            </h3>
          </div>
          <div className="overflow-x-auto -mx-2">
            <table className="w-full min-w-[520px]">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className={th}>Licenças/ano</th>
                  <th className={th}>Faturamento</th>
                  <th className={th}>NF (VR)</th>
                  <th className={th}>Parceiro</th>
                  <th className={th}>Dev</th>
                </tr>
              </thead>
              <tbody>
                {volumeRows.map(({ licencas, r }) => {
                  const active = licencas === inputs.licencas;
                  return (
                    <tr
                      key={licencas}
                      onClick={() => onApply('licencas', licencas)}
                      className={`border-b border-slate-100 last:border-0 cursor-pointer transition-colors ${
                        active ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                      title="Clique para aplicar este volume"
                    >
                      <td className={`${td} ${active ? 'text-blue-700 font-extrabold' : ''}`}>
                        {licencas.toLocaleString('pt-BR')}
                        {active && <span className="ml-1.5 text-[9px] font-sans uppercase">atual</span>}
                      </td>
                      <td className={td}>{formatBRL(r.vb)}</td>
                      <td className={td}>{formatBRL(r.vr)}</td>
                      <td className={td}>{money(r.pLiq)}</td>
                      <td className={`${td} text-blue-700`}>{money(r.dLiq)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sensibilidade por partilha */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Comparar partilhas (valores por {t})
            </h3>
          </div>
          <div className="overflow-x-auto -mx-2">
            <table className="w-full min-w-[480px]">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className={th}>Dev / Parceiro</th>
                  <th className={th}>NF (VR)</th>
                  <th className={th}>Parceiro</th>
                  <th className={th}>Dev</th>
                </tr>
              </thead>
              <tbody>
                {splitRows.map(({ k, r }) => {
                  const active = k === inputs.pctDevCenario1;
                  return (
                    <tr
                      key={k}
                      onClick={() => onApply('pctDevCenario1', k)}
                      className={`border-b border-slate-100 last:border-0 cursor-pointer transition-colors ${
                        active ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                      title="Clique para aplicar esta partilha"
                    >
                      <td className={`${td} ${active ? 'text-blue-700 font-extrabold' : ''}`}>
                        {k}% / {100 - k}%
                        {k === 50 && <span className="ml-1.5 text-[9px] font-sans text-emerald-700 uppercase">base</span>}
                      </td>
                      <td className={td}>{formatBRL(r.vr)}</td>
                      <td className={td}>{money(r.pLiq)}</td>
                      <td className={`${td} text-blue-700`}>{money(r.dLiq)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
        <MousePointerClick className="w-3.5 h-3.5" /> Clique em uma linha para aplicar o valor à simulação.
      </p>
    </motion.section>
  );
}
