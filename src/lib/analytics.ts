import {
  SimInputs,
  ScenarioResult,
  RegimeDev,
  calcScenario,
  projectResult,
  formatBRL,
} from './calc';

export interface AnalyticalInsight {
  id: string;
  type: 'positive' | 'neutral' | 'warning' | 'info';
  title: string;
  description: string;
  metric?: string;
}

export interface RegimeComparisonItem {
  regime: RegimeDev;
  label: string;
  shortLabel: string;
  abPct: number;
  vr: number;
  dImpostos: number;
  dLiq: number;
  pLiq: number;
  totalImpostos: number;
  isCurrent: boolean;
  isBestForDev: boolean;
  deltaDevVsCurrent: number;
}

export interface ComparativeAnalysis {
  current: ScenarioResult;
  baseline50: ScenarioResult;
  isCustomSplit: boolean;
  totalImpostos: number;
  totalCustos: number;
  totalLiquido: number;
  cargaTributariaPct: number;
  eficienciaLiquidaPct: number;
  margemParceiroPct: number;
  margemDevPct: number;
  ticketPorLicenca: number;
  vrPctBruto: number;
  deltaVsBaseline: {
    devLiq: number;
    partnerLiq: number;
    vr: number;
    impostos: number;
  };
  regimeComparison: RegimeComparisonItem[];
  bestRegimeForDev: RegimeComparisonItem;
  verdict: {
    badge: string;
    tone: 'emerald' | 'blue' | 'amber' | 'rose';
    title: string;
    subtitle: string;
  };
  insights: AnalyticalInsight[];
}

