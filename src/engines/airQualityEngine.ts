import type { SimulationParams, AirQualityResult, AirQualityPoint } from '@/types/clinic';

/**
 * Documented simplified well-mixed single-zone particulate mass balance model:
 *   dC/dt = a * (Cout - C) - k * C
 * where:
 *   a = infiltration air exchange rate (ACH, h^-1)
 *   k = effective filtration removal rate = power ? nominalCadrAch * (48 / V) * (filterPerf / 100) : 0
 *   Ceq = a * Cout / (a + k)
 *   C(t) = Ceq + (C0 - Ceq) * exp(-(a + k) * t)
 *   C0 = min(20, Cout)
 *
 * Conceptual engineering model for educational planning only.
 * Not a computational fluid dynamics study or regulatory ventilation certification.
 */
export function computeIndoorPm25AtHour(params: SimulationParams, hour: number): number {
  const a = Math.max(0.05, params.airExchangeAch);
  const volume = Math.max(10, params.roomVolumeM3);
  const k = params.powerAvailable
    ? params.nominalCadrAch * (48 / volume) * (Math.max(0, Math.min(100, params.filtrationPerformance)) / 100)
    : 0;
  const totalRate = a + k;
  const cEq = totalRate > 0 ? (params.outdoorPm25 * a) / totalRate : params.outdoorPm25;
  const c0 = Math.min(20, params.outdoorPm25);
  return cEq + (c0 - cEq) * Math.exp(-totalRate * Math.max(0, hour));
}

export function simulateAirQuality(params: SimulationParams): AirQualityResult {
  const hours = Math.max(6, Math.ceil(params.operatingHours));
  const series: AirQualityPoint[] = [];

  for (let h = 0; h <= hours; h += 0.5) {
    series.push({
      hour: h,
      outdoorPm25: Number(params.outdoorPm25.toFixed(1)),
      indoorPm25: Number(computeIndoorPm25AtHour(params, h).toFixed(2)),
    });
  }

  const a = Math.max(0.05, params.airExchangeAch);
  const volume = Math.max(10, params.roomVolumeM3);
  const k = params.powerAvailable
    ? params.nominalCadrAch * (48 / volume) * (Math.max(0, Math.min(100, params.filtrationPerformance)) / 100)
    : 0;
  const equilibriumPm25 = a + k > 0 ? (params.outdoorPm25 * a) / (a + k) : params.outdoorPm25;
  const sixHourIndoorPm25 = computeIndoorPm25AtHour(params, 6);
  const reductionPercent =
    params.outdoorPm25 > 0
      ? Math.max(0, ((params.outdoorPm25 - sixHourIndoorPm25) / params.outdoorPm25) * 100)
      : 0;

  return {
    series,
    sixHourIndoorPm25: Number(sixHourIndoorPm25.toFixed(2)),
    equilibriumPm25: Number(equilibriumPm25.toFixed(2)),
    effectiveRemovalAch: Number(k.toFixed(2)),
    reductionPercent: Number(reductionPercent.toFixed(1)),
  };
}
