import { describe, it, expect } from 'vitest';
import {
  DEFAULT_SIMULATION_PARAMS,
  SCENARIO_PRESETS,
  simulateClinic,
  checkRoomGeometryIntegrity,
} from '@/engines/simulationEngine';
import { computeIndoorPm25AtHour, simulateAirQuality } from '@/engines/airQualityEngine';
import { calculateFinance, evaluateFeasibility } from '@/engines/financeEngine';
import { UI_TEXT, OFFICIAL_PROJECT_TITLE, AUTHOR_CREDIT, PORTFOLIO_DISPLAY } from '@/data/translations';
import { CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { GEO_STOPS, HEALTHCARE_FACILITIES, GEO_LAYERS } from '@/data/geoDatabase';
import { TOUR_CHAPTERS } from '@/data/tourChapters';

const PROHIBITED_CHARS = [';', '|', '/', '→', '—'];

function collectVisibleStrings(obj: unknown, path = ''): Array<{ path: string; value: string }> {
  const results: Array<{ path: string; value: string }> = [];
  if (typeof obj === 'string') {
    results.push({ path, value: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      results.push(...collectVisibleStrings(item, `${path}[${idx}]`));
    });
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'source' || k === 'url' || k === 'id' || k === 'floorColor' || k === 'accentColor') {
        continue;
      }
      results.push(...collectVisibleStrings(v, path ? `${path}.${k}` : k));
    }
  }
  return results;
}

describe('Deterministic Clinical Engineering Simulation Engine', () => {
  it('computes normal scenario with full patient accounting and 38.4 theoretical capacity', () => {
    const res = simulateClinic(DEFAULT_SIMULATION_PARAMS);
    expect(res.completed + res.referrals + res.remaining).toBe(DEFAULT_SIMULATION_PARAMS.arrivals);
    expect(res.theoreticalCapacity).toBeCloseTo(38.4, 1);
    expect(res.completed).toBeGreaterThan(15);
    expect(res.bottlenecks.roomConstrained).toBe(false);
  });

  it('shows increased queues and remaining unserved patients under Karhutla stress scenario', () => {
    const stressParams = { ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.karhutla };
    const res = simulateClinic(stressParams);
    expect(res.completed + res.referrals + res.remaining).toBe(45);
    expect(res.remaining).toBeGreaterThan(0);
    expect(res.meanWaitMin).toBeGreaterThan(5);
    expect(res.bottlenecks.demandExceedsCapacity).toBe(true);
  });

  it('handles zero doctors without dropping patients', () => {
    const res = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, doctors: 0 });
    expect(res.completed).toBe(0);
    expect(res.remaining).toBe(DEFAULT_SIMULATION_PARAMS.arrivals);
    expect(res.bottlenecks.doctorConstrained).toBe(true);
  });

  it('handles zero nurses without dropping patients', () => {
    const res = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, nurses: 0 });
    expect(res.completed).toBe(0);
    expect(res.remaining).toBe(DEFAULT_SIMULATION_PARAMS.arrivals);
    expect(res.bottlenecks.nurseConstrained).toBe(true);
  });

  it('flags room constraint when doctors exceed available consultation rooms', () => {
    const res = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, doctors: 3, rooms: 1 });
    expect(res.activeConsultRooms).toBe(1);
    expect(res.bottlenecks.roomConstrained).toBe(true);
    expect(res.completed + res.referrals + res.remaining).toBe(DEFAULT_SIMULATION_PARAMS.arrivals);
  });

  it('handles unavailable treatment equipment explicitly', () => {
    const res = simulateClinic({
      ...DEFAULT_SIMULATION_PARAMS,
      ...SCENARIO_PRESETS.karhutla,
      equipmentAvailable: false,
    });
    expect(res.bottlenecks.equipmentConstrained).toBe(true);
    const blockedForEquip = res.patients.filter((p) => p.unservedReason === 'no_equipment');
    expect(blockedForEquip.length).toBeGreaterThan(0);
    expect(res.completed + res.referrals + res.remaining).toBe(45);
  });
});

