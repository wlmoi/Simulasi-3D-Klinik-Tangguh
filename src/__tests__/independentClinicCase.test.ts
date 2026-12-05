import { expect,it } from 'vitest';
import { compareIndependentClinic,INDEPENDENT_CASE } from '@/engines/independentClinicCase';
import { DEFAULT_SIMULATION_PARAMS,SCENARIO_PRESETS,simulateClinic } from '@/engines/simulationEngine';
import { calculateFinance } from '@/engines/financeEngine';

it('includes pharmacist compensation in the active and no-sponsor projections', () => {
  const baseline = calculateFinance(DEFAULT_SIMULATION_PARAMS,simulateClinic(DEFAULT_SIMULATION_PARAMS));
  const comparison = compareIndependentClinic();
  expect(baseline.monthlyVisits).toBe(400);
  expect(baseline.monthlyOperatingBalanceIdr).toBe(11_900_000);
  expect(INDEPENDENT_CASE.doctors).toBe(DEFAULT_SIMULATION_PARAMS.doctors);
  expect(INDEPENDENT_CASE.nurses).toBe(DEFAULT_SIMULATION_PARAMS.nurses);
  expect(comparison.steady.monthlyFixedCostIdr).toBe(70_100_000);
  expect(comparison.steady.monthlyVisits).toBe(616);
  expect(comparison.steady.monthlyOperatingBalanceIdr).toBe(53_100_000);
  expect(comparison.steadyPayback).toBeCloseTo(12.81,2);
});
it('weights three severe haze months instead of claiming the normal payback year-round', () => {
  const comparison = compareIndependentClinic();
  expect(comparison.haze.monthlyVisits).toBe(550);
  expect(comparison.haze.simulation.remaining).toBe(17);
  expect(comparison.averageMonthlyCash).toBe(49_800_000);
  expect(comparison.seasonalPayback).toBeCloseTo(13.65,2);
});

it('reports the monthly operating balance and five-year cash for every UI preset', () => {
  for (const [scenario,preset] of Object.entries(SCENARIO_PRESETS)) {
    const params = { ...DEFAULT_SIMULATION_PARAMS, ...preset };
    const result = calculateFinance(params, simulateClinic(params));
    expect(result.monthlyOperatingBalanceIdr, scenario).toBeGreaterThan(0);
    expect(result.projections[4].cumulativeCashIdr, scenario).toBe(scenario === 'normal' ? 34_000_000 : -206_000_000);
    console.info(scenario, result.monthlyVisits, result.monthlyOperatingBalanceIdr, result.projections[4].cumulativeCashIdr);
  }
  const low = { ...DEFAULT_SIMULATION_PARAMS, revenuePerVisitIdr: 280_000 };
  expect(calculateFinance(low,simulateClinic(low)).monthlyOperatingBalanceIdr).toBe(-100_000);
  const noDemand = { ...DEFAULT_SIMULATION_PARAMS, arrivals: 0 };
  expect(calculateFinance(noDemand,simulateClinic(noDemand)).monthlyOperatingBalanceIdr).toBe(-68_100_000);
});