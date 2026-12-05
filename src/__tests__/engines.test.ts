import { describe, it, expect } from 'vitest';
import {
  DEFAULT_SIMULATION_PARAMS,
  SCENARIO_PRESETS,
  simulateClinic,
  checkRoomGeometryIntegrity,
} from '@/engines/simulationEngine';
import { computeIndoorPm25AtHour, simulateAirQuality } from '@/engines/airQualityEngine';
import { calculateFinance, evaluateFeasibility } from '@/engines/financeEngine';
import { UI_TEXT, OFFICIAL_PROJECT_TITLE } from '@/data/translations';
import { CLINIC_ROOMS, CLINIC_EQUIPMENT, CLINIC_EQUIPMENT_INVENTORY } from '@/data/clinicLayout';
import { GEO_STOPS, HEALTHCARE_FACILITIES, GEO_LAYERS } from '@/data/geoDatabase';
import { TOUR_CHAPTERS, TOTAL_TOUR_DURATION_SEC, getChapterAtTime } from '@/data/tourChapters';

const PROHIBITED_PUNCTUATION = /[;|/→—]/;

function collectVisibleStrings(obj: unknown, path = '', results: Array<{ path: string; val: string }> = []) {
  if (typeof obj === 'string') {
    // Skip URLs or internal ids
    if (!obj.startsWith('http') && !path.endsWith('.id') && !path.endsWith('.color') && !path.endsWith('.floorColor') && !path.endsWith('.accentColor') && !path.endsWith('.source')) {
      results.push({ path, val: obj });
    }
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => collectVisibleStrings(item, `${path}[${idx}]`, results));
  } else if (obj && typeof obj === 'object') {
    Object.entries(obj).forEach(([k, v]) => collectVisibleStrings(v, path ? `${path}.${k}` : k, results));
  }
  return results;
}

describe('Deterministic Discrete-Event Simulation Engine', () => {
  it('computes default normal scenario with exact patient accounting and theoretical capacity 38.4', () => {
    const res = simulateClinic(DEFAULT_SIMULATION_PARAMS);
    expect(res.completed + res.referrals + res.remaining).toBe(DEFAULT_SIMULATION_PARAMS.arrivals);
    expect(res.theoreticalCapacity).toBeCloseTo(38.4, 2);
    expect(res.completed).toBeGreaterThanOrEqual(20);
  });

  it('demonstrates queue growth and unserved patients under Karhutla stress demand (45 arrivals)', () => {
    const stressParams = { ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.karhutla };
    const res = simulateClinic(stressParams);
    expect(res.completed + res.referrals + res.remaining).toBe(45);
    expect(res.remaining).toBeGreaterThan(0);
    expect(res.meanWaitMin).toBeGreaterThan(0);
    expect(res.bottlenecks.demandExceedsCapacity).toBe(true);
  });

  it('accounts for all patients when 0 doctors are available', () => {
    const res = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, doctors: 0 });
    expect(res.completed).toBe(0);
    expect(res.remaining).toBe(DEFAULT_SIMULATION_PARAMS.arrivals);
    expect(res.bottlenecks.doctorConstrained).toBe(true);
  });

  it('accounts for all patients when 0 nurses are available', () => {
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

  it('flags equipment constraint and holds treatment patients when equipment is unavailable', () => {
    const res = simulateClinic({
      ...DEFAULT_SIMULATION_PARAMS,
      ...SCENARIO_PRESETS.karhutla,
      equipmentAvailable: false,
    });
    expect(res.bottlenecks.equipmentConstrained).toBe(true);
    expect(res.referrals).toBe(0);
    expect(res.completed + res.referrals + res.remaining).toBe(45);
  });
});