describe('Particulate Mass Balance Air Quality Model', () => {
  it('reduces indoor PM2.5 significantly when powered filtration is active', () => {
    const karhutla = { ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.karhutla };
    const filterLoss = { ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.filter_loss };
    const powerOut = { ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.power_outage };

    const cKarhutla = computeIndoorPm25AtHour(karhutla, 6);
    const cFilterLoss = computeIndoorPm25AtHour(filterLoss, 6);
    const cPowerOut = computeIndoorPm25AtHour(powerOut, 6);

    expect(cKarhutla).toBeCloseTo(31.03, 1);
    expect(cFilterLoss).toBeGreaterThan(cKarhutla);
    expect(cPowerOut).toBeGreaterThan(cFilterLoss);
    expect(cPowerOut).toBeCloseTo(172.03, 1);
  });
});

describe('Economic and Academic Feasibility Engine', () => {
  it('computes operating break-even point of 341 completed visits per month and small operating surplus under defaults', () => {
    const sim = simulateClinic(DEFAULT_SIMULATION_PARAMS);
    const fin = calculateFinance(DEFAULT_SIMULATION_PARAMS, sim);
    expect(fin.breakEvenVisitsPerMonth).toBe(341);
    expect(fin.monthlyOperatingBalanceIdr).toBe(11_900_000);
    expect(fin.monthlyFixedCostIdr).toBe(68_100_000);
    expect(fin.projections).toHaveLength(5);

    const air = simulateAirQuality(DEFAULT_SIMULATION_PARAMS);
    const categories = evaluateFeasibility(DEFAULT_SIMULATION_PARAMS, sim, air, fin);
    expect(categories).toHaveLength(6);
    // Land and Regulations must never be falsely marked as fully validated without field evidence
    expect(categories.find((c) => c.id === 'land')?.status).toBe('requires_validation');
    expect(categories.find((c) => c.id === 'regulations')?.status).toBe('requires_validation');
  });
});

describe('Shared Spatial Geometry Integrity', () => {
  it('has zero overlapping rooms and exact 160 m2 gross envelope area', () => {
    const integrity = checkRoomGeometryIntegrity();
    expect(integrity.overlaps).toHaveLength(0);
    expect(integrity.grossArea).toBe(160);
  });
});

describe('Strict Writing Requirements (Section 21 Prohibited Punctuation)', () => {
  it('contains zero prohibited punctuation characters across all visible interface resources', () => {
    const allStrings = [
      ...collectVisibleStrings(UI_TEXT, 'UI_TEXT'),
      ...collectVisibleStrings(CLINIC_ROOMS, 'CLINIC_ROOMS'),
      ...collectVisibleStrings(CLINIC_EQUIPMENT, 'CLINIC_EQUIPMENT'),
      ...collectVisibleStrings(GEO_STOPS, 'GEO_STOPS'),
      ...collectVisibleStrings(HEALTHCARE_FACILITIES, 'HEALTHCARE_FACILITIES'),
      ...collectVisibleStrings(GEO_LAYERS, 'GEO_LAYERS'),
      ...collectVisibleStrings(TOUR_CHAPTERS, 'TOUR_CHAPTERS'),
      { path: 'OFFICIAL_PROJECT_TITLE', value: OFFICIAL_PROJECT_TITLE },
      { path: 'AUTHOR_CREDIT', value: AUTHOR_CREDIT },
      { path: 'PORTFOLIO_DISPLAY', value: PORTFOLIO_DISPLAY },
    ];

    const violations: string[] = [];
    for (const item of allStrings) {
      for (const ch of PROHIBITED_CHARS) {
        if (item.value.includes(ch)) {
          violations.push(`${item.path} contains "${ch}": ${item.value}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
