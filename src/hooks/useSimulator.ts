import { useState, useMemo, useEffect, useCallback } from 'react';
import { SimInputs, calcScenario, ScenarioResult, RegimeDev } from '../lib/calc';

export type Periodo = 'mensal' | 'anual';

export const DEFAULT_INPUTS: SimInputs = {
  licencas: 20,
  preco: 7200,
  taxPJ: 6,
  taxDev: 6,
  custoP: 0,
  custoD: 0,
  regimeDev: 'simples',
  pctDevCenario1: 50,
};

export interface SavedScenario {
  id: string;
  name: string;
  createdAt: number;
  inputs: SimInputs;
}

const STORAGE_KEY = 'simulador-parcerias:v1';
const SAVED_KEY = 'simulador-parcerias:cenarios:v1';
const REGIMES: RegimeDev[] = ['simples', 'lucro_presumido', 'pf'];

// Chaves curtas para o link compartilhável
const URL_KEYS: Record<keyof SimInputs, string> = {
  licencas: 'l',
  preco: 'p',
  taxPJ: 'aa',
  taxDev: 'ab',
  custoP: 'cp',
  custoD: 'cd',
  regimeDev: 'r',
  pctDevCenario1: 'k',
};

function sanitize(raw: Partial<Record<keyof SimInputs, unknown>>): SimInputs {
  const num = (v: unknown, def: number, min: number, max: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  };
  const regime = REGIMES.includes(raw.regimeDev as RegimeDev)
    ? (raw.regimeDev as RegimeDev)
    : DEFAULT_INPUTS.regimeDev;
  return {
    licencas: Math.round(num(raw.licencas, DEFAULT_INPUTS.licencas, 0, 1_000_000)),
    preco: num(raw.preco, DEFAULT_INPUTS.preco, 0, 100_000_000),
    taxPJ: num(raw.taxPJ, DEFAULT_INPUTS.taxPJ, 0, 100),
    taxDev: num(raw.taxDev, DEFAULT_INPUTS.taxDev, 0, 100),
    custoP: num(raw.custoP, DEFAULT_INPUTS.custoP, 0, 100_000_000),
    custoD: num(raw.custoD, DEFAULT_INPUTS.custoD, 0, 100_000_000),
    regimeDev: regime,
    pctDevCenario1: Math.round(num(raw.pctDevCenario1, DEFAULT_INPUTS.pctDevCenario1, 0, 100)),
  };
}

function readFromUrl(): { inputs: SimInputs; periodo?: Periodo } | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  if (![...Object.values(URL_KEYS), 'per'].some(k => params.has(k))) return null;
  const raw: Partial<Record<keyof SimInputs, unknown>> = {};
  (Object.keys(URL_KEYS) as (keyof SimInputs)[]).forEach(key => {
    const v = params.get(URL_KEYS[key]);
    if (v !== null) raw[key] = v;
  });
  const per = params.get('per');
  return {
    inputs: sanitize({ ...DEFAULT_INPUTS, ...raw }),
    periodo: per === 'mensal' || per === 'anual' ? per : undefined,
  };
}

function readFromStorage(): { inputs: SimInputs; periodo: Periodo } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      inputs: sanitize({ ...DEFAULT_INPUTS, ...parsed.inputs }),
      periodo: parsed.periodo === 'mensal' ? 'mensal' : 'anual',
    };
  } catch {
    return null;
  }
}

function readSaved(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list)
      ? list.map((s: SavedScenario) => ({ ...s, inputs: sanitize(s.inputs) }))
      : [];
  } catch {
    return [];
  }
}

export function buildShareUrl(inputs: SimInputs, periodo: Periodo): string {
  const params = new URLSearchParams();
  (Object.keys(URL_KEYS) as (keyof SimInputs)[]).forEach(key => {
    params.set(URL_KEYS[key], String(inputs[key]));
  });
  params.set('per', periodo);
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

export function useSimulator() {
  const [initial] = useState(() => {
    const fromUrl = readFromUrl();
    const fromStorage = readFromStorage();
    return {
      inputs: fromUrl?.inputs ?? fromStorage?.inputs ?? DEFAULT_INPUTS,
      periodo: fromUrl?.periodo ?? fromStorage?.periodo ?? ('anual' as Periodo),
    };
  });

  const [inputs, setInputs] = useState<SimInputs>(initial.inputs);
  const [periodo, setPeriodo] = useState<Periodo>(initial.periodo);
  const [saved, setSaved] = useState<SavedScenario[]>(readSaved);

  // Persistência local (sem banco de dados)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ inputs, periodo }));
    } catch {
      /* armazenamento indisponível: segue apenas em memória */
    }
  }, [inputs, periodo]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {
      /* ignore */
    }
  }, [saved]);

  // Limpa os parâmetros da URL após carregá-los, para não "prender" a simulação
  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  }, []);

  const set = useCallback(<K extends keyof SimInputs>(key: K, value: SimInputs[K]) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => setInputs(DEFAULT_INPUTS), []);

  const saveScenario = useCallback(
    (name: string) => {
      const scenario: SavedScenario = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim() || `Cenário ${saved.length + 1}`,
        createdAt: Date.now(),
        inputs: { ...inputs },
      };
      setSaved(prev => [scenario, ...prev].slice(0, 12));
    },
    [inputs, saved.length],
  );

  const loadScenario = useCallback(
    (id: string) => {
      const found = saved.find(s => s.id === id);
      if (found) setInputs({ ...found.inputs });
    },
    [saved],
  );

  const deleteScenario = useCallback((id: string) => {
    setSaved(prev => prev.filter(s => s.id !== id));
  }, []);

  const results: ScenarioResult[] = useMemo(() => calcScenario(inputs), [inputs]);
  const brutoTotal = inputs.licencas * inputs.preco;

  return {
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
  };
}
