'use client';

import { formatVillagePopulation } from '@/data/clinicPopulation';
import React, { useEffect, useRef, useState } from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { TOUR_CHAPTERS, TOTAL_TOUR_DURATION_SEC, getChapterAtTime } from '@/data/tourChapters';
import {
  UI_TEXT,
  AUTHOR_CREDIT,
  PORTFOLIO_URL,
  ANTIGRAVITY_URL,
  GROUP_LABEL,
} from '@/data/translations';
import { WAMonogram, AntigravityLogo } from '@/components/branding/Logos';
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

function pickBrowserVoice(voices: SpeechSynthesisVoice[], lang: 'id' | 'en'): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  if (lang === 'id') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'id-id' && v.name.toLowerCase().includes('google')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
      voices.find((v) => v.name.toLowerCase().includes('indonesia')) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlCacheRef = useRef<Map<string, string>>(new Map());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [spokenSentenceIdx, setSpokenSentenceIdx] = useState<number>(0);

  const t = UI_TEXT[language];
  const chapter = getChapterAtTime(tourElapsedSec);
  const sentences = chapter.narration[language]
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Preload browser fallback voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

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

  // Synchronized Sentence-by-Sentence High-Clarity TTS Narration with Natural Emphasis & Breath Pauses
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
    let cancelled = false;
    let pauseTimer: number | null = null;

    const stopAllAudio = () => {
      if (pauseTimer !== null) {
        window.clearTimeout(pauseTimer);
        pauseTimer = null;
      }
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      synth?.cancel();
    };

    if (!tourActive || !tourPlaying || !narrationEnabled) {
      stopAllAudio();
      lastSpokenKey.current = '';
      return;
    }

    const speakKey = `${chapter.id}-${language}`;
    if (lastSpokenKey.current === speakKey) {
      if (audioRef.current) {
        audioRef.current.playbackRate = Math.min(1.5, Math.max(0.75, tourSpeed));
      }
      return;
    }
    lastSpokenKey.current = speakKey;
    stopAllAudio();

    const chapterSentences = chapter.narration[language]
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const speakSentenceFallback = (text: string): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled || !synth) {
          resolve();
          return;
        }
        const available = voices.length ? voices : synth.getVoices();
        const chosen = pickBrowserVoice(available, language);
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = language === 'id' ? 'id-ID' : 'en-US';
        if (chosen) utter.voice = chosen;
        utter.rate = Math.min(1.35, Math.max(0.85, tourSpeed * 0.96));
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        synth.speak(utter);
      });

    const playSentenceAudio = async (idx: number, text: string): Promise<void> => {
      const cacheKey = `${speakKey}-s${idx}`;
      try {
        let blobUrl = blobUrlCacheRef.current.get(cacheKey);
        if (!blobUrl) {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, lang: language }),
          });
          if (!res.ok) throw new Error('TTS API failed');
          const blob = await res.blob();
          blobUrl = URL.createObjectURL(blob);
          blobUrlCacheRef.current.set(cacheKey, blobUrl);
        }
        if (cancelled) return;
        await new Promise<void>((resolve, reject) => {
          const audio = new Audio(blobUrl);
          audio.playbackRate = Math.min(1.5, Math.max(0.75, tourSpeed));
          audioRef.current = audio;
          audio.onended = () => resolve();
          audio.onerror = () => reject(new Error('Audio playback error'));
          audio.play().catch(reject);
        });
      } catch {
        if (!cancelled) {
          await speakSentenceFallback(text);
        }
      }
    };

    const waitPause = (ms: number) =>
      new Promise<void>((resolve) => {
        pauseTimer = window.setTimeout(() => {
          pauseTimer = null;
          resolve();
        }, ms);
      });

    (async () => {
      for (let i = 0; i < chapterSentences.length; i++) {
        if (cancelled) return;
        setSpokenSentenceIdx(i);
        await playSentenceAudio(i, chapterSentences[i]);
        if (cancelled) return;
        // Natural documentary breath pause between sentences (scaled by playback speed)
        if (i < chapterSentences.length - 1) {
          await waitPause(Math.max(220, Math.round(460 / Math.max(0.75, tourSpeed))));
        }
      }
    })();

    return () => {
      cancelled = true;
      stopAllAudio();
    };
  }, [tourActive, tourPlaying, narrationEnabled, chapter, language, tourSpeed, voices]);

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
      {/* Large Minimal Typography Chapter Overlay */}
      <div className="pointer-events-none fixed top-16 sm:top-20 left-3 right-3 sm:left-6 sm:right-6 z-20 flex items-start justify-between gap-4 sm:gap-6">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#6d7bf0] font-semibold">
            <span>
              {t.tour.chapterPrefix} {chapter.index + 1} {language === 'id' ? 'dari' : 'of'} {TOUR_CHAPTERS.length}
            </span>
            <span className="text-slate-300">{chapter.title[language]}</span>
          </div>
          <h2 className="mt-1 text-lg sm:text-[40px] md:text-[48px] leading-[1.08] font-bold text-slate-50 drop-shadow-lg tracking-tight">
            {chapter.headline[language]}
          </h2>
          <p className="hidden sm:block mt-1.5 sm:mt-2 text-xs sm:text-[18px] text-slate-200 leading-snug max-w-xl drop-shadow">
            {chapter.subtitle[language]}
          </p>

          {!tourPlaying && (
            <div className="mt-2 inline-flex items-center gap-2 rounded bg-amber-500/20 border border-amber-400/60 px-3 py-1 text-xs text-amber-200">
              <span>{t.tour.pausedHint}</span>
            </div>
          )}
        </div>

        {/* Dominant Numerical Metric Indicator */}
        {chapter.metricValue && chapter.metricLabel && (
          <div className="hidden md:block text-right rounded-lg bg-[#0B1724] border border-[#025aab] px-5 py-3.5 shadow-xl">
            <div className="text-[46px] leading-none font-bold text-[#6d7bf0] tracking-tight">
              {chapter.id === 'ch1-location' ? formatVillagePopulation(language) : chapter.metricValue}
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

      {/* Final Chapter Credit Sequence (raised cleanly above subtitle strip) */}
      {isFinalChapter && (
        <div className="fixed bottom-44 sm:bottom-40 right-3 sm:right-6 z-20 rounded-lg bg-[#0B1724] border border-[#3d4ee8] px-4 py-3 text-right shadow-xl space-y-1.5">
          <p className="text-[11px] uppercase tracking-wider text-[#6d7bf0] font-semibold">
            {GROUP_LABEL[language]}
          </p>
          <div className="flex items-center justify-end gap-2 text-xs text-slate-100">
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#6d7bf0]"
            >
              <WAMonogram className="w-5 h-5" />
              <span className="font-semibold">{AUTHOR_CREDIT}</span>
            </a>
            <a
              href={ANTIGRAVITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded bg-slate-900 border border-slate-700 hover:border-[#3d4ee8] px-2 py-0.5 text-[11px] text-slate-200"
            >
              <span className="text-slate-400">with</span>
              <AntigravityLogo className="w-3.5 h-3.5" />
              <span>Antigravity</span>
            </a>
          </div>
        </div>
      )}

      {/* Exact Sentence-Synced Subtitle Caption Strip */}
      {subtitlesEnabled && sentences.length > 0 && (() => {
        const chapterProgress = Math.max(0, Math.min(0.999, (tourElapsedSec - chapter.startSec) / Math.max(1, chapter.durationSec)));
        const fallbackIdx = Math.min(sentences.length - 1, Math.floor(chapterProgress * sentences.length));
        const activeIdx = narrationEnabled && tourPlaying
          ? Math.min(sentences.length - 1, spokenSentenceIdx)
          : fallbackIdx;
        return (
          <div className="pointer-events-none fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 max-w-3xl w-[94%] sm:w-[90%] text-center">
            <div className="inline-block rounded-lg bg-[#0B1724]/95 border border-[#3d4ee8]/80 px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm text-slate-50 font-medium leading-relaxed shadow-[0_0_20px_rgba(2,90,171,0.35)]">
              <span>{sentences[activeIdx]}</span>
            </div>
          </div>
        );
      })()}

      {/* Media Playback Control Bar */}
      <div className="fixed bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-30 w-[96%] max-w-5xl rounded-lg bg-[#0B1724] border border-[#025aab] px-3 sm:px-4 py-2 sm:py-2.5 shadow-2xl">
        <div className="flex items-center gap-1 mb-2">
          {TOUR_CHAPTERS.map((ch) => {
            const isActive = ch.index === chapter.index;
            const isPast = tourElapsedSec >= ch.startSec + ch.durationSec;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => goToChapter(ch.index)}
                title={`${ch.index + 1} ${ch.title[language]}`}
                style={{ flexGrow: ch.durationSec }}
                className={`h-2 rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#3d4ee8]'
                    : isPast
                    ? 'bg-[#025aab]'
                    : 'bg-slate-700 hover:bg-slate-600'
                }`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 text-slate-200 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTourPlay}
              aria-label={tourPlaying ? t.tour.pause : t.tour.resume}
              className="flex items-center gap-1.5 rounded bg-[#3d4ee8] hover:bg-[#025aab] text-white px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              {tourPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span className="hidden sm:inline">{tourPlaying ? t.tour.pause : t.tour.resume}</span>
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

            <span className="hidden text-xs font-mono tabular-nums text-slate-300 sm:ml-2 sm:inline">
              {formatTime(tourElapsedSec)} {language === 'id' ? 'dari' : 'of'} {formatTime(TOTAL_TOUR_DURATION_SEC)}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={TOTAL_TOUR_DURATION_SEC}
            step={0.5}
            value={tourElapsedSec}
            onChange={(e) => seekTour(Number(e.target.value))}
            aria-label={language === 'id' ? 'Linimasa tur' : 'Tour Timeline'}
            className="order-last min-w-0 basis-full cursor-pointer accent-[#3d4ee8] sm:order-none sm:min-w-[140px] sm:flex-1 sm:basis-auto"
          />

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
                narrationEnabled ? 'text-[#6d7bf0] bg-[#3d4ee8]/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {narrationEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleSubtitles}
              title={subtitlesEnabled ? t.tour.subtitlesOn : t.tour.subtitlesOff}
              className={`p-1.5 rounded ${
                subtitlesEnabled ? 'text-[#6d7bf0] bg-[#3d4ee8]/20' : 'text-slate-400 hover:bg-slate-800'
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
              aria-label={t.tour.exitTour}
              className="flex items-center gap-1 rounded border border-slate-700 hover:border-slate-500 px-2.5 py-1 text-xs text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.tour.exitTour}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
