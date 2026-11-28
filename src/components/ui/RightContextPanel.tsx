'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic } from '@/engines/simulationEngine';
import { simulateAirQuality } from '@/engines/airQualityEngine';
import { calculateFinance, evaluateFeasibility } from '@/engines/financeEngine';
import { CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { UI_TEXT } from '@/data/translations';
import type { EngineeringLayer, FeasibilityStatus } from '@/types/clinic';
import {
  AlertTriangle,
  RotateCcw,
  Play,
  Pause,
  Wrench,
  Activity,
  ShieldCheck,
} from 'lucide-react';

function formatIdr(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000).toFixed(2)} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(1)} jt`;
  }
  return `${sign}Rp${abs.toLocaleString('id-ID')}`;
}

export function RightContextPanel() {
  const language = useSimulatorStore((s) => s.language);
  const activeModule = useSimulatorStore((s) => s.activeModule);
  const panelOpen = useSimulatorStore((s) => s.panelOpen);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const simParams = useSimulatorStore((s) => s.simParams);
  const activePreset = useSimulatorStore((s) => s.activePreset);
  const simTimeMin = useSimulatorStore((s) => s.simTimeMin);
  const simPlaying = useSimulatorStore((s) => s.simPlaying);
  const activeEngineeringLayer = useSimulatorStore((s) => s.activeEngineeringLayer);

  const updateSimParam = useSimulatorStore((s) => s.updateSimParam);
  const applyScenarioPreset = useSimulatorStore((s) => s.applyScenarioPreset);
  const resetSimDefaults = useSimulatorStore((s) => s.resetSimDefaults);
  const setSimTimeMin = useSimulatorStore((s) => s.setSimTimeMin);
  const setSimPlaying = useSimulatorStore((s) => s.setSimPlaying);
  const setActiveEngineeringLayer = useSimulatorStore((s) => s.setActiveEngineeringLayer);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const simResult = useMemo(() => simulateClinic(simParams), [simParams]);
  const airResult = useMemo(() => simulateAirQuality(simParams), [simParams]);
  const financeResult = useMemo(
    () => calculateFinance(simParams, simResult),
    [simParams, simResult]
  );
  const feasibility = useMemo(
    () => evaluateFeasibility(simParams, simResult, airResult, financeResult),
    [simParams, simResult, airResult, financeResult]
  );

  if (!panelOpen || tourActive || activeModule === 'lokasi') return null;

  const t = UI_TEXT[language];

  const statusColor: Record<FeasibilityStatus, string> = {
    meets_simulation: 'bg-emerald-900/60 text-emerald-300 border-emerald-500/50',
    requires_validation: 'bg-amber-900/50 text-amber-300 border-amber-500/50',
    requires_revision: 'bg-orange-900/50 text-orange-300 border-orange-500/50',
    not_met: 'bg-red-900/60 text-red-300 border-red-500/60',
  };

  const engLayers: EngineeringLayer[] = [
    'equipment',
    'filtration',
    'electrical',
    'backup',
    'water',
    'sanitation',
    'waste',
    'zoning',
  ];

  const simHours = Math.floor(simTimeMin / 60) + 8;
  const simMins = Math.floor(simTimeMin % 60);
  const clockDisplay = `${simHours.toString().padStart(2, '0')}:${simMins
    .toString()
    .padStart(2, '0')}`;

  return (
    <aside className="fixed top-16 right-4 z-20 w-80 sm:w-96 max-h-[calc(100vh-145px)] overflow-y-auto rounded-lg bg-[#0B1724]/94 border border-slate-700/80 p-4 text-slate-100 shadow-2xl space-y-4">
      {/* MODEL 3D MODULE: Room Selector */}
      {activeModule === 'model3d' && (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-teal-400 font-semibold">
              160 m² · {language === 'id' ? 'Asumsi Perencanaan Awal' : 'Initial Planning Assumption'}
            </p>
            <h3 className="text-base font-bold text-white">
              {language === 'id' ? 'Daftar Ruang Klinis' : 'Clinical Room Directory'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{t.inspect.clickHint}</p>
          </div>
          <div className="space-y-1.5">
            {CLINIC_ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() =>
                  setSelectedObject({
                    kind: 'room',
                    id: room.id,
                    title: room.name,
                    metricValue: `${room.w * room.d} m²`,
                    metricLabel: {
                      id: `${room.w} m × ${room.d} m · Kapasitas ${room.patientCapacity} pasien`,
                      en: `${room.w} m × ${room.d} m · Capacity ${room.patientCapacity} patients`,
                    },
                    summary: room.functionSummary,
                    details: [room.technicalDetails, room.regulationNote],
                    evidence: 'planning_assumption',
                    focusPosition: [room.x + room.w / 2, 0.9, room.z + room.d / 2],
                  })
                }
                className="w-full flex items-center justify-between px-3 py-2 rounded bg-slate-900/70 border border-slate-800 hover:border-teal-500 text-left transition-colors"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-100">{room.name[language]}</div>
                  <div className="text-[11px] text-slate-400">
                    {room.w} m × {room.d} m
                  </div>
                </div>
                <span className="text-xs font-bold text-teal-400">{room.w * room.d} m²</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TEKNOLOGI MODULE: Engineering Layers & Equipment */}
      {activeModule === 'teknologi' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-teal-400" />
            <h3 className="text-base font-bold text-white">{t.nav.teknologi}</h3>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {engLayers.map((layer) => {
              const active = activeEngineeringLayer === layer;
              return (
                <button
                  key={layer}
                  type="button"
                  onClick={() => setActiveEngineeringLayer(active ? null : layer)}
                  className={`px-2.5 py-2 rounded text-left text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-teal-700/40 border-teal-400 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {t.engLayers[layer]}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              {language === 'id' ? 'Sistem dan Peralatan Utama' : 'Key Systems and Equipment'}
            </p>
            {CLINIC_EQUIPMENT.map((eq) => (
              <button
                key={eq.id}
                type="button"
                onClick={() =>
                  setSelectedObject({
                    kind: 'equipment',
                    id: eq.id,
                    title: eq.name,
                    metricValue: formatIdr(eq.estimatedCostIdr),
                    metricLabel: {
                      id: `Umur pakai ${eq.replacementYears} tahun`,
                      en: `${eq.replacementYears} year replacement cycle`,
                    },
                    summary: eq.clinicalFunction,
                    details: [eq.procurementNote, eq.maintenanceNote, eq.calibrationNote],
                    evidence: eq.evidence,
                    focusPosition: eq.position,
                  })
                }
                className="w-full text-left px-2.5 py-2 rounded bg-slate-900/60 border border-slate-800 hover:border-teal-500 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100">{eq.name[language]}</span>
                  <span className="text-[11px] text-teal-400 font-mono">
                    {formatIdr(eq.estimatedCostIdr)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ALUR PASIEN & SIMULASI MODULE: Interactive Scenario Laboratory (Section 12 & 14) */}
      {(activeModule === 'alur' || activeModule === 'simulasi') && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-400" />
              <h3 className="text-base font-bold text-white">{t.sim.title}</h3>
            </div>
            <button
              type="button"
              onClick={resetSimDefaults}
              className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* 4 Scenario Presets */}
          <div className="grid grid-cols-2 gap-1.5">
            {(['normal', 'karhutla', 'filter_loss', 'power_outage'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyScenarioPreset(preset)}
                className={`px-2 py-1.5 rounded text-xs font-semibold border transition-colors ${
                  activePreset === preset
                    ? preset === 'normal'
                      ? 'bg-teal-700 border-teal-400 text-white'
                      : 'bg-amber-700/80 border-amber-400 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {t.sim.presets[preset]}
              </button>
            ))}
          </div>

          {/* Live Patient Accounting & KPIs */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded bg-slate-900/80 border border-slate-800 p-2 text-center">
              <div className="text-xl font-bold text-teal-400">{simResult.completed}</div>
              <div className="text-[10px] text-slate-400">{t.sim.completedLabel}</div>
            </div>
            <div className="rounded bg-slate-900/80 border border-slate-800 p-2 text-center">
              <div className="text-xl font-bold text-sky-400">{simResult.referrals}</div>
              <div className="text-[10px] text-slate-400">{t.sim.referralsLabel}</div>
            </div>
            <div className="rounded bg-slate-900/80 border border-slate-800 p-2 text-center">
              <div
                className={`text-xl font-bold ${
                  simResult.remaining > 0 ? 'text-amber-400' : 'text-slate-200'
                }`}
              >
                {simResult.remaining}
              </div>
              <div className="text-[10px] text-slate-400">{t.sim.remainingLabel}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded bg-slate-900/70 border border-slate-800 px-2.5 py-2">
              <div className="text-[10px] text-slate-400">{t.sim.theoreticalLabel}</div>
              <div className="text-base font-bold text-white">
                {simResult.theoreticalCapacity.toFixed(1)}
              </div>
            </div>
            <div className="rounded bg-slate-900/70 border border-slate-800 px-2.5 py-2">
              <div className="text-[10px] text-slate-400">{t.sim.meanWaitLabel}</div>
              <div className="text-base font-bold text-white">
                {simResult.meanWaitMin.toFixed(1)} {t.sim.minutesUnit}
              </div>
            </div>
          </div>

          {/* Visible Bottleneck Alerts */}
          {(simResult.bottlenecks.roomConstrained ||
            simResult.bottlenecks.equipmentConstrained ||
            !simParams.powerAvailable) && (
            <div className="rounded border border-amber-500/60 bg-amber-950/50 p-2.5 text-xs text-amber-200 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t.sim.bottleneckAlert}</span>
              </div>
              {simResult.bottlenecks.roomConstrained && <p>{t.sim.roomConstraintMsg}</p>}
              {simResult.bottlenecks.equipmentConstrained && <p>{t.sim.equipConstraintMsg}</p>}
              {!simParams.powerAvailable && <p>{t.sim.powerOutageMsg}</p>}
            </div>
          )}

          {/* Day Timeline Control */}
          <div className="rounded bg-slate-900/70 border border-slate-800 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">
                {t.sim.dayTimeLabel}: <strong className="font-mono text-teal-400">{clockDisplay}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSimPlaying(!simPlaying)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                {simPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={simResult.horizonMin}
              value={simTimeMin}
              onChange={(e) => setSimTimeMin(Number(e.target.value))}
              className="w-full accent-teal-400"
            />
          </div>

          {/* Interactive Parameters (All 12 from Section 12) */}
          <div className="space-y-2.5 text-xs">
            <SliderControl
              label={t.sim.arrivals}
              value={simParams.arrivals}
              min={5}
              max={80}
              onChange={(v) => updateSimParam('arrivals', v)}
            />
            <SliderControl
              label={t.sim.doctors}
              value={simParams.doctors}
              min={0}
              max={4}
              onChange={(v) => updateSimParam('doctors', v)}
            />
            <SliderControl
              label={t.sim.nurses}
              value={simParams.nurses}
              min={0}
              max={5}
              onChange={(v) => updateSimParam('nurses', v)}
            />
            <SliderControl
              label={t.sim.rooms}
              value={simParams.rooms}
              min={0}
              max={2}
              onChange={(v) => updateSimParam('rooms', v)}
            />
            <SliderControl
              label={t.sim.consultDuration}
              value={simParams.consultMinutes}
              min={8}
              max={30}
              suffix={` ${t.sim.minutesUnit}`}
              onChange={(v) => updateSimParam('consultMinutes', v)}
            />
            <SliderControl
              label={t.sim.triageDuration}
              value={simParams.triageMinutes}
              min={2}
              max={15}
              suffix={` ${t.sim.minutesUnit}`}
              onChange={(v) => updateSimParam('triageMinutes', v)}
            />
            <SliderControl
              label={t.sim.operatingHours}
              value={simParams.operatingHours}
              min={4}
              max={12}
              suffix={` ${t.sim.hoursUnit}`}
              onChange={(v) => updateSimParam('operatingHours', v)}
            />
            <SliderControl
              label={t.sim.respPercent}
              value={simParams.respiratoryPercent}
              min={5}
              max={90}
              suffix="%"
              onChange={(v) => updateSimParam('respiratoryPercent', v)}
            />
            <SliderControl
              label={t.sim.outdoorPm25}
              value={simParams.outdoorPm25}
              min={10}
              max={300}
              step={5}
              suffix=" µg"
              onChange={(v) => updateSimParam('outdoorPm25', v)}
            />
            <SliderControl
              label={t.sim.filtrationPerf}
              value={simParams.filtrationPerformance}
              min={0}
              max={99}
              suffix="%"
              onChange={(v) => updateSimParam('filtrationPerformance', v)}
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-300">{t.sim.equipmentAvailable}</span>
              <button
                type="button"
                onClick={() => updateSimParam('equipmentAvailable', !simParams.equipmentAvailable)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                  simParams.equipmentAvailable
                    ? 'bg-teal-700 text-white'
                    : 'bg-red-700 text-white'
                }`}
              >
                {simParams.equipmentAvailable ? t.sim.available : t.sim.unavailable}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-300">{t.sim.powerAvailable}</span>
              <button
                type="button"
                onClick={() => updateSimParam('powerAvailable', !simParams.powerAvailable)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                  simParams.powerAvailable
                    ? 'bg-teal-700 text-white'
                    : 'bg-red-700 text-white'
                }`}
              >
                {simParams.powerAvailable ? t.sim.online : t.sim.outage}
              </button>
            </div>
          </div>

          {/* Indoor PM2.5 Particulate Mass Balance Chart */}
          <div className="pt-2 border-t border-slate-800">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-300">
                {t.sim.indoorPm25Label}
              </span>
              <span
                className={`text-sm font-bold ${
                  airResult.sixHourIndoorPm25 > 55
                    ? 'text-red-400'
                    : airResult.sixHourIndoorPm25 > 35
                    ? 'text-amber-400'
                    : 'text-teal-400'
                }`}
              >
                {airResult.sixHourIndoorPm25} µg
              </span>
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={airResult.series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="hour" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} width={32} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1724',
                      border: '1px solid #334155',
                      fontSize: '11px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="outdoorPm25"
                    stroke="#F59E0B"
                    fill="#F59E0B"
                    fillOpacity={0.12}
                    name="Outdoor PM2.5"
                  />
                  <Area
                    type="monotone"
                    dataKey="indoorPm25"
                    stroke="#14B8A6"
                    fill="#14B8A6"
                    fillOpacity={0.28}
                    name="Indoor PM2.5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* KELAYAKAN MODULE: 6 Academic Feasibility Categories + Financial Model (Section 16) */}
      {activeModule === 'kelayakan' && (
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <h3 className="text-base font-bold text-white">{t.feasibility.title}</h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">{t.feasibility.subtitle}</p>
          </div>

          {/* Financial Highlights */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded bg-slate-900/80 border border-slate-800 p-2.5">
              <div className="text-[10px] text-slate-400">{t.feasibility.breakEven}</div>
              <div className="text-2xl font-bold text-teal-400">
                {Number.isFinite(financeResult.breakEvenVisitsPerMonth)
                  ? financeResult.breakEvenVisitsPerMonth
                  : language === 'id'
                  ? 'Tidak tercapai'
                  : 'Unreachable'}
              </div>
            </div>
            <div className="rounded bg-slate-900/80 border border-slate-800 p-2.5">
              <div className="text-[10px] text-slate-400">{t.feasibility.monthlyBalance}</div>
              <div
                className={`text-lg font-bold ${
                  financeResult.monthlyOperatingBalanceIdr >= 0
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }`}
              >
                {formatIdr(financeResult.monthlyOperatingBalanceIdr)}
              </div>
            </div>
          </div>

          {/* Editable Financial Assumptions */}
          <div className="space-y-2 text-xs bg-slate-900/50 border border-slate-800 rounded p-2.5">
            <div className="text-[11px] font-semibold text-slate-300">
              {t.feasibility.financialInputs}
            </div>
            <SliderControl
              label={t.feasibility.revenuePerVisit}
              value={simParams.revenuePerVisitIdr}
              min={50000}
              max={250000}
              step={10000}
              displayValue={formatIdr(simParams.revenuePerVisitIdr)}
              onChange={(v) => updateSimParam('revenuePerVisitIdr', v)}
            />
            <SliderControl
              label={t.feasibility.variableCost}
              value={simParams.variableCostPerVisitIdr}
              min={10000}
              max={100000}
              step={5000}
              displayValue={formatIdr(simParams.variableCostPerVisitIdr)}
              onChange={(v) => updateSimParam('variableCostPerVisitIdr', v)}
            />
            <SliderControl
              label={t.feasibility.fixedMonthly}
              value={simParams.fixedMonthlyCostIdr}
              min={25000000}
              max={110000000}
              step={5000000}
              displayValue={formatIdr(simParams.fixedMonthlyCostIdr)}
              onChange={(v) => updateSimParam('fixedMonthlyCostIdr', v)}
            />
          </div>

          {/* 5-Year Cumulative Cash Projection Chart */}
          <div>
            <div className="text-[11px] font-semibold text-slate-300 mb-1.5">
              {t.feasibility.fiveYearTitle}
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={financeResult.projections.map((p) => ({
                    year: `Y${p.year}`,
                    cashM: Number((p.cumulativeCashIdr / 1_000_000).toFixed(1)),
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="year" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} width={36} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1724',
                      border: '1px solid #334155',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="cashM" fill="#14B8A6" name="Juta Rp" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* All 6 Required Academic Feasibility Categories */}
          <div className="space-y-2">
            {feasibility.map((cat) => (
              <div
                key={cat.id}
                className="rounded border border-slate-800 bg-slate-900/65 p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{cat.title[language]}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                      statusColor[cat.status]
                    }`}
                  >
                    {t.feasibilityStates[cat.status]}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">{cat.summary[language]}</p>
                <p className="text-[10px] text-amber-300/90 leading-snug">
                  {t.feasibility.unresolvedLabel}: {cat.unresolvedRequirement[language]}
                </p>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
            {t.feasibility.disclaimer}
          </p>
        </div>
      )}
    </aside>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  displayValue?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono font-semibold text-teal-400">
          {displayValue ?? `${value}${suffix}`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-teal-500 h-1.5"
      />
    </div>
  );
}
