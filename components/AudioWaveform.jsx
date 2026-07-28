'use client';

/**
 * components/AudioWaveform.jsx
 *
 * Renders an interactive waveform for a given audio Blob/File using
 * wavesurfer.js v7 (built on the Web Audio API — all decoding happens
 * client-side, no upload). Exposes playback controls, a zoom slider,
 * and a running current-time readout in SRT timecode format so it's
 * easy to eyeball against subtitle cues.
 *
 * Memory management: the object URL created for the audio blob is
 * revoked on unmount and whenever `audioBlob` changes, to avoid
 * accumulating blob: URLs across repeated uploads in one session.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, ZoomIn, RotateCcw } from 'lucide-react';
import { msToTimecode } from '@/utils/srtEngine';

export default function AudioWaveform({ audioBlob, onTimeUpdate, seekToMs }) {
  const containerRef = useRef(null);
  const wavesurferRef = useRef(null);
  const objectUrlRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMs, setCurrentMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [zoom, setZoom] = useState(50);
  const [isReady, setIsReady] = useState(false);
  const [decodeError, setDecodeError] = useState('');

  // Create / tear down the WaveSurfer instance whenever the audio blob changes.
  useEffect(() => {
    if (!audioBlob || !containerRef.current) return;

    let cancelled = false;
    setIsReady(false);

    // Revoke any previous object URL before creating a new one.
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    const url = URL.createObjectURL(audioBlob);
    objectUrlRef.current = url;

    (async () => {
      const WaveSurfer = (await import('wavesurfer.js')).default;
      if (cancelled) return;

      // Destroy any prior instance before creating a new one on the same container.
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
        wavesurferRef.current = null;
      }

      const ws = WaveSurfer.create({
        container: containerRef.current,
        waveColor: '#454d54',
        progressColor: '#ff8a3d',
        cursorColor: '#3ddc97',
        cursorWidth: 2,
        height: 96,
        barWidth: 2,
        barGap: 1,
        // normalize:false is intentional — this renders TRUE relative
        // amplitude decoded straight from the audio file via the Web Audio
        // API (not synthetic/random data). With normalize:true, quiet or
        // silent stretches get stretched to fill the vertical space, which
        // makes them look like busy noise instead of a flat line — that's
        // almost certainly what read as "random" before this fix.
        normalize: false,
        minPxPerSec: zoom,
        url,
      });

      ws.on('ready', () => {
        if (cancelled) return;
        setDurationMs(ws.getDuration() * 1000);
        setIsReady(true);
        setDecodeError('');
      });
      ws.on('error', (err) => {
        if (cancelled) return;
        setDecodeError(
          err?.message?.includes('decode')
            ? "Couldn't decode this audio file — it may be corrupted or an unsupported codec."
            : `Waveform error: ${err?.message ?? err}`
        );
      });
      ws.on('play', () => setIsPlaying(true));
      ws.on('pause', () => setIsPlaying(false));
      ws.on('finish', () => setIsPlaying(false));
      // timeupdate fires during playback AND on seek/scrub — the single
      // source of truth for driving active-cue tracking in the parent.
      ws.on('timeupdate', (t) => {
        setCurrentMs(t * 1000);
        onTimeUpdate?.(t * 1000);
      });
      ws.on('interaction', () => {
        const t = ws.getCurrentTime() * 1000;
        setCurrentMs(t);
        onTimeUpdate?.(t);
      });

      wavesurferRef.current = ws;
    })();

    return () => {
      cancelled = true;
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
        wavesurferRef.current = null;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioBlob]);

  // Apply zoom changes without re-creating the whole instance.
  useEffect(() => {
    if (wavesurferRef.current && isReady) {
      wavesurferRef.current.zoom(zoom);
    }
  }, [zoom, isReady]);

  // Let parent components (e.g. "jump to this subtitle") drive the playhead.
  useEffect(() => {
    if (wavesurferRef.current && isReady && typeof seekToMs === 'number') {
      const dur = wavesurferRef.current.getDuration();
      if (dur > 0) {
        wavesurferRef.current.seekTo(Math.min(1, Math.max(0, seekToMs / 1000 / dur)));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seekToMs]);

  const togglePlay = useCallback(() => {
    wavesurferRef.current?.playPause();
  }, []);

  const skip = useCallback((seconds) => {
    wavesurferRef.current?.skip(seconds);
  }, []);

  if (!audioBlob) {
    return (
      <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-console-600 bg-console-900/50 text-sm text-console-400">
        Upload audio or video to see the waveform
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-console-700 bg-console-900 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={togglePlay}
            disabled={!isReady}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-signal text-console-950 transition hover:bg-signal-dim disabled:opacity-40"
          >
            {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
          </button>
          <button
            onClick={() => skip(-5)}
            disabled={!isReady}
            className="rounded-md px-2 py-1 text-xs text-console-300 transition hover:bg-console-700 disabled:opacity-40"
          >
            <RotateCcw size={14} className="inline -mt-0.5 mr-1" />
            5s
          </button>
          <span className="ml-2 font-mono text-sm tabular-nums text-tape">
            {msToTimecode(currentMs)}
          </span>
          <span className="font-mono text-sm text-console-500">
            / {msToTimecode(durationMs)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ZoomIn size={14} className="text-console-400" />
          <input
            type="range"
            min={20}
            max={300}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-1 w-28 cursor-pointer accent-signal"
            aria-label="Waveform zoom"
          />
        </div>
      </div>

      <div ref={containerRef} className="w-full overflow-hidden rounded" />

      {!isReady && !decodeError && (
        <p className="mt-2 text-xs text-console-400">Decoding audio…</p>
      )}
      {decodeError && (
        <p className="mt-2 text-xs text-red-400">{decodeError}</p>
      )}
    </div>
  );
}