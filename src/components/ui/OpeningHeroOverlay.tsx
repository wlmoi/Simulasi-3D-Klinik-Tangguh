'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import {
  UI_TEXT,
  OFFICIAL_PROJECT_TITLE,
  INSTITUTION_NAME,
  AUTHOR_CREDIT,
  PORTFOLIO_DISPLAY,
  PORTFOLIO_URL,
} from '@/data/translations';
import { ClinicLogo, WAMonogram } from '@/components/branding/Logos';
import { Play, Compass } from 'lucide-react';

export function OpeningHeroOverlay() {
  const language = useSimulatorStore((s) => s.language);
  const startGuidedTour = useSimulatorStore((s) => s.startGuidedTour);
  const exploreFreely = useSimulatorStore((s) => s.exploreFreely);

  const t = UI_TEXT[language];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between pt-20 pb-8 px-6 sm:px-12 bg-gradient-to-r from-[#0B1724]/88 via-[#0B1724]/45 to-transparent">
      <div />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="pointer-events-auto max-w-xl space-y-5"
      >
        <div className="flex items-center gap-3">
          <ClinicLogo className="w-11 h-11" />
          <span className="text-xs uppercase tracking-[0.22em] text-teal-400 font-semibold">
            {INSTITUTION_NAME}
          </span>
        </div>

        <h1 className="text-[44px] sm:text-[54px] font-bold text-slate-50 leading-[1.06] tracking-tight">
          {t.heroTitle}
        </h1>

        <p className="text-[20px] sm:text-[22px] text-slate-200 font-medium leading-snug">
          {t.heroSubtitle}
        </p>

        <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
          {OFFICIAL_PROJECT_TITLE}
        </p>

        {/* Two prominent buttons: Play Guided Tour (primary) and Explore Freely */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={startGuidedTour}
            className="inline-flex items-center gap-2.5 rounded-md bg-teal-600 hover:bg-teal-500 text-white font-semibold text-base px-6 py-3.5 shadow-xl transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{t.playGuidedTour}</span>
          </button>

          <button
            type="button"
            onClick={exploreFreely}
            className="inline-flex items-center gap-2 rounded-md bg-[#0B1724]/85 hover:bg-slate-800 border border-slate-600 text-slate-100 font-medium text-base px-5 py-3.5 transition-colors"
          >
            <Compass className="w-5 h-5 text-teal-400" />
            <span>{t.exploreFreely}</span>
          </button>
        </div>

        <p className="text-xs text-slate-400 pt-1">{t.heroTagline}</p>
      </motion.div>

      {/* Bottom academic & understated personal credit */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <span>{t.conceptualNotice}</span>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-slate-300 hover:text-teal-300 transition-colors"
        >
          <WAMonogram className="w-6 h-6" />
          <span>{AUTHOR_CREDIT}</span>
          <span className="text-teal-400 underline underline-offset-2">{PORTFOLIO_DISPLAY}</span>
        </a>
      </div>
    </div>
  );
}
