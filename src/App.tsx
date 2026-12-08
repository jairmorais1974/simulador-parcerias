import { useMemo, useState, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulator, buildShareUrl } from './hooks/useSimulator';
import { projectResult, RegimeDev } from './lib/calc';
import { buildComparativeAnalysis } from './lib/analytics';
import { SliderControl, NumberInput, RangeSlider } from './components/Controls';
import { ScenarioCard } from './components/ScenarioCard';
import { ComparisonChart } from './components/ComparisonChart';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { ContractFramework } from './components/ContractFramework';
import { ResultsBar } from './components/ResultsBar';
import { SensitivityPanel } from './components/SensitivityPanel';
import { SavedScenarios } from './components/SavedScenarios';
import {
  BarChart3,
  Settings2,
  HelpCircle,
  Calculator,
  SlidersHorizontal,
  Layers,
  Wallet,
  RotateCcw,
  Link2,
  Printer,
  Bookmark,
  LayoutDashboard,
  ListTree,
  Activity,
  FileText,
  Check,
} from 'lucide-react';

const SPLIT_PRESETS = [
  { label: '30/70', value: 30 },
  { label: '40/60', value: 40 },
  { label: '50/50', value: 50 },
  { label: '60/40', value: 60 },
];

const REGIME_OPTIONS: { value: RegimeDev; label: string; hint: string }[] = [
  { value: 'simples', label: 'Simples', hint: 'Usa a alíquota AB informada acima.' },
  { value: 'lucro_presumido', label: 'Lucro Pres.', hint: 'Carga fixa estimada de 17% sobre a NF.' },
  { value: 'pf', label: 'PF (IRPF)', hint: 'Tabela progressiva IRPF 2026 com redutor (Lei 15.270/2025).' },
];

type Tab = 'visao' | 'detalhe' | 'sensibilidade' | 'cenarios' | 'contrato';

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="pt-5 first:pt-0 border-t first:border-t-0 border-slate-100 space-y-4">
      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        <span className="text-blue-600">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

function SegButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 text-center py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
        active ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      {children}
    </button>
  );
}

