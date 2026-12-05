import { expect,it } from 'vitest';
import { compareIndependentClinic,INDEPENDENT_CASE } from '@/engines/independentClinicCase';
import { DEFAULT_SIMULATION_PARAMS,simulateClinic } from '@/engines/simulationEngine';
import { calculateFinance } from '@/engines/financeEngine';

it('keeps baseline unchanged and prices the no-sponsor comparison with the existing payroll', () => {
  const baseline = calculateFinance(DEFAULT_SIMULATION_PARAMS,simulateClinic(DEFAULT_SIMULATION_PARAMS));
  const comparison = compareIndependentClinic();
  expect(baseline.monthlyVisits).toBe(400);
  expect(baseline.monthlyOperatingBalanceIdr).toBe(-13_000_000);
  expect(INDEPENDENT_CASE.doctors).toBe(DEFAULT_SIMULATION_PARAMS.doctors);
  expect(INDEPENDENT_CASE.nurses).toBe(DEFAULT_SIMULATION_PARAMS.nurses);
  expect(comparison.steady.monthlyFixedCostIdr).toBe(65_000_000);
  expect(comparison.steady.monthlyVisits).toBe(616);
  expect(comparison.steady.monthlyOperatingBalanceIdr).toBe(12_000_000);
  expect(comparison.steadyPayback).toBeCloseTo(56.7,1);
});
it('weights three severe haze months instead of claiming the normal payback year-round', () => {
  const comparison = compareIndependentClinic();
  expect(comparison.haze.monthlyVisits).toBe(550);
  expect(comparison.haze.simulation.remaining).toBe(17);
  expect(comparison.averageMonthlyCash).toBe(9_937_500);
  expect(comparison.seasonalPayback).toBeCloseTo(68.43,2);
});
