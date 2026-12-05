import { calculateFinance } from './financeEngine';
import { DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS, simulateClinic } from './simulationEngine';

export const INDEPENDENT_CASE = {
  ...DEFAULT_SIMULATION_PARAMS,
  arrivals: 32,
  operatingHours: 8,
  operatingDaysPerMonth: 22,
  fixedNonPayrollCostIdr: 12_000_000,
};
export const HAZE_MONTHS = 3;

export function compareIndependentClinic() {
  const run = (params: typeof INDEPENDENT_CASE) => {
    const simulation = simulateClinic(params);
    return { simulation, ...calculateFinance(params, simulation) };
  };
  const steady = run(INDEPENDENT_CASE);
  const haze = run({ ...INDEPENDENT_CASE, ...SCENARIO_PRESETS.karhutla });
  const averageMonthlyCash = (
    steady.monthlyOperatingBalanceIdr * (12 - HAZE_MONTHS) +
    haze.monthlyOperatingBalanceIdr * HAZE_MONTHS
  ) / 12;
  const paybackAt = (cash: number) => cash > 0 ? INDEPENDENT_CASE.initialCapexIdr / cash : null;
  return {
    steady, haze, averageMonthlyCash,
    steadyPayback: paybackAt(steady.monthlyOperatingBalanceIdr),
    seasonalPayback: paybackAt(averageMonthlyCash),
  };
}
