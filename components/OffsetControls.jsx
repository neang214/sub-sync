'use client';

/**
 * components/OffsetControls.jsx
 *
 * Two independent correction tools live here:
 *  - Flat offset: shifts every cue by the same +/- millisecond amount.
 *    Fixes a constant delay (whole file is early/late by the same margin).
 *  - FPS ratio scaling: multiplies every timestamp by a frame-rate ratio.
 *    Fixes PROGRESSIVE drift, where the gap grows the further into the file
 *    you get — the signature of a frame-rate mismatch (e.g. subs authored
 *    for 23.976fps played against a 24fps encode).
 *
 * Both sections can be shown/hidden independently via props, so the
 * dedicated /tools/srt-shifter and /tools/fps-converter pages can present
 * a focused, single-purpose UI for pSEO while the homepage shows both.
 */

import { useState } from 'react';
import { FastForward, Rewind, Gauge } from 'lucide-react';
import { FPS_23_976, FPS_24, FPS_25 } from '@/utils/srtEngine';

const QUICK_OFFSETS = [-2000, -1000, -500, 500, 1000, 2000];

const FPS_PRESETS = [
  { label: '23.976 → 24 fps', ratio: FPS_24 / FPS_23_976 },
  { label: '24 → 23.976 fps', ratio: FPS_23_976 / FPS_24 },
  { label: '25 → 23.976 fps', ratio: FPS_23_976 / FPS_25 },
];

export default function OffsetControls({
  onShift,
  onScale,
  disabled,
  totalOffsetMs = 0,
  cumulativeScale = 1,
  showFlatOffset = true,
  showFpsPresets = true,
}) {
  const [customMs, setCustomMs] = useState('');

  const applyCustom = () => {
    const val = parseInt(customMs, 10);
    if (!Number.isNaN(val) && val !== 0) {
      onShift(val);
      setCustomMs('');
    }
  };

  const scaleDeviatesFromOne = Math.abs(cumulativeScale - 1) > 1e-9;

  return (
    <div className="rounded-lg border border-console-700 bg-console-900 p-4">
      {showFlatOffset && (
        <div className={showFpsPresets ? 'mb-5 border-b border-console-800 pb-5' : ''}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-console-100">Flat Time Offset</h3>
            <span
              className={`font-mono text-xs ${
                totalOffsetMs === 0 ? 'text-console-500' : totalOffsetMs > 0 ? 'text-tape' : 'text-signal'
              }`}
            >
              Total applied: {totalOffsetMs > 0 ? '+' : ''}
              {totalOffsetMs} ms
            </span>
          </div>

          <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {QUICK_OFFSETS.map((ms) => (
              <button
                key={ms}
                disabled={disabled}
                onClick={() => onShift(ms)}
                className="flex items-center justify-center gap-1 rounded-md border border-console-600 bg-console-800 px-2 py-2 font-mono text-xs text-console-100 transition hover:border-signal hover:text-signal disabled:cursor-not-allowed disabled:opacity-40"
              >
                {ms < 0 ? <Rewind size={12} /> : <FastForward size={12} />}
                {ms > 0 ? '+' : ''}
                {(ms / 1000).toFixed(1)}s
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              inputMode="numeric"
              placeholder="Custom ms (e.g. -350)"
              value={customMs}
              disabled={disabled}
              onChange={(e) => setCustomMs(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyCustom()}
              className="flex-1 rounded-md border border-console-600 bg-console-800 px-3 py-2 font-mono text-sm text-console-100 placeholder:text-console-500 focus:border-signal focus:outline-none"
            />
            <button
              onClick={applyCustom}
              disabled={disabled || !customMs}
              className="rounded-md bg-console-700 px-4 py-2 text-sm font-medium text-console-100 transition hover:bg-console-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {showFpsPresets && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-console-100">
              <Gauge size={14} className="text-console-400" />
              FPS Drift Correction
            </h3>
            <span
              className={`font-mono text-xs ${scaleDeviatesFromOne ? 'text-tape' : 'text-console-500'}`}
            >
              Scale applied: ×{cumulativeScale.toFixed(6)}
            </span>
          </div>
          <p className="mb-3 text-xs text-console-400">
            Use this when the drift grows over the file's length rather than staying
            constant — a sign the subtitles were authored for a different frame rate.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {FPS_PRESETS.map((preset) => (
              <button
                key={preset.label}
                disabled={disabled}
                onClick={() => onScale(preset.ratio)}
                className="rounded-md border border-console-600 bg-console-800 px-3 py-2 font-mono text-xs text-console-100 transition hover:border-tape hover:text-tape disabled:cursor-not-allowed disabled:opacity-40"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
