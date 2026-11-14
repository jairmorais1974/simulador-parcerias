import React from 'react';

interface Props {
  label: string;
  value: string | number;
  valueSuffix?: string;
  min: number;
  max: number;
  step?: number;
  currentValue: number;
  onChange: (v: number) => void;
  accentColor?: string;
  isCurrency?: boolean;
}

const formatCurrencyValue = (num: number) => {
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export function SliderControl({
  label,
  min,
  max,
  currentValue,
  onChange,
  accentColor = 'blue',
  isCurrency = false,
}: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isCurrency) {
      const digits = e.target.value.replace(/\D/g, '');
      const numericValue = Number(digits) / 100;
      onChange(numericValue);
    } else {
      onChange(Number(e.target.value));
    }
  };

  const handleBlur = () => {
    const bounded = Math.min(max, Math.max(min, currentValue));
    onChange(bounded);
  };

  return (
    <div className="flex flex-col gap-1.5 group">
      <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider group-focus-within:text-blue-700 group-hover:text-slate-900 transition-colors">
        {label}
      </label>
      <div
        className="
          relative flex items-center bg-slate-50/90 border border-slate-200/90 rounded-xl px-3.5 py-2.5
          hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10
          transition-all duration-200 shadow-xs
        "
      >
        <input
          type={isCurrency ? 'text' : 'number'}
          value={isCurrency ? formatCurrencyValue(currentValue) : currentValue}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`
            w-full bg-transparent text-sm font-bold font-mono tabular-nums outline-none border-0 p-0 focus:ring-0
            ${accentColor === 'blue' ? 'text-slate-900' : 'text-emerald-700'}
          `}
        />
      </div>
    </div>
  );
}

export function RangeSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  suffix = '%',
  subtitle,
  presets,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  subtitle?: string;
  presets?: Array<{ label: string; value: number }>;
}) {
  return (
    <div className="flex flex-col gap-2.5 group">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider group-hover:text-blue-700 transition-colors">
          {label}
        </label>
        <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-extrabold rounded-lg font-mono tabular-nums">
          {value}
          {suffix}
        </span>
      </div>

      {subtitle && (
        <span className="text-xs text-slate-600 font-semibold tabular-nums">
          {subtitle}
        </span>
      )}

      <div className="relative flex items-center pt-0.5">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {presets && presets.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {presets.map(preset => {
            const active = value === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => onChange(preset.value)}
                className={`py-1.5 px-1 rounded-lg text-[11px] font-bold tabular-nums border transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 0.01,
  suffix,
}: NumberInputProps) {
  return (
    <div className="flex flex-col gap-1.5 group">
      <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider group-focus-within:text-blue-700 group-hover:text-slate-900 transition-colors">
        {label}
      </label>
      <div
        className="
          relative flex items-center bg-slate-50/90 border border-slate-200/90 rounded-xl px-3.5 py-2.5
          hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10
          transition-all duration-200 shadow-xs
        "
      >
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={e => onChange(Number(e.target.value))}
          className="w-full bg-transparent text-sm font-bold font-mono tabular-nums text-slate-900 outline-none border-0 p-0 focus:ring-0"
        />
        {suffix && (
          <span className="text-xs font-bold text-slate-500 uppercase ml-2 select-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
