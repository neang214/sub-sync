'use client';

/**
 * components/SubtitleTable.jsx
 *
 * Displays parsed subtitle cues in a scrollable table. Start/end timecodes
 * and text are directly editable per-line, independent of the global offset
 * shifter — useful for fixing one or two cues that drift without disturbing
 * the rest. Clicking a row's timecode moves the waveform playhead there so
 * users can listen and compare.
 *
 * When `currentTimeMs` is supplied (driven by AudioWaveform's onTimeUpdate),
 * the row whose [startMs, endMs] window contains it is highlighted and
 * smoothly scrolled into view — lets you follow along during playback.
 */

import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Play } from 'lucide-react';
import { msToTimecode, timecodeToMs, validateCue } from '@/utils/srtEngine';

export default function SubtitleTable({ cues, onUpdateCue, onSeek, currentTimeMs }) {
  const scrollContainerRef = useRef(null);
  const rowRefs = useRef({});

  const activeCue =
    typeof currentTimeMs === 'number'
      ? cues.find((c) => currentTimeMs >= c.startMs && currentTimeMs <= c.endMs)
      : null;
  const activeCueId = activeCue?.id ?? null;

  // Auto-scroll the active row into view as playback moves through the file.
  useEffect(() => {
    if (activeCueId == null) return;
    const rowEl = rowRefs.current[activeCueId];
    if (rowEl) {
      rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeCueId]);

  if (!cues || cues.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-console-600 bg-console-900/50 p-8 text-center text-sm text-console-400">
        Parsed subtitles will appear here once you upload an .srt file
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-console-700">
      <div ref={scrollContainerRef} className="max-h-[420px] overflow-y-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-console-800 text-xs uppercase tracking-wide text-console-400">
            <tr>
              <th className="w-12 px-3 py-2 text-left">#</th>
              <th className="w-32 px-3 py-2 text-left">Start</th>
              <th className="w-32 px-3 py-2 text-left">End</th>
              <th className="px-3 py-2 text-left">Text</th>
            </tr>
          </thead>
          <tbody>
            {cues.map((cue) => (
              <CueRow
                key={cue.id}
                cue={cue}
                onUpdateCue={onUpdateCue}
                onSeek={onSeek}
                isActive={cue.id === activeCueId}
                rowRef={(el) => {
                  if (el) rowRefs.current[cue.id] = el;
                  else delete rowRefs.current[cue.id];
                }}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CueRow({ cue, onUpdateCue, onSeek, isActive, rowRef }) {
  const warnings = validateCue(cue);
  const [startDraft, setStartDraft] = useState(msToTimecode(cue.startMs));
  const [endDraft, setEndDraft] = useState(msToTimecode(cue.endMs));
  const [lastCueStartMs, setLastCueStartMs] = useState(cue.startMs);
  const [lastCueEndMs, setLastCueEndMs] = useState(cue.endMs);

  // Keep local drafts in sync when the cue changes externally (e.g. a global
  // offset shift or FPS scale was applied) rather than from this row's own input.
  if (cue.startMs !== lastCueStartMs) {
    setLastCueStartMs(cue.startMs);
    setStartDraft(msToTimecode(cue.startMs));
  }
  if (cue.endMs !== lastCueEndMs) {
    setLastCueEndMs(cue.endMs);
    setEndDraft(msToTimecode(cue.endMs));
  }

  const commitStart = () => {
    try {
      onUpdateCue(cue.id, { startMs: timecodeToMs(startDraft) });
    } catch {
      setStartDraft(msToTimecode(cue.startMs)); // revert on invalid input
    }
  };

  const commitEnd = () => {
    try {
      onUpdateCue(cue.id, { endMs: timecodeToMs(endDraft) });
    } catch {
      setEndDraft(msToTimecode(cue.endMs));
    }
  };

  return (
    <tr
      ref={rowRef}
      className={`border-t border-console-800 transition-colors ${
        isActive
          ? 'bg-signal/10 ring-1 ring-inset ring-signal/40'
          : warnings.length
          ? 'bg-red-950/20'
          : ''
      } hover:bg-console-800/60`}
    >
      <td className="px-3 py-2 align-top text-console-500">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSeek(cue.startMs)}
            aria-label={`Jump to cue ${cue.id}`}
            className={`rounded p-0.5 ${isActive ? 'text-signal' : 'text-console-500 hover:text-signal'}`}
          >
            <Play size={11} fill="currentColor" />
          </button>
          {cue.id}
        </div>
        {warnings.length > 0 && (
          <span title={warnings.join('; ')}>
            <AlertTriangle size={12} className="mt-1 text-amber-500" />
          </span>
        )}
      </td>
      <td className="px-3 py-2 align-top">
        <input
          data-cue-field={`start-${cue.id}`}
          value={startDraft}
          onChange={(e) => setStartDraft(e.target.value)}
          onBlur={commitStart}
          onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          className="w-28 rounded border border-transparent bg-transparent px-1.5 py-1 font-mono text-xs text-tape focus:border-console-500 focus:bg-console-800 focus:outline-none"
        />
      </td>
      <td className="px-3 py-2 align-top">
        <input
          data-cue-field={`end-${cue.id}`}
          value={endDraft}
          onChange={(e) => setEndDraft(e.target.value)}
          onBlur={commitEnd}
          onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          className="w-28 rounded border border-transparent bg-transparent px-1.5 py-1 font-mono text-xs text-signal focus:border-console-500 focus:bg-console-800 focus:outline-none"
        />
      </td>
      <td className="px-3 py-2 align-top">
        <textarea
          value={cue.text}
          onChange={(e) => onUpdateCue(cue.id, { text: e.target.value })}
          rows={Math.max(1, cue.text.split('\n').length)}
          className="w-full resize-none rounded border border-transparent bg-transparent px-1.5 py-1 text-console-100 focus:border-console-500 focus:bg-console-800 focus:outline-none"
        />
      </td>
    </tr>
  );
}
