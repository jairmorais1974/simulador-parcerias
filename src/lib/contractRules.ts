import { SimInputs } from './calc';

export interface ContractComplianceItem {
  id: string;
  clause: string;
  title: string;
  status: 'conforme' | 'atencao' | 'divergente';
  detail: string;
}

export const CONTRACT_METADATA = {
  title: 'Minuta de Contrato de Licenciamento de Software e Exploração Comercial (V3)',
  product: 'PREÇO ABERTO',
  model: 'Software as a Service (SaaS)',
  territory: 'Território Nacional (Exclusividade Absoluta)',
  termYears: 2,
  noticeDays: 30,
  payoutBusinessDays: 5,
  defaultGraceDays: 30,
  forum: 'Comarca de Ananindeua — PA',
  licenciante: {
    role: 'LICENCIANTE (Desenvolvedor — Empresa B)',
    name: '33.029.616 JAIR MORAIS DOS SANTOS',
    cnpj: '33.029.626/0001-44',
    obligations: [
      'Estabilidade técnica, segurança e alta disponibilidade da infraestrutura em nuvem;',
      'Correção de bugs, falhas sistêmicas e atualizações evolutivas essenciais;',
      'Suporte técnico de 2º nível para incidentes estruturais da plataforma;',
      'Detenção integral da propriedade intelectual, códigos-fonte, algoritmos e marca.',
    ],
  },
  licenciada: {
    role: 'LICENCIADA (Operadora — Empresa A)',
    name: 'IMPERIAL MASTER LTDA',
    cnpj: '31.098.102/0001-15',
    location: 'Santana do Araguaia/PA',
    obligations: [
      'Prospecção ativa, marketing e expansão comercial em todo o território nacional;',
      'Emissão de faturamento, gestão de contratos e cobrança junto a clientes e órgãos;',
      'Atendimento e suporte de 1º nível aos usuários finais do sistema;',
      'Rigoroso cumprimento das obrigações fiscais, tributárias, civis e comerciais.',
    ],
  },
} as const;

export function evaluateContractCompliance(inputs: SimInputs): {
  items: ContractComplianceItem[];
  scoreLabel: string;
  allCompliant: boolean;
} {
  const splitOk = (inputs.pctDevCenario1 ?? 50) === 50;
  const isPJ = inputs.regimeDev !== 'pf';

  const items: ContractComplianceItem[] = [
    {
      id: 'split-50-50',
      clause: 'Cláusula 4.2',
      title: 'Divisão Igualitária de Lucros (50/50)',
      status: splitOk ? 'conforme' : 'divergente',
      detail: splitOk
        ? 'Partilha configurada em 50% Licenciante / 50% Licenciada, exatamente conforme a Cláusula 4.2.'
        : `Simulação atual em ${inputs.pctDevCenario1}% Dev / ${100 - inputs.pctDevCenario1}% Parceiro diverge da regra contratual estrita de 50/50.`,
    },
    {
      id: 'licenciante-pj',
      clause: 'Qualificação das Partes',
      title: 'Enquadramento Pessoa Jurídica (CNPJ)',
      status: isPJ ? 'conforme' : 'atencao',
      detail: isPJ
        ? 'Regime PJ selecionado é compatível com a qualificação da Licenciante (CNPJ 33.029.626/0001-44).'
        : 'A minuta qualifica o Licenciante como PJ (CNPJ). Simular como PF (IRPF) altera a carga tributária prevista.',
    },
    {
      id: 'direct-costs',
      clause: 'Cláusula 4.2',
      title: 'Dedução de Custos Operacionais Diretos',
      status: 'conforme',
      detail:
        inputs.custoP > 0
          ? 'Custos operacionais da Licenciada alocados; lembre-se de incluir apenas custos diretos estritamente necessários (ex.: gateways e impostos da NF).'
          : 'Sem custos operacionais diretos deduzidos além dos impostos incidentes sobre a NF de venda.',
    },
    {
      id: 'cloud-infra',
      clause: 'Cláusula 6.1',
      title: 'Infraestrutura em Nuvem (Obrigação do Licenciante)',
      status: 'conforme',
      detail:
        inputs.custoD > 0
          ? 'Custo de servidor/nuvem considerado na margem líquida do Licenciante (Dev), alinhado à Cláusula 6.1.'
          : 'Infraestrutura em nuvem é obrigação do Licenciante; considere informar o custo mensal de nuvem para margem real.',
    },
  ];

  const conformeCount = items.filter(i => i.status === 'conforme').length;
  const allCompliant = items.every(i => i.status === 'conforme');

  return {
    items,
    scoreLabel: `${conformeCount}/${items.length} pontos conformes`,
    allCompliant,
  };
}
