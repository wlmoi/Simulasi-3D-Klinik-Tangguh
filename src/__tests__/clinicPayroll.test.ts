import { describe, expect, it } from 'vitest';
import { buildClinicPayroll, PAYROLL_FLOOR_IDR } from '@/data/clinicPayroll';
import { calculateFinance } from '@/engines/financeEngine';
import { DEFAULT_SIMULATION_PARAMS, simulateClinic } from '@/engines/simulationEngine';

describe('clinic payroll and wage floor', () => {
  it('budgets cleaning and multifunction security once, with all wages at or above the planning floor', () => {
    const payroll = buildClinicPayroll(DEFAULT_SIMULATION_PARAMS);
    expect(payroll.count).toBe(9);
    expect(payroll.roles.find((r) => r.id === 'pharmacist')).toMatchObject({ count: 1, wage: 6_000_000, subtotal: 6_000_000 });
    expect(payroll.roles.find((r) => r.id === 'cleaning')?.count).toBe(1);
    expect(payroll.roles.find((r) => r.id === 'security')?.count).toBe(1);
    expect(payroll.roles.every((r) => r.wage >= PAYROLL_FLOOR_IDR && r.wage % 100_000 === 0)).toBe(true);
    expect(payroll.payrollIdr).toBe(58_100_000);
  });

  it('raises fixed cost and break-even when alert staffing adds one doctor and two nurses', () => {
    const params = { ...DEFAULT_SIMULATION_PARAMS, doctors: 3, nurses: 4 };
    const result = calculateFinance(params, simulateClinic(params));
    expect(result.monthlyFixedCostIdr).toBe(90_100_000);
    expect(result.breakEvenVisitsPerMonth).toBe(430);
  });
});