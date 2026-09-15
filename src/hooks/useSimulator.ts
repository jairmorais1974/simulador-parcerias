import { useState, useMemo } from 'react';
import { SimInputs, calcScenario, ScenarioResult } from '../lib/calc';

const DEFAULT_INPUTS: SimInputs = {
  licencas: 20,
  preco: 7200,
  taxPJ: 6,
  taxDev: 6,
  custoP: 0,
  custoD: 0,
  regimeDev: 'simples',
  pctDevCenario1: 50,
};

export function useSimulator() {
  const [inputs, setInputs] = useState<SimInputs>(DEFAULT_INPUTS);
  const [periodo, setPeriodo] = useState<'mensal' | 'anual'>('anual');

  const set = <K extends keyof SimInputs>(key: K, value: SimInputs[K]) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const results: ScenarioResult[] = useMemo(() => calcScenario(inputs), [inputs]);
  const brutoTotal = inputs.licencas * inputs.preco;

  return { inputs, set, results, brutoTotal, periodo, setPeriodo };
}
