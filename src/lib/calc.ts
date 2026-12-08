// Tabela progressiva mensal do IRPF (vigente desde mai/2025)
function irpfTabela(mensal: number): number {
  if (mensal <= 2428.8) return 0;
  if (mensal <= 2826.65) return mensal * 0.075 - 182.16;
  if (mensal <= 3751.05) return mensal * 0.15 - 394.16;
  if (mensal <= 4664.68) return mensal * 0.225 - 675.49;
  return mensal * 0.275 - 908.73;
}

// IRPF mensal 2026 (Lei 15.270/2025): tabela progressiva + redutor
// - base de cálculo com desconto simplificado mensal (R$ 607,20)
// - até R$ 5.000,00: redução de até R$ 312,89 (isenção na prática)
// - de R$ 5.000,01 a R$ 7.350,00: redução de R$ 978,62 - 0,133145 × rendimento
const DESCONTO_SIMPLIFICADO_MENSAL = 607.2;
export function calcIRPF(mensal: number): number {
  if (mensal <= 0) return 0;
  const base = irpfTabela(Math.max(0, mensal - DESCONTO_SIMPLIFICADO_MENSAL));
  let reducao = 0;
  if (mensal <= 5000) reducao = Math.min(312.89, base);
  else if (mensal <= 7350) reducao = Math.max(0, 978.62 - 0.133145 * mensal);
  return Math.max(0, base - reducao);
}

