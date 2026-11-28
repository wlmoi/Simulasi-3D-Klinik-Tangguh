'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic } from '@/engines/simulationEngine';
import { simulateAirQuality } from '@/engines/airQualityEngine';
import { calculateFinance, evaluateFeasibility } from '@/engines/financeEngine';
import { UI_TEXT } from '@/data/translations';
import type { FeasibilityStatus } from '@/types/clinic';
import { CheckCircle2, AlertTriangle, HelpCircle, XCircle } from 'lucide-react';

export function FeasibilityPanel() {
  const language = useSimulatorStore((s) => s.language);
  const simParams = useSimulatorStore((s) => s.simParams);
  const updateSimParam = useSimulatorStore((s) => s.updateSimParam);

  const t = UI_TEXT[language];
  const sim = useMemo(() => simulateClinic(simParams), [simParams]);
  const air = useMemo(() => simulateAirQuality(simParams), [simParams]);
  const fin = useMemo(() => calculateFinance(simParams, sim), [simParams, sim]);
  const categories = useMemo(
    () => evaluateFeasibility(simParams, sim, air, fin),
    [simParams, sim, air, fin]
  );

  const statusBadge = (status: FeasibilityStatus) => {
    if (status === 'meets_simulation') {
      return {
        cls: 'bg-[#025aab]/45 border-[#3d4ee8]/80 text-[#6d7bf0]',
        Icon: CheckCircle2,
      };
    }
    if (status === 'requires_validation') {
      return {
        cls: 'bg-sky-900/45 border-sky-500/60 text-sky-300',
        Icon: HelpCircle,
      };
    }
    if (status === 'requires_revision') {
      return {
        cls: 'bg-amber-900/45 border-amber-500/60 text-amber-300',
        Icon: AlertTriangle,
      };
    }
    return {
      cls: 'bg-red-950/60 border-red-500/60 text-red-300',
      Icon: XCircle,
    };
  };

  const chartData = fin.projections.map((p) => ({
    name: `${language === 'id' ? 'Thn' : 'Yr'} ${p.year}`,
    cashM: Number((p.cumulativeCashIdr / 1_000_000).toFixed(1)),
  }));

  return (
    <aside className="fixed top-16 right-4 z-20 w-[390px] max-h-[calc(100vh-92px)] overflow-y-auto rounded-lg bg-[#0B1724]/95 border border-slate-700/85 p-4 text-slate-100 shadow-2xl space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-50">{t.feasibility.title}</h3>
        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{t.feasibility.subtitle}</p>
      </div>

      {/* Primary Economic KPIs */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded bg-slate-900/80 border border-slate-800 p-2">
          <div className="text-lg font-bold text-[#6d7bf0]">
            {Number.isFinite(fin.breakEvenVisitsPerMonth)
              ? fin.breakEvenVisitsPerMonth
              : language === 'id'
              ? 'Tidak tercapai'
              : 'Unreachable'}
          </div>
          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
            {t.feasibility.breakEven}
          </div>
        </div>
        <div className="rounded bg-slate-900/80 border border-slate-800 p-2">
          <div className="text-lg font-bold text-slate-100">{fin.monthlyVisits}</div>
          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
            {t.feasibility.monthlyVisits}
          </div>
        </div>
        <div className="rounded bg-slate-900/80 border border-slate-800 p-2">
          <div
            className={`text-lg font-bold ${
              fin.monthlyOperatingBalanceIdr >= 0 ? 'text-[#6d7bf0]' : 'text-red-400'
            }`}
          >
            {(fin.monthlyOperatingBalanceIdr / 1_000_000).toFixed(1)} jt
          </div>
          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
            {t.feasibility.monthlyBalance}
          </div>
        </div>
      </div>

      {/* Editable Illustrative Financial Assumptions */}
      <div className="rounded border border-slate-800 bg-slate-900/50 p-3 space-y-2 text-xs">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {t.feasibility.financialInputs}
        </p>
        <div>
          <div className="flex justify-between mb-0.5">
            <span className="text-slate-300">{t.feasibility.revenuePerVisit}</span>
            <span className="font-mono text-[#6d7bf0]">
              Rp {simParams.revenuePerVisitIdr.toLocaleString('id-ID')}
            </span>
          </div>
          <input
            type="range"
            min={50000}
            max={250000}
            step={5000}
            value={simParams.revenuePerVisitIdr}
            onChange={(e) => updateSimParam('revenuePerVisitIdr', Number(e.target.value))}
            className="w-full accent-[#3d4ee8] h-1.5"
          />
        </div>
        <div>
          <div className="flex justify-between mb-0.5">
            <span className="text-slate-300">{t.feasibility.variableCost}</span>
            <span className="font-mono text-[#6d7bf0]">
              Rp {simParams.variableCostPerVisitIdr.toLocaleString('id-ID')}
            </span>
          </div>
          <input
            type="range"
            min={10000}
            max={100000}
            step={5000}
            value={simParams.variableCostPerVisitIdr}
            onChange={(e) => updateSimParam('variableCostPerVisitIdr', Number(e.target.value))}
            className="w-full accent-[#3d4ee8] h-1.5"
          />
        </div>
        <div>
          <div className="flex justify-between mb-0.5">
            <span className="text-slate-300">{t.feasibility.fixedMonthly}</span>
            <span className="font-mono text-[#6d7bf0]">
              Rp {(simParams.fixedMonthlyCostIdr / 1_000_000).toFixed(0)} jt
            </span>
          </div>
          <input
            type="range"
            min={30000000}
            max={100000000}
            step={2500000}
            value={simParams.fixedMonthlyCostIdr}
            onChange={(e) => updateSimParam('fixedMonthlyCostIdr', Number(e.target.value))}
            className="w-full accent-[#3d4ee8] h-1.5"
          />
        </div>
      </div>

      {/* 5-Year Cumulative Cash Projection Chart */}
      <div>
        <p className="text-[11px] font-semibold text-slate-300 mb-1.5">
          {t.feasibility.fiveYearTitle} (Rp Juta)
        </p>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
              <YAxis stroke="#64748B" fontSize={10} />
              <ReferenceLine y={0} stroke="#94A3B8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1724',
                  borderColor: '#334155',
                  fontSize: '11px',
                }}
              />
              <Bar dataKey="cashM" fill="#025aab" radius={[3, 3, 0, 0]} name="Rp Juta" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Six Academic Feasibility Categories (Section 16) */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        {categories.map((cat) => {
          const { cls, Icon } = statusBadge(cat.status);
          return (
            <div
              key={cat.id}
              className="rounded border border-slate-800 bg-slate-900/65 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">{cat.title[language]}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${cls}`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{t.feasibilityStates[cat.status]}</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug">{cat.summary[language]}</p>
              <p className="text-[10px] text-[#6d7bf0] leading-snug">
                {t.feasibility.supportedLabel}: {cat.supportedFinding[language]}
              </p>
              <p className="text-[10px] text-amber-300/90 leading-snug">
                {t.feasibility.unresolvedLabel}: {cat.unresolvedRequirement[language]}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
        {t.feasibility.disclaimer}
      </p>
    </aside>
  );
}
