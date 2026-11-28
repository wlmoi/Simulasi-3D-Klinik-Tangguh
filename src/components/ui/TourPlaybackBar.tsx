'use client';

import React, { useEffect, useRef } from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { TOUR_CHAPTERS, TOTAL_TOUR_DURATION_SEC, getChapterAtTime } from '@/data/tourChapters';
import {
  UI_TEXT,
  AUTHOR_CREDIT,
  PORTFOLIO_DISPLAY,
  PORTFOLIO_URL,
  INSTITUTION_NAME,
} from '@/data/translations';
import { WAMonogram } from '@/components/branding/Logos';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Subtitles,
  Maximize2,
  X,
} from 'lucide-react';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function TourPlaybackBar() {
  const language = useSimulatorStore((s) => s.language);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const tourPlaying = useSimulatorStore((s) => s.tourPlaying);
  const tourElapsedSec = useSimulatorStore((s) => s.tourElapsedSec);
  const tourSpeed = useSimulatorStore((s) => s.tourSpeed);
  const narrationEnabled = useSimulatorStore((s) => s.narrationEnabled);
  const subtitlesEnabled = useSimulatorStore((s) => s.subtitlesEnabled);

  const toggleTourPlay = useSimulatorStore((s) => s.toggleTourPlay);
  const restartTour = useSimulatorStore((s) => s.restartTour);
  const exitTour = useSimulatorStore((s) => s.exitTour);
  const seekTour = useSimulatorStore((s) => s.seekTour);
  const goToChapter = useSimulatorStore((s) => s.goToChapter);
  const nextChapter = useSimulatorStore((s) => s.nextChapter);
  const prevChapter = useSimulatorStore((s) => s.prevChapter);
  const tickTour = useSimulatorStore((s) => s.tickTour);
  const setTourSpeed = useSimulatorStore((s) => s.setTourSpeed);
  const toggleNarration = useSimulatorStore((s) => s.toggleNarration);
  const toggleSubtitles = useSimulatorStore((s) => s.toggleSubtitles);

  const lastSpokenKey = useRef<string>('');
  const t = UI_TEXT[language];
  const chapter = getChapterAtTime(tourElapsedSec);

  // Authoritative playback timer
  useEffect(() => {
    if (!tourActive || !tourPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      tickTour(Math.min(dt, 0.1));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [tourActive, tourPlaying, tickTour]);

  // Synchronized browser SpeechSynthesis narration (cancels cleanly on pause, exit, seek, or language switch)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    if (!tourActive || !tourPlaying || !narrationEnabled) {
      synth.cancel();
      lastSpokenKey.current = '';
      return;
    }

    const speakKey = `${chapter.id}-${language}`;
    if (lastSpokenKey.current === speakKey) return;
    lastSpokenKey.current = speakKey;

    synth.cancel();
    const utter = new SpeechSynthesisUtterance(chapter.narration[language]);
    utter.lang = language === 'id' ? 'id-ID' : 'en-US';
    utter.rate = Math.min(1.5, Math.max(0.8, tourSpeed));
    synth.speak(utter);

    return () => {
      synth.cancel();
    };
  }, [tourActive, tourPlaying, narrationEnabled, chapter, language, tourSpeed]);

  if (!tourActive) return null;

  const isFinalChapter = chapter.index === TOUR_CHAPTERS.length - 1;

  const handleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <>
      {/* Large Minimal Typography Chapter Overlay (Section 09 & 17) */}
      <div className="pointer-events-none fixed top-20 left-6 right-6 z-20 flex items-start justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-teal-400 font-semibold">
            <span>
              {t.tour.chapterPrefix} {chapter.index + 1} dari {TOUR_CHAPTERS.length}
            </span>
            <span>·</span>
            <span>{chapter.title[language]}</span>
          </div>
          <h2 className="mt-1 text-[40px] md:text-[48px] leading-[1.08] font-bold text-slate-50 drop-shadow-lg tracking-tight">
            {chapter.headline[language]}
          </h2>
          <p className="mt-2 text-[18px] text-slate-200 leading-snug max-w-xl drop-shadow">
            {chapter.subtitle[language]}
          </p>

          {!tourPlaying && (
            <div className="mt-3 inline-flex items-center gap-2 rounded bg-amber-500/20 border border-amber-400/60 px-3 py-1 text-xs text-amber-200">
              <span>{t.tour.pausedHint}</span>
            </div>
          )}
        </div>

        {/* Dominant Numerical Metric Indicator */}
        {chapter.metricValue && chapter.metricLabel && (
          <div className="hidden md:block text-right rounded-lg bg-[#0B1724]/88 border border-slate-700/80 px-5 py-3.5 shadow-xl">
            <div className="text-[46px] leading-none font-bold text-teal-400 tracking-tight">
              {chapter.metricValue}
            </div>
            <div className="mt-1.5 text-xs font-medium text-slate-200">
              {chapter.metricLabel[language]}
            </div>
            {chapter.assumptionBadge && (
              <div className="mt-1 text-[10px] text-slate-400">
                {chapter.assumptionBadge[language]}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Final Chapter Credit Sequence (Section 20) */}
      {isFinalChapter && (
        <div className="fixed bottom-32 right-6 z-20 rounded-lg bg-[#0B1724]/92 border border-teal-500/50 px-4 py-3 text-right shadow-xl">
          <p className="text-[11px] uppercase tracking-widest text-teal-400 font-semibold">
            {INSTITUTION_NAME}
          </p>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-100 hover:text-teal-300"
          >
            <WAMonogram className="w-5 h-5" />
            <span className="font-semibold">{AUTHOR_CREDIT}</span>
            <span className="text-teal-400">· {PORTFOLIO_DISPLAY}</span>
          </a>
        </div>
      )}

      {/* Subtitle Caption Strip */}
      {subtitlesEnabled && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 -translate-x-1/2 z-20 max-w-3xl w-[90%] text-center">
          <div className="inline-block rounded-md bg-[#0B1724]/92 border border-slate-700/80 px-4 py-2 text-sm text-slate-100 leading-relaxed shadow-xl">
            {chapter.narration[language]}
          </div>
        </div>
      )}

      {/* Premium Media Style Playback Control Bar (Section 10) */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[96%] max-w-5xl rounded-lg bg-[#0B1724]/95 border border-slate-700/90 px-4 py-2.5 shadow-2xl">
        {/* Visual Chapter Timeline */}
        <div className="flex items-center gap-1 mb-2">
          {TOUR_CHAPTERS.map((ch) => {
            const isActive = ch.index === chapter.index;
            const isPast = tourElapsedSec >= ch.startSec + ch.durationSec;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => goToChapter(ch.index)}
                title={`${ch.index + 1}. ${ch.title[language]}`}
                style={{ flexGrow: ch.durationSec }}
                className={`h-2 rounded-full transition-colors ${
                  isActive
                    ? 'bg-teal-400'
                    : isPast
                    ? 'bg-teal-700'
                    : 'bg-slate-700 hover:bg-slate-600'
                }`}
              />
            );
          })}
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-slate-200">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTourPlay}
              className="flex items-center gap-1.5 rounded bg-teal-700 hover:bg-teal-600 text-white px-3 py-1.5 text-xs font-semibold"
            >
              {tourPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{tourPlaying ? t.tour.pause : t.tour.resume}</span>
            </button>

            <button
              type="button"
              onClick={prevChapter}
              title={t.tour.prev}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextChapter}
              title={t.tour.next}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={restartTour}
              title={t.tour.restart}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <span className="ml-2 text-xs font-mono text-slate-300">
              {formatTime(tourElapsedSec)} · {formatTime(TOTAL_TOUR_DURATION_SEC)}
            </span>
          </div>

          {/* Seek Slider */}
          <input
            type="range"
            min={0}
            max={TOTAL_TOUR_DURATION_SEC}
            step={0.5}
            value={tourElapsedSec}
            onChange={(e) => seekTour(Number(e.target.value))}
            aria-label="Tour Timeline"
            className="flex-1 min-w-[140px] accent-teal-500 cursor-pointer"
          />

          {/* Right Controls: Speed, Narration, Subtitles, Fullscreen, Exit */}
          <div className="flex items-center gap-1.5">
            <select
              value={tourSpeed}
              onChange={(e) => setTourSpeed(Number(e.target.value))}
              aria-label={t.tour.speed}
              className="bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-[11px] text-slate-200"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>
            </select>

            <button
              type="button"
              onClick={toggleNarration}
              title={narrationEnabled ? t.tour.narrationOn : t.tour.narrationOff}
              className={`p-1.5 rounded ${
                narrationEnabled ? 'text-teal-400 bg-teal-900/30' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {narrationEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleSubtitles}
              title={subtitlesEnabled ? t.tour.subtitlesOn : t.tour.subtitlesOff}
              className={`p-1.5 rounded ${
                subtitlesEnabled ? 'text-teal-400 bg-teal-900/30' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Subtitles className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              title={t.tour.fullscreen}
              className="p-1.5 rounded text-slate-300 hover:bg-slate-800"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={exitTour}
              className="flex items-center gap-1 rounded border border-slate-700 hover:border-slate-500 px-2.5 py-1 text-xs text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.tour.exitTour}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
