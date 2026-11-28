import { NextRequest, NextResponse } from 'next/server';

const TTSMAKER_VOICE_ID = {
  id: 270, // Dewi - Indonesia Female (TTSMaker v2 verified)
  en: 146, // Mia - US English Female (TTSMaker v2 verified)
} as const;

// In-memory audio cache to avoid duplicate API calls across chapter replays
const audioCache = new Map<string, Uint8Array>();

function splitTextForChunks(text: string, maxLen = 170): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return [clean];
  const chunks: string[] = [];
  const sentences = clean.split(/(?<=[,.])\s+/);
  let current = '';
  for (const s of sentences) {
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        const words = s.split(' ');
        current = '';
        for (const w of words) {
          if ((current + ' ' + w).trim().length <= maxLen) {
            current = (current + ' ' + w).trim();
          } else {
            if (current) chunks.push(current);
            current = w;
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchFromTTSMaker(text: string, lang: 'id' | 'en', token: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch('https://api.ttsmaker.com/v2/create-tts-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        token,
        text,
        voice_id: TTSMAKER_VOICE_ID[lang],
        audio_format: 'mp3',
        audio_speed: 1.0,
        audio_volume: 1.0,
        audio_pitch: 1.0,
        audio_high_quality: 0,
        text_paragraph_pause_time: 0,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { error_code?: number; audio_file_url?: string };
    if (data.error_code !== 0 || !data.audio_file_url) return null;
    const audioRes = await fetch(data.audio_file_url);
    if (!audioRes.ok) return null;
    return new Uint8Array(await audioRes.arrayBuffer());
  } catch {
    return null;
  }
}

async function fetchClearIndonesianFallback(text: string, lang: 'id' | 'en'): Promise<Uint8Array | null> {
  try {
    const tl = lang === 'id' ? 'id' : 'en';
    const chunks = splitTextForChunks(text, 170);
    const buffers: Uint8Array[] = [];
    let totalLen = 0;

    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(chunk)}`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      if (!res.ok) return null;
      const arr = new Uint8Array(await res.arrayBuffer());
      buffers.push(arr);
      totalLen += arr.length;
    }

    const merged = new Uint8Array(totalLen);
    let offset = 0;
    for (const b of buffers) {
      merged.set(b, offset);
      offset += b.length;
    }
    return merged;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string; lang?: string };
    const text = (body.text || '').trim().slice(0, 1200);
    const lang: 'id' | 'en' = body.lang === 'en' ? 'en' : 'id';

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const cacheKey = `${lang}:${text}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      return new NextResponse(Buffer.from(cached), {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'X-TTS-Provider': 'cache',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    const ttsMakerToken = process.env.TTSMAKER_API_TOKEN?.trim();
    let audioBytes: Uint8Array | null = null;
    let provider = 'fallback';

    // Tier 1: Official TTSMaker v2 API when TTSMAKER_API_TOKEN is configured
    if (ttsMakerToken && ttsMakerToken !== 'ttsmaker_demo_token') {
      audioBytes = await fetchFromTTSMaker(text, lang, ttsMakerToken);
      if (audioBytes) provider = 'ttsmaker-v2';
    }

    // Tier 2: Clear Indonesian MP3 fallback so pronunciation is always natural Bahasa Indonesia
    if (!audioBytes) {
      audioBytes = await fetchClearIndonesianFallback(text, lang);
      if (audioBytes) provider = 'clear-indonesian-tts';
    }

    if (!audioBytes || audioBytes.length === 0) {
      return NextResponse.json({ error: 'TTS upstream unavailable' }, { status: 503 });
    }

    if (audioCache.size > 40) audioCache.clear();
    audioCache.set(cacheKey, audioBytes);

    return new NextResponse(Buffer.from(audioBytes), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-TTS-Provider': provider,
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to synthesize speech' }, { status: 500 });
  }
}
