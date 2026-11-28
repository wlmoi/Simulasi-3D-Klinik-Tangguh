'use client';

import React, { useState } from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { UI_TEXT } from '@/data/translations';
import { X, ChevronDown, ChevronUp, Info } from 'lucide-react';

export function InspectionPanel() {
  const language = useSimulatorStore((s) => s.language);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);
  const [expanded, setExpanded] = useState(false);

  if (!selectedObject) return null;

  const t = UI_TEXT[language];

  return (
    <aside className="fixed bottom-20 left-5 z-30 w-80 rounded-lg bg-[#0B1724]/95 border border-teal-500/60 p-4 text-slate-100 shadow-2xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-teal-400 font-semibold">
            {selectedObject.evidence ? t.evidence[selectedObject.evidence] : t.inspect.evidenceClass}
          </p>
          <h3 className="text-base font-bold text-slate-50 leading-snug mt-0.5">
            {selectedObject.title[language]}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedObject(null);
            setExpanded(false);
          }}
          aria-label={t.inspect.close}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Numerical Indicator */}
      <div className="mt-3 pb-3 border-b border-slate-800 flex items-baseline gap-2.5">
        <span className="text-3xl font-bold text-teal-400 tracking-tight">
          {selectedObject.metricValue}
        </span>
        <span className="text-xs text-slate-300 leading-tight">
          {selectedObject.metricLabel[language]}
        </span>
      </div>

      {/* Concise Primary Function */}
      <p className="mt-2.5 text-xs text-slate-200 leading-relaxed">
        {selectedObject.summary[language]}
      </p>

      {/* Expandable Technical Details */}
      {selectedObject.details.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-400 hover:text-teal-300"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{expanded ? t.inspect.collapseDetails : t.inspect.expandDetails}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {expanded && (
            <ul className="mt-2 space-y-1.5 text-[11px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
              {selectedObject.details.map((d, idx) => (
                <li key={idx}>· {d[language]}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  );
}
