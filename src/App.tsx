import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useSimulator } from './hooks/useSimulator';
import { projectResult } from './lib/calc';
import { buildComparativeAnalysis } from './lib/analytics';
import { SliderControl, NumberInput, RangeSlider } from './components/Controls';
import { ScenarioCard } from './components/ScenarioCard';
import { ComparisonChart } from './components/ComparisonChart';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { ContractFramework } from './components/ContractFramework';
import {
  BarChart3,
  Settings2,
  HelpCircle,
  LogOut,
  User as UserIcon,
  Calculator,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import { authClient } from './lib/auth-client';

const SPLIT_PRESETS = [
  { label: '30/70', value: 30 },
  { label: '40/60', value: 40 },
  { label: '50/50', value: 50 },
  { label: '60/40', value: 60 },
];

function App() {
  const session = {
    user: {
      name: 'Usuário Convidado',
      email: 'convidado@simulador.com',
    },
  };

  const { inputs, set, results, brutoTotal, periodo, setPeriodo } = useSimulator();

  const displayedResults = projectResult(results, periodo);
  const displayedBrutoTotal = periodo === 'anual' ? brutoTotal : brutoTotal / 12;

  const analysis = useMemo(
    () => buildComparativeAnalysis(inputs, periodo),
    [inputs, periodo],
  );

  const chartResults = analysis.isCustomSplit
    ? [analysis.current, analysis.baseline50]
    : displayedResults;

  const handleLogout = async () => {
    await authClient.signOut();
  };

  const handleAlignWithContract = () => {
    set('pctDevCenario1', 50);
    if (inputs.regimeDev === 'pf') {
      set('regimeDev', 'simples');
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 selection:bg-blue-600/10">
      {/* Orbs de fundo dinâmicos e suaves */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-blue-200/35 blur-[130px] animate-float-slow" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-200/25 blur-[120px] animate-float-slower" />
        <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] rounded-full bg-emerald-200/20 blur-[100px] animate-pulse-glow" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 md:px-8 py-8 md:py-12">
        {/* Top Header */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-2xl text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold mb-4 tracking-wider uppercase shadow-2xs">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Inteligência de Parcerias • Análise Comparativa
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-3 leading-tight">
              Simulador de Parcerias <br />
              <span className="bg-gradient-to-r from-blue-700 via-sky-600 to-emerald-600 bg-clip-text text-transparent">
                Repasse, Margem & Equilíbrio 50/50
              </span>
            </h1>
            <p className="text-slate-600 text-sm md:text-base font-medium leading-relaxed max-w-xl">
              Compare cenários de divisão de receita, calcule o valor exato da Nota Fiscal de repasse (VR) e avalie a aderência à <strong className="text-slate-800">Minuta V3 (Jair Morais &amp; Imperial Master)</strong> para decidir com segurança.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5">
            {session && (
              <div className="flex items-center justify-between sm:justify-start gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-xs backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                    <UserIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-900 leading-tight">
                      {session.user.name}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 leading-tight">
                      {session.user.email}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 p-1.5 hover:bg-slate-100 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                  title="Sair"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-xs backdrop-blur-md">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 lg:text-right">
                {periodo === 'anual'
                  ? 'Faturamento Bruto Total (Anual)'
                  : 'Faturamento Bruto Total (Mensal)'}
              </p>
              <div className="flex items-baseline gap-2.5 lg:justify-end">
                <span className="text-slate-400 text-sm font-bold font-mono">R$</span>
                <motion.h2
                  key={displayedBrutoTotal}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  className="text-3xl md:text-4xl font-extrabold text-slate-900 font-mono tabular-nums tracking-tight leading-none"
                >
                  {displayedBrutoTotal.toLocaleString('pt-BR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </motion.h2>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">
          {/* Sidebar de Ajustes */}
          <motion.aside
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-5 lg:sticky lg:top-6"
          >
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm backdrop-blur-md">
              {/* Seletor Mensal / Anual */}
              <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-1 mb-6">
                <button
                  type="button"
                  onClick={() => setPeriodo('anual')}
                  className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                    periodo === 'anual'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Modo Anual
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodo('mensal')}
                  className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                    periodo === 'mensal'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Modo Mensal
                </button>
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100">
                  <Settings2 className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
                    Parâmetros da Simulação
                  </h2>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Ajuste os valores para recalcular em tempo real
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Grupo 1: Partilha */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                    1. Partilha de Receita
                  </div>
                  <RangeSlider
                    label="Percentual Dev (Simulação)"
                    value={inputs.pctDevCenario1 ?? 50}
                    min={0}
                    max={100}
                    step={1}
                    suffix="%"
                    subtitle={`Dev: ${inputs.pctDevCenario1 ?? 50}% | Parceiro: ${100 - (inputs.pctDevCenario1 ?? 50)}%`}
                    presets={SPLIT_PRESETS}
                    onChange={v => set('pctDevCenario1', v)}
                  />
                </div>

                {/* Grupo 2: Volume & Receita */}
                <div className="pt-5 border-t border-slate-100 space-y-4">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <Layers className="w-3.5 h-3.5 text-blue-600" />
                    2. Volume & Precificação
                  </div>
                  <SliderControl
                    label="Licenças Anuais"
                    value={inputs.licencas.toLocaleString('pt-BR')}
                    min={1}
                    max={10000}
                    currentValue={inputs.licencas}
                    onChange={v => set('licencas', v)}
                    isCurrency={false}
                  />
                  <SliderControl
                    label="Venda por Licença (R$)"
                    value={inputs.preco.toLocaleString('pt-BR')}
                    min={10}
                    max={1000000}
                    currentValue={inputs.preco}
                    onChange={v => set('preco', v)}
                    isCurrency={true}
                  />
                </div>

                {/* Grupo 3: Impostos AA e AB */}
                <div className="pt-5 border-t border-slate-100 space-y-4">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <Calculator className="w-3.5 h-3.5 text-blue-600" />
                    3. Estrutura Tributária
                  </div>

                  <NumberInput
                    label="Alíquota do Parceiro (%) [AA]"
                    value={inputs.taxPJ}
                    suffix="%"
                    min={0}
                    max={50}
                    step={0.1}
                    onChange={v => set('taxPJ', v)}
                  />

                  <NumberInput
                    label="Alíquota da Empresa Dev (%) [AB]"
                    value={inputs.taxDev}
                    suffix="%"
                    min={0}
                    max={50}
                    step={0.1}
                    onChange={v => set('taxDev', v)}
                  />

                  <div className="pt-1 space-y-2">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                      Regime Tributário do Dev
                    </label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-center">
                      <button
                        type="button"
                        onClick={() => set('regimeDev', 'simples')}
                        className={`py-2 px-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          inputs.regimeDev === 'simples'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Simples
                      </button>
                      <button
                        type="button"
                        onClick={() => set('regimeDev', 'lucro_presumido')}
                        className={`py-2 px-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          inputs.regimeDev === 'lucro_presumido'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Lucro Pres.
                      </button>
                      <button
                        type="button"
                        onClick={() => set('regimeDev', 'pf')}
                        className={`py-2 px-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          inputs.regimeDev === 'pf'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        PF (IRPF)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grupo 4: Custos Operacionais */}
                <div className="pt-5 border-t border-slate-100 space-y-4">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    4. Custos Fixos ({periodo === 'anual' ? 'Anual' : 'Mensal'})
                  </div>
                  <SliderControl
                    label={
                      periodo === 'anual'
                        ? 'Custo Op. Parceiro (Anual)'
                        : 'Custo Op. Parceiro (Mensal)'
                    }
                    value={(periodo === 'anual'
                      ? inputs.custoP * 12
                      : inputs.custoP
                    ).toLocaleString('pt-BR')}
                    min={0}
                    max={periodo === 'anual' ? 2400000 : 200000}
                    currentValue={
                      periodo === 'anual' ? inputs.custoP * 12 : inputs.custoP
                    }
                    onChange={v =>
                      set('custoP', periodo === 'anual' ? Math.round(v / 12) : v)
                    }
                    isCurrency={true}
                  />
                  <SliderControl
                    label={
                      periodo === 'anual'
                        ? 'Infra / Servidor Dev (Anual)'
                        : 'Infra / Servidor Dev (Mensal)'
                    }
                    value={(periodo === 'anual'
                      ? inputs.custoD * 12
                      : inputs.custoD
                    ).toLocaleString('pt-BR')}
                    min={0}
                    max={periodo === 'anual' ? 600000 : 50000}
                    currentValue={
                      periodo === 'anual' ? inputs.custoD * 12 : inputs.custoD
                    }
                    onChange={v =>
                      set('custoD', periodo === 'anual' ? Math.round(v / 12) : v)
                    }
                    isCurrency={true}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex gap-3.5 shadow-xs backdrop-blur-md">
              <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <p className="text-xs text-slate-800 font-bold">
                  Fórmula de Repasse Contratual
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  No cenário base 50/50:{' '}
                  <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-blue-700">
                    VR = (VB × (1 - AA)) / (2 - AB)
                  </code>
                  . Garante paridade líquida antes dos custos fixos.
                </p>
              </div>
            </div>
          </motion.aside>

          {/* Conteúdo Principal */}
          <div className="flex flex-col gap-7">
            {/* Camada de Análise Executiva & Veredito */}
            <ExecutiveSummary
              analysis={analysis}
              periodo={periodo}
              onSelectRegime={regime => set('regimeDev', regime)}
            />

            {/* Grid Comparativo de Cenários */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
                  {analysis.isCustomSplit
                    ? 'Comparação Direta: Simulação Atual vs Cenário Base (50/50)'
                    : 'Detalhamento Financeiro do Cenário Base (Equilíbrio 50/50)'}
                </h3>
                {analysis.isCustomSplit && (
                  <button
                    type="button"
                    onClick={() => set('pctDevCenario1', 50)}
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Restaurar Equilíbrio 50/50
                  </button>
                )}
              </div>

              <div
                className={`grid grid-cols-1 gap-6 ${
                  analysis.isCustomSplit ? 'xl:grid-cols-2' : ''
                }`}
              >
                {analysis.isCustomSplit ? (
                  <>
                    <ScenarioCard
                      key={`custom-${analysis.current.dShare}`}
                      scenario={analysis.current}
                      brutoTotal={displayedBrutoTotal}
                      index={0}
                      isFeatured={true}
                      periodo={periodo}
                      badgeText={
                        analysis.current.pLiq < 0
                          ? 'Déficit no Parceiro'
                          : 'Simulação Atual'
                      }
                      badgeTone={analysis.current.pLiq < 0 ? 'amber' : 'blue'}
                      deltaVsBaseline={{
                        devLiq: analysis.deltaVsBaseline.devLiq,
                        partnerLiq: analysis.deltaVsBaseline.partnerLiq,
                      }}
                    />
                    <ScenarioCard
                      key="baseline-50"
                      scenario={analysis.baseline50}
                      brutoTotal={displayedBrutoTotal}
                      index={1}
                      isFeatured={false}
                      periodo={periodo}
                      badgeText="Cenário Base • 50/50"
                      badgeTone="emerald"
                    />
                  </>
                ) : (
                  displayedResults.map((s, i) => (
                    <ScenarioCard
                      key={s.id}
                      scenario={s}
                      brutoTotal={displayedBrutoTotal}
                      index={i}
                      isFeatured={true}
                      periodo={periodo}
                      badgeText="Recomendado • Equilíbrio 50/50"
                      badgeTone="emerald"
                    />
                  ))
                )}
              </div>
            </div>

            {/* Gráfico Comparativo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-sm backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                    Comparativo de Saldo Líquido & Impostos ({periodo === 'anual' ? 'Anual' : 'Mensal'})
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {analysis.isCustomSplit
                      ? 'Visualização lado a lado entre a partilha configurada e o equilíbrio 50/50'
                      : 'Distribuição líquida entre Parceiro, Desenvolvedor e carga tributária total'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    <span className="text-[11px] font-bold text-slate-600">
                      Empresa A (Parceiro)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    <span className="text-[11px] font-bold text-slate-600">
                      Empresa B (Dev)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="text-[11px] font-bold text-slate-600">
                      Impostos Totais
                    </span>
                  </div>
                </div>
              </div>
              <ComparisonChart results={chartResults} />
            </motion.div>

            {/* Enquadramento Contratual (Minuta V3) */}
            <ContractFramework
              inputs={inputs}
              onAlignWithContract={handleAlignWithContract}
            />
          </div>
        </div>

        <footer className="mt-20 pt-8 border-t border-slate-200 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
            Preço Aberto Intelligence &copy; 2026
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
