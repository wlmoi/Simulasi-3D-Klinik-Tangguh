'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic } from '@/engines/simulationEngine';
import { simulateAirQuality } from '@/engines/airQualityEngine';
import { UI_TEXT } from '@/data/translations';
import { AlertTriangle, Play, Pause, RotateCcw } from 'lucide-react';

export function ScenarioLabPanel() {
  const language = useSimulatorStore((s) => s.language);
  const simParams = useSimulatorStore((s) => s.simParams);
  const activePreset = useSimulatorStore((s) => s.activePreset);
  const updateSimParam = useSimulatorStore((s) => s.updateSimParam);
  const applyScenarioPreset = useSimulatorStore((s) => s.applyScenarioPreset);
  const resetSimDefaults = useSimulatorStore((s) => s.resetSimDefaults);
  const simTimeMin = useSimulatorStore((s) => s.simTimeMin);
  const setSimTimeMin = useSimulatorStore((s) => s.setSimTimeMin);
  const simPlaying = useSimulatorStore((s) => s.simPlaying);
  const setSimPlaying = useSimulatorStore((s) => s.setSimPlaying);

  const t = UI_TEXT[language];
  const simResult = useMemo(() => simulateClinic(simParams), [simParams]);
  const airResult = useMemo(() => simulateAirQuality(simParams), [simParams]);

  const presets: Array<'normal' | 'karhutla' | 'filter_loss' | 'power_outage'> = [
    'normal',
    'karhutla',
    'filter_loss',
    'power_outage',
  ];

  const clockHour = 8 + Math.floor(simTimeMin / 60);
  const clockMin = Math.floor(simTimeMin % 60);
  const clockDisplay = `${clockHour.toString().padStart(2, '0')}:${clockMin
    .toString()
    .padStart(2, '0')}`;

  return (
    <aside className="fixed inset-x-2 bottom-16 max-h-[54vh] sm:inset-x-auto sm:top-16 sm:right-4 sm:bottom-auto sm:w-[350px] sm:max-h-[calc(100vh-92px)] z-20 overflow-y-auto rounded-lg bg-[#0B1724] border border-[#025aab] p-3.5 sm:p-4 text-slate-100 shadow-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-50">{t.sim.title}</h3>
        <button
          type="button"
          onClick={resetSimDefaults}
          className="flex items-center gap-1 text-[11px] text-[#6d7bf0] hover:text-[#6d7bf0]"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t.sim.resetDefaults}</span>
        </button>
      </div>

      {/* Scenario Presets */}
      <div className="grid grid-cols-2 gap-1.5">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => applyScenarioPreset(p)}
            className={`px-2.5 py-1.5 rounded text-xs font-semibold border transition-colors ${
              activePreset === p
                ? p === 'normal'
                  ? 'bg-[#3d4ee8]/35 border-[#3d4ee8] text-white'
                  : 'bg-amber-600/35 border-amber-400 text-amber-100'
                : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {t.sim.presets[p]}
          </button>
        ))}
      </div>

      {/* Live Day Clock Control */}
      <div className="rounded border border-slate-800 bg-slate-900/60 p-2.5 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">{t.sim.dayTimeLabel}</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#6d7bf0]">{clockDisplay}</span>
            <button
              type="button"
              onClick={() => setSimPlaying(!simPlaying)}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
            >
              {simPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={simResult.horizonMin}
          value={simTimeMin}
          onChange={(e) => setSimTimeMin(Number(e.target.value))}
          className="w-full accent-[#3d4ee8]"
        />
      </div>

      {/* Operational Accounting KPIs */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <MetricBox value={String(simResult.completed)} label={t.sim.completedLabel} tone="teal" />
        <MetricBox value={String(simResult.referrals)} label={t.sim.referralsLabel} tone="sky" />
        <MetricBox
          value={String(simResult.remaining)}
          label={t.sim.remainingLabel}
          tone={simResult.remaining > 0 ? 'amber' : 'slate'}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <MetricBox
          value={simResult.theoreticalCapacity.toFixed(1)}
          label={t.sim.theoreticalLabel}
          tone="slate"
        />
        <MetricBox
          value={`${simResult.meanWaitMin.toFixed(0)} ${t.sim.minutesUnit}`}
          label={t.sim.meanWaitLabel}
          tone={simResult.meanWaitMin > 15 ? 'amber' : 'slate'}
        />
        <MetricBox
          value={`${airResult.sixHourIndoorPm25.toFixed(1)} µg/m³`}
          label={t.sim.indoorPm25Label}
          tone={airResult.sixHourIndoorPm25 > 35 ? 'red' : 'teal'}
        />
      </div>

      {/* Transparent Bottleneck Alerts */}
      {(simResult.bottlenecks.roomConstrained ||
        simResult.bottlenecks.equipmentConstrained ||
        !simParams.powerAvailable) && (
        <div className="rounded border border-amber-500/60 bg-amber-950/35 p-2.5 space-y-1 text-[11px] text-amber-200">
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{t.sim.bottleneckAlert}</span>
          </div>
          {simResult.bottlenecks.roomConstrained && <p>{t.sim.roomConstraintMsg}</p>}
          {simResult.bottlenecks.equipmentConstrained && <p>{t.sim.equipConstraintMsg}</p>}
          {!simParams.powerAvailable && <p>{t.sim.powerOutageMsg}</p>}
        </div>
      )}

      {/* Interactive Engineering Controls (All 12 parameters from Section 12) */}
      <div className="space-y-2.5 text-xs">
        <SliderControl
          label={t.sim.arrivals}
          value={simParams.arrivals}
          min={5}
          max={80}
          step={1}
          display={`${simParams.arrivals} ${t.sim.patientsPerDay}`}
          onChange={(v) => updateSimParam('arrivals', v)}
        />
        <SliderControl
          label={t.sim.doctors}
          value={simParams.doctors}
          min={0}
          max={4}
          step={1}
          display={String(simParams.doctors)}
          onChange={(v) => updateSimParam('doctors', v)}
        />
        <SliderControl
          label={t.sim.nurses}
          value={simParams.nurses}
          min={0}
          max={4}
          step={1}
          display={String(simParams.nurses)}
          onChange={(v) => updateSimParam('nurses', v)}
        />
        <SliderControl
          label={t.sim.rooms}
          value={simParams.rooms}
          min={0}
          max={2}
          step={1}
          display={String(simParams.rooms)}
          onChange={(v) => updateSimParam('rooms', v)}
        />
        <SliderControl
          label={t.sim.consultDuration}
          value={simParams.consultMinutes}
          min={8}
          max={30}
          step={1}
          display={`${simParams.consultMinutes} ${t.sim.minutesUnit}`}
          onChange={(v) => updateSimParam('consultMinutes', v)}
        />
        <SliderControl
          label={t.sim.triageDuration}
          value={simParams.triageMinutes}
          min={2}
          max={15}
          step={1}
          display={`${simParams.triageMinutes} ${t.sim.minutesUnit}`}
          onChange={(v) => updateSimParam('triageMinutes', v)}
        />
        <SliderControl
          label={t.sim.operatingHours}
          value={simParams.operatingHours}
          min={4}
          max={12}
          step={1}
          display={`${simParams.operatingHours} ${t.sim.hoursUnit}`}
          onChange={(v) => updateSimParam('operatingHours', v)}
        />
        <SliderControl
          label={t.sim.respPercent}
          value={simParams.respiratoryPercent}
          min={0}
          max={90}
          step={5}
          display={`${simParams.respiratoryPercent} %`}
          onChange={(v) => updateSimParam('respiratoryPercent', v)}
        />
        <SliderControl
          label={t.sim.outdoorPm25}
          value={simParams.outdoorPm25}
          min={10}
          max={300}
          step={5}
          display={`${simParams.outdoorPm25} µg/m³`}
          onChange={(v) => updateSimParam('outdoorPm25', v)}
        />
        <SliderControl
          label={t.sim.filtrationPerf}
          value={simParams.filtrationPerformance}
          min={0}
          max={99}
          step={5}
          display={`${simParams.filtrationPerformance} %`}
          onChange={(v) => updateSimParam('filtrationPerformance', v)}
        />

        {/* Binary Availability Toggles */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => updateSimParam('equipmentAvailable', !simParams.equipmentAvailable)}
            className={`px-2 py-2 rounded border text-[11px] font-semibold ${
              simParams.equipmentAvailable
                ? 'border-[#3d4ee8]/80 bg-[#025aab]/35 text-blue-200'
                : 'border-red-500/70 bg-red-950/40 text-red-200'
            }`}
          >
            {t.sim.equipmentAvailable}: {simParams.equipmentAvailable ? t.sim.available : t.sim.unavailable}
          </button>
          <button
            type="button"
            onClick={() => updateSimParam('powerAvailable', !simParams.powerAvailable)}
            className={`px-2 py-2 rounded border text-[11px] font-semibold ${
              simParams.powerAvailable
                ? 'border-[#3d4ee8]/80 bg-[#025aab]/35 text-blue-200'
                : 'border-red-500/70 bg-red-950/40 text-red-200'
            }`}
          >
            {t.sim.powerAvailable}: {simParams.powerAvailable ? t.sim.online : t.sim.outage}
          </button>
        </div>
      </div>

      {/* Indoor vs Outdoor PM2.5 Mass Balance Chart */}
      <div className="pt-2 border-t border-slate-800">
        <p className="text-[11px] font-semibold text-slate-300 mb-2">
          {language === 'id'
            ? 'Estimasi PM2.5 Dalam Ruang vs Luar Ruang (Model Kesetimbangan Massa)'
            : 'Estimated Indoor vs Outdoor PM2.5 (Mass Balance Model)'}
        </p>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={airResult.series} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="hour" stroke="#64748B" fontSize={10} />
              <YAxis stroke="#64748B" fontSize={10} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1724',
                  borderColor: '#334155',
                  fontSize: '11px',
                }}
              />
              <Area
                type="monotone"
                dataKey="outdoorPm25"
                stroke="#F59E0B"
                fill="#F59E0B"
                fillOpacity={0.14}
                name="Outdoor"
              />
              <Area
                type="monotone"
                dataKey="indoorPm25"
                stroke="#3d4ee8"
                fill="#3d4ee8"
                fillOpacity={0.28}
                name="Indoor"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </aside>
  );
}

function MetricBox({
  value,
  label,
  tone,
}: {
  value: string;
  label: string;
  tone: 'teal' | 'sky' | 'amber' | 'red' | 'slate';
}) {
  const toneClass =
    tone === 'teal'
      ? 'text-[#6d7bf0]'
      : tone === 'sky'
      ? 'text-sky-400'
      : tone === 'amber'
      ? 'text-amber-400'
      : tone === 'red'
      ? 'text-red-400'
      : 'text-slate-100';

  return (
    <div className="rounded bg-slate-900/75 border border-slate-800 px-2 py-2">
      <div className={`text-lg font-bold leading-tight ${toneClass}`}>{value}</div>
      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{label}</div>
    </div>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono font-semibold text-[#6d7bf0]">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#3d4ee8] h-1.5 cursor-pointer"
      />
    </div>
  );
}