function App() {
  const {
    inputs,
    set,
    reset,
    results,
    brutoTotal,
    periodo,
    setPeriodo,
    saved,
    saveScenario,
    loadScenario,
    deleteScenario,
  } = useSimulator();

  const [tab, setTab] = useState<Tab>('visao');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  const displayedResults = projectResult(results, periodo);
  const displayedBrutoTotal = periodo === 'anual' ? brutoTotal : brutoTotal / 12;

  const analysis = useMemo(() => buildComparativeAnalysis(inputs, periodo), [inputs, periodo]);

  const chartResults = analysis.isCustomSplit
    ? [analysis.current, analysis.baseline50]
    : displayedResults;

  const handleAlignWithContract = () => {
    set('pctDevCenario1', 50);
    if (inputs.regimeDev === 'pf') set('regimeDev', 'simples');
  };

  const handleShare = async () => {
    const url = buildShareUrl(inputs, periodo);
    try {
      await navigator.clipboard.writeText(url);
      setToast('Link da simulação copiado!');
    } catch {
      window.prompt('Copie o link da simulação:', url);
    }
  };

  const handleSave = (name: string) => {
    saveScenario(name);
    setToast('Cenário salvo!');
  };

  const handleQuickSave = () => {
    handleSave('');
    setTab('cenarios');
  };

  const isAnual = periodo === 'anual';
  const regimeHint = REGIME_OPTIONS.find(r => r.value === inputs.regimeDev)?.hint;

  const TABS: { key: Tab; label: string; icon: ReactNode; badge?: number }[] = [
    { key: 'visao', label: 'Visão geral', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'detalhe', label: 'Detalhamento', icon: <ListTree className="w-4 h-4" /> },
    { key: 'sensibilidade', label: 'Sensibilidade', icon: <Activity className="w-4 h-4" /> },
    { key: 'cenarios', label: 'Cenários salvos', icon: <Bookmark className="w-4 h-4" />, badge: saved.length },
    { key: 'contrato', label: 'Contrato V3', icon: <FileText className="w-4 h-4" /> },
  ];

  const actionBtn =
    'inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg border transition-colors cursor-pointer';

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 selection:bg-blue-600/10">
      {/* Fundo decorativo */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 print:hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-blue-200/35 blur-[130px] animate-float-slow" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-200/25 blur-[120px] animate-float-slower" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-10">
        {/* Cabeçalho compacto */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-5"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                Simulador de Parcerias{' '}
                <span className="bg-gradient-to-r from-blue-700 via-sky-600 to-emerald-600 bg-clip-text text-transparent">
                  Repasse & Margem
                </span>
              </h1>
              <p className="text-slate-500 text-xs md:text-sm font-medium leading-relaxed max-w-2xl">
                Calcule a NF de repasse (VR), compare partilhas e regimes tributários e verifique a aderência à{' '}
                <strong className="text-slate-700">Minuta V3 (Jair Morais & Imperial Master)</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleQuickSave}
              className={`${actionBtn} bg-blue-600 border-blue-600 text-white hover:bg-blue-700`}
            >
              <Bookmark className="w-3.5 h-3.5" /> Salvar cenário
            </button>
            <button
              type="button"
              onClick={handleShare}
              className={`${actionBtn} bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700`}
            >
              <Link2 className="w-3.5 h-3.5" /> Copiar link
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${actionBtn} bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700`}
            >
              <Printer className="w-3.5 h-3.5" /> Imprimir / PDF
            </button>
            <button
              type="button"
              onClick={() => {
                reset();
                setToast('Parâmetros restaurados');
              }}
              className={`${actionBtn} bg-white border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600`}
              title="Restaurar valores padrão"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restaurar
            </button>
          </div>
        </motion.header>

        {/* Resultados sempre visíveis */}
        <ResultsBar
          current={analysis.current}
          periodo={periodo}
          isCustomSplit={analysis.isCustomSplit}
          deltaVsBaseline={analysis.deltaVsBaseline}
        />

        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8 items-start">
          {/* Painel de parâmetros */}
          <motion.aside
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-5 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:pr-1 print:hidden"
          >
            <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100">
                    <Settings2 className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900 leading-tight">Parâmetros</h2>
                    <p className="text-[10px] text-slate-500 font-medium">Recalcula em tempo real</p>
                  </div>
                </div>
                <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-1 w-36">
                  <SegButton active={isAnual} onClick={() => setPeriodo('anual')}>
                    Anual
                  </SegButton>
                  <SegButton active={!isAnual} onClick={() => setPeriodo('mensal')}>
                    Mensal
                  </SegButton>
                </div>
              </div>

              <div className="space-y-5">
                <Section icon={<SlidersHorizontal className="w-3.5 h-3.5" />} title="1. Partilha de receita">
                  <RangeSlider
                    label="Percentual do Dev"
                    value={inputs.pctDevCenario1 ?? 50}
                    min={0}
                    max={100}
                    step={1}
                    suffix="%"
                    presets={SPLIT_PRESETS}
                    onChange={v => set('pctDevCenario1', v)}
                  />
                </Section>

                <Section icon={<Layers className="w-3.5 h-3.5" />} title="2. Volume & preço">
                  <SliderControl
                    label="Licenças por ano"
                    min={0}
                    max={1_000_000}
                    sliderMax={500}
                    step={1}
                    currentValue={inputs.licencas}
                    onChange={v => set('licencas', Math.round(v))}
                    hint={`≈ ${(inputs.licencas / 12).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}/mês`}
                  />
                  <SliderControl
                    label="Preço por licença"
                    min={0}
                    max={100_000_000}
                    sliderMax={50_000}
                    step={100}
                    currentValue={inputs.preco}
                    onChange={v => set('preco', v)}
                    isCurrency
                  />
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Faturamento bruto {isAnual ? 'anual' : 'mensal'}
                    </span>
                    <span className="text-sm font-extrabold font-mono tabular-nums text-slate-900">
                      {displayedBrutoTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </Section>

                <Section icon={<Calculator className="w-3.5 h-3.5" />} title="3. Estrutura tributária">
                  <div className="grid grid-cols-2 gap-3">
                    <NumberInput
                      label="Parceiro [AA]"
                      value={inputs.taxPJ}
                      suffix="%"
                      min={0}
                      max={50}
                      step={0.1}
                      onChange={v => set('taxPJ', v)}
                    />
                    <NumberInput
                      label="Dev [AB]"
                      value={inputs.taxDev}
                      suffix="%"
                      min={0}
                      max={50}
                      step={0.1}
                      onChange={v => set('taxDev', v)}
                      disabled={inputs.regimeDev !== 'simples'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                      Regime tributário do Dev
                    </label>
                    <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                      {REGIME_OPTIONS.map(opt => (
                        <SegButton
                          key={opt.value}
                          active={inputs.regimeDev === opt.value}
                          onClick={() => set('regimeDev', opt.value)}
                        >
                          {opt.label}
                        </SegButton>
                      ))}
                    </div>
                    {regimeHint && (
                      <p className="text-[10px] text-slate-500 font-medium leading-snug">{regimeHint}</p>
                    )}
                  </div>
                </Section>

                <Section
                  icon={<Wallet className="w-3.5 h-3.5" />}
                  title={`4. Custos fixos (${isAnual ? 'anual' : 'mensal'})`}
                >
                  <SliderControl
                    label="Custo operacional Parceiro"
                    min={0}
                    max={isAnual ? 1_200_000_000 : 100_000_000}
                    sliderMax={isAnual ? 2_400_000 : 200_000}
                    step={isAnual ? 1200 : 100}
                    currentValue={isAnual ? inputs.custoP * 12 : inputs.custoP}
                    onChange={v => set('custoP', isAnual ? v / 12 : v)}
                    isCurrency
                  />
                  <SliderControl
                    label="Infra / servidor Dev"
                    min={0}
                    max={isAnual ? 1_200_000_000 : 100_000_000}
                    sliderMax={isAnual ? 600_000 : 50_000}
                    step={isAnual ? 1200 : 100}
                    currentValue={isAnual ? inputs.custoD * 12 : inputs.custoD}
                    onChange={v => set('custoD', isAnual ? v / 12 : v)}
                    isCurrency
                  />
                </Section>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex gap-3 shadow-xs">
              <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <p className="text-xs text-slate-800 font-bold">Fórmula de repasse</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-blue-700">
                    VR = k×VB×(1−AA) / (1−AB×(1−k))
                  </code>{' '}
                  — com k = 50%:{' '}
                  <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-blue-700">
                    VB×(1−AA)/(2−AB)
                  </code>
                  . Garante a partilha líquida antes dos custos fixos.
                </p>
              </div>
            </div>
          </motion.aside>

          {/* Conteúdo principal */}
          <div className="flex flex-col gap-6 min-w-0">
            {/* Abas */}
            <nav className="flex gap-1 p-1 bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-x-auto print:hidden">
              {TABS.map(t => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    tab === t.key
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {t.icon}
                  {t.label}
                  {!!t.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                        tab === t.key ? 'bg-white/20' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {tab === 'visao' && (
              <>
                <ExecutiveSummary
                  analysis={analysis}
                  periodo={periodo}
                  onSelectRegime={regime => set('regimeDev', regime)}
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-7 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                        Saldo líquido & impostos ({isAnual ? 'anual' : 'mensal'})
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {analysis.isCustomSplit
                          ? 'Partilha configurada vs equilíbrio 50/50'
                          : 'Distribuição entre Parceiro, Dev e carga tributária'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-4">
                      {[
                        ['bg-slate-500', 'Parceiro'],
                        ['bg-blue-600', 'Dev'],
                        ['bg-amber-500', 'Impostos'],
                      ].map(([c, l]) => (
                        <div key={l} className="flex items-center gap-2">
                          <div className={`w-2.5 h-2.5 rounded-full ${c}`} />
                          <span className="text-[11px] font-bold text-slate-600">{l}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <ComparisonChart results={chartResults} />
                </motion.div>
              </>
            )}

            {tab === 'detalhe' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
                    {analysis.isCustomSplit
                      ? 'Simulação atual vs cenário base (50/50)'
                      : 'Detalhamento do cenário base (50/50)'}
                  </h3>
                  {analysis.isCustomSplit && (
                    <button
                      type="button"
                      onClick={() => set('pctDevCenario1', 50)}
                      className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      Restaurar 50/50
                    </button>
                  )}
                </div>
                <div className={`grid grid-cols-1 gap-6 ${analysis.isCustomSplit ? '2xl:grid-cols-2' : ''}`}>
                  {analysis.isCustomSplit ? (
                    <>
                      <ScenarioCard
                        key={`custom-${analysis.current.dShare}`}
                        scenario={analysis.current}
                        brutoTotal={displayedBrutoTotal}
                        index={0}
                        isFeatured
                        periodo={periodo}
                        badgeText={analysis.current.pLiq < 0 ? 'Déficit no Parceiro' : 'Simulação Atual'}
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
                        isFeatured
                        periodo={periodo}
                        badgeText="Recomendado • Equilíbrio 50/50"
                        badgeTone="emerald"
                      />
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'sensibilidade' && (
              <SensitivityPanel inputs={inputs} periodo={periodo} onApply={set} />
            )}

            {tab === 'cenarios' && (
              <SavedScenarios
                saved={saved}
                periodo={periodo}
                onSave={handleSave}
                onLoad={id => {
                  loadScenario(id);
                  setToast('Cenário carregado');
                }}
                onDelete={deleteScenario}
              />
            )}

            {tab === 'contrato' && (
              <ContractFramework inputs={inputs} onAlignWithContract={handleAlignWithContract} />
            )}
          </div>
        </div>

        <footer className="mt-16 pt-6 border-t border-slate-200 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
            Preço Aberto Intelligence &copy; 2026 • Valores estimados, não substituem orientação contábil
          </p>
        </footer>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg print:hidden"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
