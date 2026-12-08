import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, Trash2, Upload, Save, Inbox } from 'lucide-react';
import { calcScenario, projectResult, formatBRL } from '../lib/calc';
import type { SavedScenario } from '../hooks/useSimulator';

interface Props {
  saved: SavedScenario[];
  periodo: 'mensal' | 'anual';
  onSave: (name: string) => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
}

const REGIME_SHORT = { simples: 'Simples', lucro_presumido: 'Lucro Pres.', pf: 'PF' } as const;

export function SavedScenarios({ saved, periodo, onSave, onLoad, onDelete }: Props) {
  const [name, setName] = useState('');
  const t = periodo === 'anual' ? 'ano' : 'mês';

  const rows = saved.map(s => ({
    s,
    r: projectResult(calcScenario(s.inputs), periodo)[0],
  }));
  const bestDev = rows.length ? Math.max(...rows.map(x => x.r.dLiq)) : 0;
  const bestPar = rows.length ? Math.max(...rows.map(x => x.r.pLiq)) : 0;

  const th = 'px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 text-right first:text-left';
  const td = 'px-3 py-2.5 text-xs font-semibold font-mono tabular-nums text-right first:text-left text-slate-800';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col gap-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-blue-600" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Cenários salvos ({saved.length})
          </h3>
          <span className="text-[11px] text-slate-400 font-medium">• ficam salvos neste navegador</span>
        </div>
        <form
          className="flex gap-2"
          onSubmit={e => {
            e.preventDefault();
            onSave(name);
            setName('');
          }}
        >
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Nome do cenário (opcional)"
            maxLength={40}
            className="w-56 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Salvar atual
          </button>
        </form>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center gap-2 py-10 border border-dashed border-slate-200 rounded-xl">
          <Inbox className="w-6 h-6 text-slate-300" />
          <p className="text-xs text-slate-500 max-w-sm">
            Nenhum cenário salvo ainda. Ajuste os parâmetros e clique em <strong>Salvar atual</strong> para
            comparar diferentes propostas lado a lado.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-2">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={th}>Cenário</th>
                <th className={th}>Partilha</th>
                <th className={th}>Licenças × Preço</th>
                <th className={th}>Regime Dev</th>
                <th className={th}>NF (VR)/{t}</th>
                <th className={th}>Parceiro/{t}</th>
                <th className={th}>Dev/{t}</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ s, r }) => (
                <tr key={s.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                  <td className={`${td} font-sans`}>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">{s.name}</span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {new Date(s.createdAt).toLocaleString('pt-BR', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                  </td>
                  <td className={td}>
                    {r.dShare}/{r.pShare}
                  </td>
                  <td className={td}>
                    {s.inputs.licencas.toLocaleString('pt-BR')} × {formatBRL(s.inputs.preco)}
                  </td>
                  <td className={`${td} font-sans`}>{REGIME_SHORT[s.inputs.regimeDev]}</td>
                  <td className={td}>{formatBRL(r.vr)}</td>
                  <td className={`${td} ${r.pLiq < 0 ? 'text-rose-600' : ''}`}>
                    {formatBRL(r.pLiq)}
                    {rows.length > 1 && r.pLiq === bestPar && (
                      <span className="ml-1 text-[9px] font-sans text-emerald-700">▲</span>
                    )}
                  </td>
                  <td className={`${td} text-blue-700`}>
                    {formatBRL(r.dLiq)}
                    {rows.length > 1 && r.dLiq === bestDev && (
                      <span className="ml-1 text-[9px] font-sans text-emerald-700">▲</span>
                    )}
                  </td>
                  <td className={td}>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onLoad(s.id)}
                        title="Carregar na simulação"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(s.id)}
                        title="Excluir"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.section>
  );
}
