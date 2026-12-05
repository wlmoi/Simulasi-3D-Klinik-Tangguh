import { expect,it } from 'vitest';
import { compareIndependentClinic,INDEPENDENT_CASE } from '@/engines/independentClinicCase';
import { DEFAULT_SIMULATION_PARAMS,simulateClinic } from '@/engines/simulationEngine';
import { calculateFinance } from '@/engines/financeEngine';

it('keeps baseline unchanged and prices the no-sponsor comparison with the existing payroll', () => {
  const baseline = calculateFinance(DEFAULT_SIMULATION_PARAMS,simulateClinic(DEFAULT_SIMULATION_PARAMS));
  const comparison = compareIndependentClinic();
  expect(baseline.monthlyVisits).toBe(400);
  expect(baseline.monthlyOperatingBalanceIdr).toBe(1_900_000);
  expect(INDEPENDENT_CASE.doctors).toBe(DEFAULT_SIMULATION_PARAMS.doctors);
  expect(INDEPENDENT_CASE.nurses).toBe(DEFAULT_SIMULATION_PARAMS.nurses);
  expect(comparison.steady.monthlyFixedCostIdr).toBe(64_100_000);
  expect(comparison.steady.monthlyVisits).toBe(616);
  expect(comparison.steady.monthlyOperatingBalanceIdr).toBe(34_460_000);
  expect(comparison.steadyPayback).toBeCloseTo(19.73,2);
});
it('weights three severe haze months instead of claiming the normal payback year-round', () => {
  const comparison = compareIndependentClinic();
  expect(comparison.haze.monthlyVisits).toBe(550);
  expect(comparison.haze.simulation.remaining).toBe(17);
  expect(comparison.averageMonthlyCash).toBe(31_820_000);
  expect(comparison.seasonalPayback).toBeCloseTo(21.37,2);
});
