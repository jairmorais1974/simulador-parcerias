import React from 'react';
import { Minus, Plus } from 'lucide-react';

const formatCurrencyValue = (num: number) =>
  num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const FIELD_BOX =
  'relative flex items-center gap-2 bg-slate-50/90 border border-slate-200/90 rounded-xl px-3 py-2.5 ' +
  'hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 ' +
  'transition-all duration-200 shadow-xs';

const LABEL =
  'text-[11px] font-bold text-slate-600 uppercase tracking-wider group-focus-within:text-blue-700 transition-colors';

function StepButton({
  onClick,
  children,
  label,
  disabled,
}: {
  onClick: () => void;
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="w-7 h-7 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-blue-700 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
    >
      {children}
    </button>
  );
}

interface SliderProps {
  label: string;
  /** mantido por compatibilidade; o valor exibido vem de currentValue */
  value?: string | number;
  min: number;
  max: number;
  step?: number;
  currentValue: number;
  onChange: (v: number) => void;
  isCurrency?: boolean;
  /** limite superior da barra deslizante (o campo aceita até `max`) */
  sliderMax?: number;
  hint?: React.ReactNode;
  showSlider?: boolean;
}

export function SliderControl({
  label,
  min,
  max,
  step = 1,
  currentValue,
  onChange,
  isCurrency = false,
  sliderMax,
  hint,
  showSlider = true,
}: SliderProps) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isCurrency) {
      const digits = e.target.value.replace(/\D/g, '');
      onChange(Math.min(max, Number(digits) / 100));
    } else {
      onChange(Math.min(max, Number(e.target.value)));
    }
  };

  const rangeMax = Math.max(sliderMax ?? max, currentValue);

  return (
    <div className="flex flex-col gap-1.5 group">
      <div className="flex items-center justify-between gap-2">
        <label className={LABEL}>{label}</label>
        {hint && <span className="text-[10px] font-semibold text-slate-400 tabular-nums">{hint}</span>}
      </div>
      <div className={FIELD_BOX}>
        <StepButton
          label="Diminuir"
          onClick={() => onChange(clamp(currentValue - step))}
          disabled={currentValue <= min}
        >
          <Minus className="w-3.5 h-3.5" />
        </StepButton>
        <input
          type={isCurrency ? 'text' : 'number'}
          inputMode={isCurrency ? 'numeric' : 'decimal'}
          value={isCurrency ? formatCurrencyValue(currentValue) : currentValue}
          onChange={handleChange}
          onBlur={() => onChange(clamp(currentValue))}
          className="w-full min-w-0 bg-transparent text-sm font-bold font-mono tabular-nums text-slate-900 text-center outline-none border-0 p-0 focus:ring-0"
        />
        <StepButton
          label="Aumentar"
          onClick={() => onChange(clamp(currentValue + step))}
          disabled={currentValue >= max}
        >
          <Plus className="w-3.5 h-3.5" />
        </StepButton>
      </div>
      {showSlider && (
        <input
          type="range"
          min={min}
          max={rangeMax}
          step={step}
          value={currentValue}
          onChange={e => onChange(Number(e.target.value))}
          className="w-full h-1.5 mt-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
          aria-label={label}
        />
      )}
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
  const pct = ((value - min) / Math.max(1, max - min)) * 100;
  return (
    <div className="flex flex-col gap-2.5 group">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{label}</label>
        <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-extrabold rounded-lg font-mono tabular-nums">
          {value}
          {suffix}
        </span>
      </div>

      {/* Barra visual Dev x Parceiro */}
      <div className="flex h-7 rounded-lg overflow-hidden border border-slate-200 text-[10px] font-bold tabular-nums">
        <div
          className="bg-blue-600 text-white flex items-center justify-start px-2 transition-all duration-200 whitespace-nowrap"
          style={{ width: `${pct}%` }}
        >
          {pct >= 18 && `Dev ${value}%`}
        </div>
        <div className="bg-slate-500 text-white flex items-center justify-end px-2 flex-1 transition-all duration-200 whitespace-nowrap">
          {pct <= 82 && `Parceiro ${100 - value}%`}
        </div>
      </div>

      {subtitle && <span className="text-xs text-slate-600 font-semibold tabular-nums">{subtitle}</span>}

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
        aria-label={label}
      />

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
  disabled?: boolean;
  hint?: React.ReactNode;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 0.01,
  suffix,
  disabled,
  hint,
}: NumberInputProps) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className={`flex flex-col gap-1.5 group ${disabled ? 'opacity-55' : ''}`}>
      <label className={LABEL}>{label}</label>
      <div className={`${FIELD_BOX} ${disabled ? 'pointer-events-none' : ''}`}>
        <input
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={e => onChange(Number(e.target.value))}
          onBlur={() => onChange(Number(clamp(value).toFixed(2)))}
          className="w-full bg-transparent text-sm font-bold font-mono tabular-nums text-slate-900 outline-none border-0 p-0 focus:ring-0"
        />
        {suffix && (
          <span className="text-xs font-bold text-slate-500 uppercase select-none">{suffix}</span>
        )}
      </div>
      {hint && <span className="text-[10px] font-medium text-slate-500 leading-snug">{hint}</span>}
    </div>
  );
}
