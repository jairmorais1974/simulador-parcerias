import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ScenarioResult, formatBRL } from '../lib/calc';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface Props {
  results: ScenarioResult[];
}

function formatAxisBRL(value: number): string {
  if (Math.abs(value) >= 1000) {
    const k = value / 1000;
    return `R$ ${Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return `R$ ${value.toFixed(0)}`;
}

export function ComparisonChart({ results }: Props) {
  const labels = results.map(r =>
    r.isEquilibrium
      ? 'Base Equilíbrio (50/50)'
      : `Simulação (${r.dShare} Dev / ${r.pShare} Par)`,
  );

  const data = {
    labels,
    datasets: [
      {
        label: 'Líquido Empresa A (Parceiro)',
        data: results.map(r => r.pLiq),
        backgroundColor: 'rgba(100, 116, 139, 0.78)',
        borderColor: '#475569',
        borderWidth: 1.5,
        borderRadius: 10,
        maxBarThickness: 48,
        hoverBackgroundColor: 'rgba(71, 85, 105, 0.92)',
      },
      {
        label: 'Líquido Empresa B (Dev)',
        data: results.map(r => r.dLiq),
        backgroundColor: '#2563eb',
        borderColor: '#1d4ed8',
        borderWidth: 1.5,
        borderRadius: 10,
        maxBarThickness: 48,
        hoverBackgroundColor: '#1d4ed8',
      },
      {
        label: 'Impostos Totais (AA + AB)',
        data: results.map(r => r.pImpostos + r.dIRPF),
        backgroundColor: 'rgba(245, 158, 11, 0.78)',
        borderColor: '#d97706',
        borderWidth: 1.5,
        borderRadius: 10,
        maxBarThickness: 48,
        hoverBackgroundColor: 'rgba(217, 119, 6, 0.92)',
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#e2e8f0', drawTicks: false },
        border: { display: false },
        ticks: {
          color: '#475569',
          font: { family: 'JetBrains Mono', size: 11, weight: 600 },
          padding: 10,
          callback: v => formatAxisBRL(Number(v)),
        },
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#334155',
          font: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' },
          padding: 10,
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#ffffff',
        titleFont: { family: 'Space Grotesk', size: 13, weight: 'bold' },
        titleColor: '#0f172a',
        bodyFont: { family: 'JetBrains Mono', size: 12, weight: 600 },
        bodyColor: '#334155',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        padding: 14,
        cornerRadius: 14,
        displayColors: true,
        boxWidth: 10,
        boxHeight: 10,
        boxPadding: 6,
        callbacks: {
          label: ctx => ` ${ctx.dataset.label}: ${formatBRL(ctx.raw as number)}`,
        },
      },
    },
  };

  return (
    <div className="w-full h-[320px]">
      <Bar data={data} options={options} />
    </div>
  );
}
