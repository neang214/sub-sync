'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function TwoAnchorSyncPage() {
  const [srtText, setSrtText] = useState('');
  const [firstTarget, setFirstTarget] = useState('00:00:10,000');
  const [lastTarget, setLastTarget] = useState('01:30:00,000');
  const [outputSrt, setOutputSrt] = useState('');

  const processAnchorSync = () => {
    if (!srtText.trim()) return;

    // Helper to parse HH:MM:SS,mmm to MS
    const timeToMs = (str) => {
      const [h, m, sWithMs] = str.split(':');
      const [s, ms] = sWithMs.split(',');
      return parseInt(h)*3600000 + parseInt(m)*60000 + parseInt(s)*1000 + parseInt(ms);
    };

    // Helper to format MS back to SRT format
    const msToTime = (totalMs) => {
      const h = String(Math.floor(totalMs / 3600000)).padStart(2, '0');
      const m = String(Math.floor((totalMs % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((totalMs % 60000) / 1000)).padStart(2, '0');
      const ms = String(totalMs % 1000).padStart(3, '0');
      return `${h}:${m}:${s},${ms}`;
    };

    const blocks = srtText.trim().split(/\n\s*\n/);
    if (blocks.length < 2) return;

    // First line current MS
    const firstLineMatch = blocks[0].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
    // Last line current MS
    const lastLineMatch = blocks[blocks.length - 1].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);

    if (!firstLineMatch || !lastLineMatch) return;

    const t1_src = timeToMs(firstLineMatch[1]);
    const t2_src = timeToMs(lastLineMatch[1]);

    const t1_dst = timeToMs(firstTarget);
    const t2_dst = timeToMs(lastTarget);

    const scale = (t2_dst - t1_dst) / (t2_src - t1_src || 1);

    const updatedBlocks = blocks.map((block) => {
      return block.replace(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/, (_, startStr, endStr) => {
        const startMs = timeToMs(startStr);
        const endMs = timeToMs(endStr);

        const newStartMs = Math.round(t1_dst + (startMs - t1_src) * scale);
        const newEndMs = Math.round(t1_dst + (endMs - t1_src) * scale);

        return `${msToTime(Math.max(0, newStartMs))} --> ${msToTime(Math.max(0, newEndMs))}`;
      });
    });

    setOutputSrt(updatedBlocks.join('\n\n'));
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          2-Anchor Point Subtitle Synchronizer
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300">
          Match the first line and last line timestamps to your video — all lines in between will scale smoothly into position automatically.
        </p>
      </header>

      <div className="rounded-2xl border border-console-800 bg-console-900/50 p-6 space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase text-console-400 mb-2">Paste SRT Content</label>
          <textarea
            rows={6}
            value={srtText}
            onChange={(e) => setSrtText(e.target.value)}
            placeholder="1&#10;00:00:05,000 --> 00:00:08,000&#10;First line..."
            className="w-full rounded-xl border border-console-800 bg-console-950 p-3 text-xs font-mono text-console-100 focus:border-signal focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-console-300 mb-1">Target Start Time for 1st Line</label>
            <input
              type="text"
              value={firstTarget}
              onChange={(e) => setFirstTarget(e.target.value)}
              className="w-full rounded-lg border border-console-800 bg-console-950 px-3 py-2 text-xs font-mono text-console-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-console-300 mb-1">Target Start Time for Last Line</label>
            <input
              type="text"
              value={lastTarget}
              onChange={(e) => setLastTarget(e.target.value)}
              className="w-full rounded-lg border border-console-800 bg-console-950 px-3 py-2 text-xs font-mono text-console-100"
            />
          </div>
        </div>

        <button
          onClick={processAnchorSync}
          className="w-full rounded-xl bg-signal py-3 text-xs font-bold text-console-950 hover:bg-signal/90"
        >
          Recalculate All Timestamps via Linear Interpolation
        </button>

        {outputSrt && (
          <div>
            <label className="block text-xs font-semibold uppercase text-signal mb-2">Synced Output</label>
            <textarea
              rows={6}
              readOnly
              value={outputSrt}
              className="w-full rounded-xl border border-signal/30 bg-console-950 p-3 text-xs font-mono text-console-100"
            />
          </div>
        )}
      </div>
    </main>
  );
}