describe('Particulate Mass Balance Air Quality Engine', () => {
  it('computes lower indoor PM2.5 with active filtration and degrades under filter loss and power outage', () => {
    const normal = simulateAirQuality(DEFAULT_SIMULATION_PARAMS);
    const karhutla = simulateAirQuality({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.karhutla });
    const filterLoss = simulateAirQuality({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.filter_loss });
    const outage = simulateAirQuality({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.power_outage });

    expect(normal.sixHourIndoorPm25).toBeLessThan(5);
    expect(karhutla.sixHourIndoorPm25).toBeCloseTo(31.03, 1);
    expect(filterLoss.sixHourIndoorPm25).toBeGreaterThan(karhutla.sixHourIndoorPm25);
    expect(outage.sixHourIndoorPm25).toBeGreaterThan(filterLoss.sixHourIndoorPm25);
    expect(outage.effectiveRemovalAch).toBe(0);
    expect(computeIndoorPm25AtHour(DEFAULT_SIMULATION_PARAMS, 0)).toBe(20);
  });
});

describe('Financial & Six-Category Academic Feasibility Engine', () => {
  it('computes exact operating break-even of 341 completed visits per month and small operating surplus at realistic defaults', () => {
    const sim = simulateClinic(DEFAULT_SIMULATION_PARAMS);
    const fin = calculateFinance(DEFAULT_SIMULATION_PARAMS, sim);
    expect(fin.breakEvenVisitsPerMonth).toBe(341);
    expect(fin.monthlyOperatingBalanceIdr).toBe(11_900_000);
    expect(fin.monthlyFixedCostIdr).toBe(68_100_000);
    expect(fin.projections).toHaveLength(5);
  });

  it('evaluates all 6 required feasibility categories without forcing favorable status', () => {
    const sim = simulateClinic(DEFAULT_SIMULATION_PARAMS);
    const air = simulateAirQuality(DEFAULT_SIMULATION_PARAMS);
    const fin = calculateFinance(DEFAULT_SIMULATION_PARAMS, sim);
    const cats = evaluateFeasibility(DEFAULT_SIMULATION_PARAMS, sim, air, fin);

    expect(cats).toHaveLength(6);
    expect(cats.find((c) => c.id === 'land')?.status).toBe('requires_validation');
    expect(cats.find((c) => c.id === 'regulations')?.status).toBe('requires_validation');
  });
});

describe('Spatial Model Geometry, Guided Tour & Strict Punctuation Compliance', () => {
  it('has zero overlapping rooms and exact 160 m2 gross conceptual area', () => {
    const integrity = checkRoomGeometryIntegrity();
    expect(integrity.overlaps).toHaveLength(0);
    expect(integrity.grossArea).toBe(160);
  });

  it('maps guided tour timeline deterministically across all 9 chapters', () => {
    expect(TOUR_CHAPTERS).toHaveLength(9);
    expect(getChapterAtTime(0).index).toBe(0);
    expect(getChapterAtTime(TOTAL_TOUR_DURATION_SEC - 1).index).toBe(8);
  });

  it('contains zero prohibited punctuation characters in visible interface strings', () => {
    const targets = [
      { name: 'OFFICIAL_PROJECT_TITLE', data: OFFICIAL_PROJECT_TITLE },
      { name: 'UI_TEXT', data: UI_TEXT },
      { name: 'CLINIC_ROOMS', data: CLINIC_ROOMS },
      { name: 'CLINIC_EQUIPMENT', data: CLINIC_EQUIPMENT },
      { name: 'CLINIC_EQUIPMENT_INVENTORY', data: CLINIC_EQUIPMENT_INVENTORY },
      { name: 'GEO_STOPS', data: GEO_STOPS },
      { name: 'HEALTHCARE_FACILITIES', data: HEALTHCARE_FACILITIES },
      { name: 'GEO_LAYERS', data: GEO_LAYERS },
      { name: 'TOUR_CHAPTERS', data: TOUR_CHAPTERS },
    ];

    const violations: string[] = [];
    for (const target of targets) {
      const strings = collectVisibleStrings(target.data, target.name);
      for (const s of strings) {
        if (PROHIBITED_PUNCTUATION.test(s.val)) {
          violations.push(`${s.path}: "${s.val}"`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