export function formatPercent(val: number, decimals = 1): string {
  return `${val.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatDeltaBRL(val: number): string {
  const prefix = val > 0 ? '+' : val < 0 ? '-' : '';
  return `${prefix}${formatBRL(Math.abs(val))}`;
}

const REGIME_LABELS: Record<RegimeDev, { label: string; shortLabel: string }> = {
  simples: { label: 'Simples Nacional', shortLabel: 'Simples' },
  lucro_presumido: { label: 'Lucro Presumido (17%)', shortLabel: 'Lucro Pres.' },
  pf: { label: 'Pessoa Física (IRPF)', shortLabel: 'PF (IRPF)' },
};

/**
 * Gera camada analítica derivada a partir dos cálculos puros de `calcScenario`,
 * comparando a simulação atual com o cenário base 50/50 e os 3 regimes tributários do Dev.
 */
export function buildComparativeAnalysis(
  inputs: SimInputs,
  periodo: 'mensal' | 'anual',
): ComparativeAnalysis {
  const current = projectResult(calcScenario(inputs), periodo)[0];
  const baseline50 = projectResult(
    calcScenario({ ...inputs, pctDevCenario1: 50 }),
    periodo,
  )[0];

  const isCustomSplit = (inputs.pctDevCenario1 ?? 50) !== 50;

  const totalImpostos = current.pImpostos + current.dIRPF;
  const totalCustos = current.pCustos + current.dInfra;
  const totalLiquido = current.pLiq + current.dLiq;

  const cargaTributariaPct = current.vb > 0 ? (totalImpostos / current.vb) * 100 : 0;
  const eficienciaLiquidaPct = current.vb > 0 ? (totalLiquido / current.vb) * 100 : 0;
  const margemParceiroPct = current.pBruto > 0 ? (current.pLiq / current.pBruto) * 100 : 0;
  const margemDevPct = current.dBruto > 0 ? (current.dLiq / current.dBruto) * 100 : 0;
  const ticketPorLicenca = inputs.licencas > 0 ? current.vb / inputs.licencas : 0;
  const vrPctBruto = current.vb > 0 ? (current.vr / current.vb) * 100 : 0;

  const baseTotalImpostos = baseline50.pImpostos + baseline50.dIRPF;
  const deltaVsBaseline = {
    devLiq: current.dLiq - baseline50.dLiq,
    partnerLiq: current.pLiq - baseline50.pLiq,
    vr: current.vr - baseline50.vr,
    impostos: totalImpostos - baseTotalImpostos,
  };

  // Comparação dos 3 regimes tributários para o Dev mantendo a partilha atual
  const regimes: RegimeDev[] = ['simples', 'lucro_presumido', 'pf'];
  const rawRegimeItems = regimes.map(regime => {
    const res = projectResult(calcScenario({ ...inputs, regimeDev: regime }), periodo)[0];
    return {
      regime,
      label: REGIME_LABELS[regime].label,
      shortLabel: REGIME_LABELS[regime].shortLabel,
      abPct: res.abPct,
      vr: res.vr,
      dImpostos: res.dIRPF,
      dLiq: res.dLiq,
      pLiq: res.pLiq,
      totalImpostos: res.pImpostos + res.dIRPF,
      isCurrent: inputs.regimeDev === regime,
    };
  });

  const maxDevLiq = Math.max(...rawRegimeItems.map(item => item.dLiq));
  const regimeComparison: RegimeComparisonItem[] = rawRegimeItems.map(item => ({
    ...item,
    isBestForDev: item.dLiq === maxDevLiq,
    deltaDevVsCurrent: item.dLiq - current.dLiq,
  }));

  const bestRegimeForDev =
    regimeComparison.find(r => r.isBestForDev) ?? regimeComparison[0];

  // Construção do Veredito Executivo
  let verdict: ComparativeAnalysis['verdict'];
  const periodLabel = periodo === 'anual' ? 'ao ano' : 'por mês';

  if (current.pLiq < 0) {
    verdict = {
      badge: 'Atenção: Margem Negativa',
      tone: 'rose',
      title: `Parceiro opera com déficit de ${formatBRL(Math.abs(current.pLiq))} ${periodLabel}`,
      subtitle:
        'Os custos operacionais e o repasse superam a receita líquida do Parceiro. Reduza custos fixos, ajuste o preço por licença ou recalibre a partilha.',
    };
  } else if (!isCustomSplit) {
    verdict = {
      badge: 'Equilíbrio Tributário 50/50',
      tone: 'emerald',
      title: `Paridade líquida atingida com eficiência de ${formatPercent(eficienciaLiquidaPct)}`,
      subtitle: `O repasse (VR) de ${formatBRL(current.vr)} equaliza o resultado líquido antes de custos fixos, mantendo carga tributária total de ${formatPercent(cargaTributariaPct)}.`,
    };
  } else if (deltaVsBaseline.devLiq > 0) {
    verdict = {
      badge: `Partilha ${current.dShare} Dev / ${current.pShare} Par`,
      tone: 'blue',
      title: `Cenário favorece o Desenvolvedor em ${formatBRL(deltaVsBaseline.devLiq)} ${periodLabel}`,
      subtitle: `Em comparação ao Equilíbrio 50/50, o saldo líquido do Dev sobe ${formatBRL(deltaVsBaseline.devLiq)} enquanto o Parceiro reduz em ${formatBRL(Math.abs(deltaVsBaseline.partnerLiq))}.`,
    };
  } else {
    verdict = {
      badge: `Partilha ${current.dShare} Dev / ${current.pShare} Par`,
      tone: 'amber',
      title: `Cenário favorece o Parceiro em ${formatBRL(deltaVsBaseline.partnerLiq)} ${periodLabel}`,
      subtitle: `Em comparação ao Equilíbrio 50/50, o Parceiro retém ${formatBRL(deltaVsBaseline.partnerLiq)} adicionais e a NF de repasse (VR) cai para ${formatBRL(current.vr)}.`,
    };
  }

  // Insights automáticos acionáveis
  const insights: AnalyticalInsight[] = [];

  // 1. Insight de Regime Tributário do Dev
  if (bestRegimeForDev.regime !== inputs.regimeDev && bestRegimeForDev.deltaDevVsCurrent > 1) {
    insights.push({
      id: 'regime-optimization',
      type: 'positive',
      title: `Oportunidade Tributária: ${bestRegimeForDev.label}`,
      description: `Migrar do regime atual para ${bestRegimeForDev.label} aumenta o líquido do Dev em ${formatBRL(bestRegimeForDev.deltaDevVsCurrent)} ${periodLabel} (alíquota efetiva de ${formatPercent(bestRegimeForDev.abPct)}).`,
      metric: formatDeltaBRL(bestRegimeForDev.deltaDevVsCurrent),
    });
  } else {
    insights.push({
      id: 'regime-optimal',
      type: 'positive',
      title: `Regime Atual Otimizado (${REGIME_LABELS[inputs.regimeDev].shortLabel})`,
      description: `Entre Simples (${formatPercent(inputs.taxDev)}), Lucro Presumido (17,0%) e PF (IRPF), o regime selecionado entrega o melhor retorno líquido para o Dev.`,
      metric: formatPercent(current.abPct),
    });
  }

  // 2. Insight de Partilha vs 50/50
  if (isCustomSplit) {
    const taxDeltaText =
      Math.abs(deltaVsBaseline.impostos) < 1
        ? 'sem alterar a carga tributária total'
        : deltaVsBaseline.impostos < 0
          ? `gerando economia fiscal de ${formatBRL(Math.abs(deltaVsBaseline.impostos))} ${periodLabel}`
          : `com acréscimo fiscal de ${formatBRL(deltaVsBaseline.impostos)} ${periodLabel}`;

    insights.push({
      id: 'split-vs-baseline',
      type: 'info',
      title: 'Diferença vs Cenário Base (50/50)',
      description: `A partilha ${current.dShare}/${current.pShare} desloca a NF de repasse em ${formatDeltaBRL(deltaVsBaseline.vr)} ${periodLabel}, ${taxDeltaText}.`,
      metric: formatDeltaBRL(deltaVsBaseline.vr),
    });
  } else {
    insights.push({
      id: 'equilibrium-confirmed',
      type: 'info',
      title: 'Paridade Contratual 50/50 Ativa',
      description: `Com AA=${formatPercent(current.aaPct)} e AB=${formatPercent(current.abPct)}, a fórmula ajusta o repasse para compensar a bitributação na NF de serviço.`,
      metric: formatBRL(current.vr),
    });
  }

  // 3. Insight de Custos e Margem
  if (totalCustos > 0) {
    const custosPct = current.vb > 0 ? (totalCustos / current.vb) * 100 : 0;
    insights.push({
      id: 'cost-impact',
      type: custosPct > 25 ? 'warning' : 'neutral',
      title: 'Impacto de Custos Operacionais & Infra',
      description: `Os custos fixos consomem ${formatPercent(custosPct)} do faturamento bruto (${formatBRL(totalCustos)} ${periodLabel}), resultando em margem líquida consolidada de ${formatPercent(eficienciaLiquidaPct)}.`,
      metric: `-${formatPercent(custosPct)}`,
    });
  } else {
    insights.push({
      id: 'zero-fixed-costs',
      type: 'neutral',
      title: 'Operação Sem Custos Fixos Alocados',
      description: `Nenhuma despesa operacional ou de infraestrutura foi informada. A eficiência líquida consolidada de ${formatPercent(eficienciaLiquidaPct)} reflete apenas a carga tributária.`,
      metric: formatPercent(eficienciaLiquidaPct),
    });
  }

  return {
    current,
    baseline50,
    isCustomSplit,
    totalImpostos,
    totalCustos,
    totalLiquido,
    cargaTributariaPct,
    eficienciaLiquidaPct,
    margemParceiroPct,
    margemDevPct,
    ticketPorLicenca,
    vrPctBruto,
    deltaVsBaseline,
    regimeComparison,
    bestRegimeForDev,
    verdict,
    insights,
  };
}
