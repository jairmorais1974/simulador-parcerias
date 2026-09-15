import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, Tooltip, Legend,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ScenarioResult, formatBRL } from '../lib/calc';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface Props {
  results: ScenarioResult[];
}

export function ComparisonChart({ results }: Props) {
  const labels = results.map(r => r.label);

  const data = {
    labels,
    datasets: [
      {
        label: 'Líquido Parceiro (PJ)',
        data: results.map(r => r.pLiq),
        backgroundColor: (ctx: any) => {
          const chart = ctx.chart;
          const {ctx: canvasCtx, chartArea} = chart;
          if (!chartArea) return 'rgba(203, 213, 225, 0.5)';
          const gradient = canvasCtx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, 'rgba(203, 213, 225, 0.3)');
          gradient.addColorStop(1, 'rgba(203, 213, 225, 0.6)');
          return gradient;
        },
        borderColor: '#cbd5e1',
        borderWidth: 1.5,
        borderRadius: 12,
        maxBarThickness: 42,
        hoverBackgroundColor: 'rgba(203, 213, 225, 0.8)'
      },
      {
        label: 'Líquido Jair — Dev (PF)',
        data: results.map(r => r.dLiq),
        backgroundColor: (ctx: any) => {
          const chart = ctx.chart;
          const {ctx: canvasCtx, chartArea} = chart;
          if (!chartArea) return '#2563eb';
          const gradient = canvasCtx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, '#2563eb'); // Royal Blue
          gradient.addColorStop(1, '#0284c7'); // Sky Blue
          return gradient;
        },
        borderColor: '#2563eb',
        borderWidth: 1.5,
        borderRadius: 12,
        maxBarThickness: 42,
        hoverBackgroundColor: '#1d4ed8'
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
          callback: v => `R$ ${(Number(v) / 1000).toFixed(0)}k`,
        },
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { 
          color: '#334155', 
          font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' },
          padding: 10
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#ffffff',
        titleFont: { family: 'Space Grotesk', size: 13, weight: 'bold' },
        titleColor: '#0f172a',
        bodyFont: { family: 'Plus Jakarta Sans', size: 12, weight: 600 },
        bodyColor: '#334155',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        padding: 16,
        cornerRadius: 16,
        displayColors: true,
        boxWidth: 8,
        boxHeight: 8,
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