export function formatBRL(val: number): string {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export type RegimeDev = 'simples' | 'lucro_presumido' | 'pf';

export interface SimInputs {
  licencas: number;
  preco: number;
  taxPJ: number;          // Alíquota Parceiro AA (%) - ex: 6%
  taxDev: number;         // Alíquota Dev AB (%) - ex: 6%
  custoP: number;         // Custo operacional Parceiro (mensal)
  custoD: number;         // Custo infra Dev (mensal)
  regimeDev: RegimeDev;
  pctDevCenario1: number; // Percentual Dev no Cenário Flexível (%)
}

export interface ScenarioResult {
  id: number;
  label: string;
  pShare: string;          // ex: "70%" ou "50%"
  dShare: string;          // ex: "30%" ou "50%"
  vb: number;              // Faturamento Bruto total da venda (VB)
  vr: number;              // Repasse Dev / Base da Nota Fiscal (VR)
  aaPct: number;           // Alíquota Parceiro AA %
  abPct: number;           // Alíquota Dev AB %
  pBruto: number;
  pImpostos: number;       // Impostos Parceiro (VB * AA)
  pCustos: number;
  pLiq: number;
  dBruto: number;          // Valor da NF Dev (VR)
  dIRPF: number;           // Impostos Dev (VR * AB)
  dTaxaTipo: RegimeDev;
  dImpostoLabel: string;
  dInfra: number;
  dLiq: number;
  isEquilibrium: boolean;  // Se é a simulação 50%/50%
}

export function calcScenario(inputs: SimInputs): ScenarioResult[] {
  const {
    licencas,
    preco,
    taxPJ,
    taxDev,
    custoP,
    custoD,
    regimeDev = 'simples',
    pctDevCenario1 = 30,
  } = inputs;

  const vb = licencas * preco; // Faturamento bruto total da venda (VB)
  const aa = Math.max(0, taxPJ / 100); // Alíquota do Parceiro AA (decimal)

  let ab = Math.max(0, taxDev / 100); // Alíquota do Dev AB (decimal)
  let dImpostoLabel = `Imposto Dev (${taxDev}%)`;

  if (regimeDev === 'lucro_presumido') {
    ab = 0.17;
    dImpostoLabel = 'Lucro Presumido (17%)';
  } else if (regimeDev === 'simples') {
    ab = taxDev / 100;
    dImpostoLabel = `Simples Nacional (${taxDev}%)`;
  } else if (regimeDev === 'pf') {
    dImpostoLabel = 'Retenção IRPF (PF)';
  }

  const scenarios = [
    {
      id: 1,
      label: `Simulação Flexível (${pctDevCenario1}% Dev / ${100 - pctDevCenario1}% Par)`,
      k: pctDevCenario1 / 100,
      isEquilibrium: pctDevCenario1 === 50,
    },
  ];

  return scenarios.map(s => {
    const k = s.k;
    let vr = 0;
    let dImpostos = 0;
    let actualAbPct = regimeDev === 'lucro_presumido' ? 17 : taxDev;

    if (regimeDev === 'pf') {
      // Resolve exatamente a partilha com IRPF progressivo:
      // VR - IR(VR) = k × (VB×(1-AA) - IR(VR))  =>  f(VR) = VR - (1-k)×IR(VR) - k×L = 0
      // f é crescente (alíquota marginal < 100%), então a bisseção em [0, L] converge.
      const L = vb * (1 - aa);
      const irAnual = (v: number) => calcIRPF(v / 12) * 12;
      const f = (v: number) => v - (1 - k) * irAnual(v) - k * L;
      let lo = 0;
      let hi = Math.max(0, L);
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid) < 0) lo = mid;
        else hi = mid;
      }
      vr = (lo + hi) / 2;
      dImpostos = irAnual(vr);
      actualAbPct = vr > 0 ? (dImpostos / vr) * 100 : 0;
    } else {
      // Aplicação da fórmula contratual de equilíbrio tributário do arquivo html:
      // VR = (k * VB * (1 - AA)) / (1 - AB * (1 - k))
      // Quando k = 0.5 (50%), VR = (VB * (1 - AA)) / (2 - AB)
      const denominator = Math.max(0.01, 1 - ab * (1 - k));
      vr = (k * vb * (1 - aa)) / denominator;
      dImpostos = vr * ab;
    }

    // Empresa A (Parceiro)
    const pBruto = vb;
    const pImpostos = vb * aa;
    const pCustos = custoP * 12;
    const pLiq = pBruto - pImpostos - vr - pCustos;

    // Empresa B (Desenvolvedor)
    const dBruto = vr;
    const dInfra = custoD * 12;
    const dLiq = dBruto - dImpostos - dInfra;

    return {
      id: s.id,
      label: s.label,
      pShare: `${Math.round((1 - k) * 100)}%`,
      dShare: `${Math.round(k * 100)}%`,
      vb,
      vr,
      aaPct: taxPJ,
      abPct: actualAbPct,
      pBruto,
      pImpostos,
      pCustos,
      pLiq,
      dBruto,
      dIRPF: dImpostos,
      dTaxaTipo: regimeDev,
      dImpostoLabel,
      dInfra,
      dLiq,
      isEquilibrium: s.isEquilibrium,
    };
  });
}

/**
 * Menor quantidade de licenças (por ano) para que Parceiro e Dev
 * tenham saldo líquido >= 0 com os parâmetros atuais. Retorna null se inatingível.
 */
export function calcBreakEvenLicencas(inputs: SimInputs, maxLicencas = 1_000_000): number | null {
  const ok = (n: number) => {
    const r = calcScenario({ ...inputs, licencas: n })[0];
    return r.pLiq >= 0 && r.dLiq >= 0;
  };
  if (inputs.custoP <= 0 && inputs.custoD <= 0) return 0;
  if (inputs.preco <= 0 || !ok(maxLicencas)) return null;
  let lo = 0;
  let hi = maxLicencas;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

export function projectResult(results: ScenarioResult[], periodo: 'mensal' | 'anual'): ScenarioResult[] {
  if (periodo === 'anual') return results;
  return results.map(r => ({
    ...r,
    vb: r.vb / 12,
    vr: r.vr / 12,
    pBruto: r.pBruto / 12,
    pImpostos: r.pImpostos / 12,
    pCustos: r.pCustos / 12,
    pLiq: r.pLiq / 12,
    dBruto: r.dBruto / 12,
    dIRPF: r.dIRPF / 12,
    dInfra: r.dInfra / 12,
    dLiq: r.dLiq / 12,
  }));
}

