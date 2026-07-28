'use client';

/**
 * components/SyncWorkspace.jsx
 *
 * The actual sync tool — upload, waveform, offset/FPS controls, editable
 * table, export. Extracted from app/page.js so the dedicated /tools/*
 * routes can each mount a focused variant (e.g. flat-shift only, or
 * FPS-only) without duplicating state/handler logic three times.
 *
 * Props:
 *  - exportFormat: 'srt' | 'vtt' — which file format the download button produces
 *  - showFlatOffset / showFpsPresets: control which OffsetControls sections render
 */

import { useCallback, useState } from 'react';
import { Download } from 'lucide-react';
import DropZone from '@/components/DropZone';
import AudioWaveform from '@/components/AudioWaveform';
import OffsetControls from '@/components/OffsetControls';
import SubtitleTable from '@/components/SubtitleTable';
import { generateSRTText, generateVTTText, shiftSRT, scaleSRT } from '@/utils/srtEngine';

export default function SyncWorkspace({
  exportFormat = 'srt',
  showFlatOffset = true,
  showFpsPresets = true,
}) {
  const [cues, setCues] = useState([]);
  const [srtFileName, setSrtFileName] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [mediaFileName, setMediaFileName] = useState('');
  const [totalOffsetMs, setTotalOffsetMs] = useState(0);
  const [cumulativeScale, setCumulativeScale] = useState(1);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [seekToMs, setSeekToMs] = useState(0);

  const handleSrtLoaded = useCallback((parsedCues, fileName) => {
    setCues(parsedCues);
    setSrtFileName(fileName);
    setTotalOffsetMs(0);
    setCumulativeScale(1);
  }, []);

  const handleAudioLoaded = useCallback((blob, fileName) => {
    setAudioBlob(blob);
    setMediaFileName(fileName);
  }, []);

  const handleGlobalShift = useCallback((deltaMs) => {
    setCues((prev) => shiftSRT(prev, deltaMs));
    setTotalOffsetMs((prev) => prev + deltaMs);
  }, []);

  const handleFpsScale = useCallback((ratio) => {
    setCues((prev) => scaleSRT(prev, ratio));
    setCumulativeScale((prev) => prev * ratio);
  }, []);

  const handleUpdateCue = useCallback((id, patch) => {
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const handleDownload = useCallback(() => {
    if (cues.length === 0) return;
    const isVtt = exportFormat === 'vtt';
    const text = isVtt ? generateVTTText(cues) : generateSRTText(cues);
    const blob = new Blob([text], {
      type: isVtt ? 'text/vtt;charset=utf-8' : 'text/srt;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const baseName = srtFileName ? srtFileName.replace(/\.srt$/i, '') : 'subtitles';
    const suffix = isVtt ? '' : '-synced';
    const ext = isVtt ? 'vtt' : 'srt';
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}${suffix}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [cues, srtFileName, exportFormat]);

  return (
    <div className="grid gap-4">
      <DropZone
        onSrtLoaded={handleSrtLoaded}
        onAudioLoaded={handleAudioLoaded}
        srtFileName={srtFileName}
        mediaFileName={mediaFileName}
      />

      <OffsetControls
        onShift={handleGlobalShift}
        onScale={handleFpsScale}
        disabled={cues.length === 0}
        totalOffsetMs={totalOffsetMs}
        cumulativeScale={cumulativeScale}
        showFlatOffset={showFlatOffset}
        showFpsPresets={showFpsPresets}
      />

      <AudioWaveform audioBlob={audioBlob} onTimeUpdate={setCurrentTimeMs} seekToMs={seekToMs} />

      <div>
        <h3 className="mb-2 text-sm font-semibold text-console-100">
          Subtitle Preview{' '}
          {cues.length > 0 && (
            <span className="font-normal text-console-400">({cues.length} lines)</span>
          )}
        </h3>
        <SubtitleTable
          cues={cues}
          onUpdateCue={handleUpdateCue}
          onSeek={setSeekToMs}
          currentTimeMs={currentTimeMs}
        />
      </div>

      <button
        onClick={handleDownload}
        disabled={cues.length === 0}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-signal px-6 py-3 text-sm font-semibold text-console-950 transition hover:bg-signal-dim disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:self-start"
      >
        <Download size={16} />
        Download {exportFormat === 'vtt' ? 'Converted VTT' : 'Synced SRT'} File
      </button>

      {/* Floating shortcut so long subtitle files (which push the inline
          button far down the page) don't require scrolling to download. */}
      {cues.length > 0 && (
        <button
          onClick={handleDownload}
          aria-label="Download file"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-semibold text-console-950 shadow-lg shadow-black/30 transition hover:bg-signal-dim sm:bottom-6 sm:right-6"
        >
          <Download size={16} />
          <span className="hidden sm:inline">
            Download {exportFormat === 'vtt' ? 'VTT' : 'SRT'}
          </span>
        </button>
      )}
    </div>
  );
}