/**
 * utils/srtEngine.js
 *
 * Pure, dependency-free functions for working with .srt subtitle text.
 * Nothing here touches the DOM, network, or file system — it only ever
 * transforms strings and plain objects, so it's trivial to unit test and
 * safe to run entirely in-browser.
 *
 * SRT block shape (as text):
 *
 *   1
 *   00:01:23,456 --> 00:01:26,000
 *   Line one of the subtitle
 *   Line two of the subtitle
 *   (blank line separates cues)
 *
 * Parsed shape (as JSON we use throughout the app):
 *   { id: 1, startMs: 83456, endMs: 86000, text: "Line one...\nLine two..." }
 */

const TIMECODE_RE = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;
const CUE_TIME_LINE_RE =
  /(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/;

/**
 * Converts a single SRT timecode string ("00:01:23,456") to total milliseconds.
 * Accepts both comma and dot as the ms separator for leniency with
 * loosely-formatted files.
 */
export function timecodeToMs(timecode) {
  const match = TIMECODE_RE.exec(timecode.trim());
  if (!match) {
    throw new Error(`Invalid SRT timecode: "${timecode}"`);
  }
  const [, hh, mm, ss, ms] = match;
  return (
    parseInt(hh, 10) * 3_600_000 +
    parseInt(mm, 10) * 60_000 +
    parseInt(ss, 10) * 1_000 +
    parseInt(ms, 10)
  );
}

/**
 * Converts total milliseconds back into a valid SRT timecode string.
 * Negative values are clamped to 0 — subtitles can't start before the file does.
 */
export function msToTimecode(totalMs) {
  const clamped = Math.max(0, Math.round(totalMs));
  const hh = Math.floor(clamped / 3_600_000);
  const mm = Math.floor((clamped % 3_600_000) / 60_000);
  const ss = Math.floor((clamped % 60_000) / 1_000);
  const ms = clamped % 1_000;
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(hh)}:${pad(mm)}:${pad(ss)},${pad(ms, 3)}`;
}

/**
 * Parses raw .srt file text into an array of cue objects.
 * Tolerant of: Windows line endings, UTF-8 BOM, extra blank lines,
 * and missing/duplicate index numbers (re-numbers on output regardless).
 */
export function parseSRT(text) {
  if (!text || !text.trim()) return [];

  // Strip BOM and normalize line endings.
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();

  // Blocks are separated by one or more blank lines.
  const blocks = normalized.split(/\n\s*\n/);
  const cues = [];
  let autoId = 1;

  for (const block of blocks) {
    const lines = block.split('\n').filter((l) => l.length > 0 || l === '');
    if (lines.length === 0) continue;

    // Find the "-->" line — it may be the first line, or preceded by an index line.
    let timeLineIndex = lines.findIndex((l) => CUE_TIME_LINE_RE.test(l));
    if (timeLineIndex === -1) continue; // Not a valid cue block; skip.

    const timeMatch = CUE_TIME_LINE_RE.exec(lines[timeLineIndex]);
    const startMs = timecodeToMs(timeMatch[1]);
    const endMs = timecodeToMs(timeMatch[2]);
    const textLines = lines.slice(timeLineIndex + 1);
    const cueText = textLines.join('\n').trim();

    cues.push({
      id: autoId++,
      startMs,
      endMs,
      text: cueText,
    });
  }

  return cues;
}

/**
 * Returns a NEW array with every cue's startMs/endMs shifted by deltaMs.
 * Positive deltaMs delays subtitles (moves them later); negative advances them.
 * Never mutates the input array — callers can safely keep the original around
 * (e.g. for an "undo to original" action).
 */
export function shiftSRT(parsedSubs, deltaMs) {
  return parsedSubs.map((cue) => ({
    ...cue,
    startMs: Math.max(0, cue.startMs + deltaMs),
    endMs: Math.max(0, cue.endMs + deltaMs),
  }));
}

/**
 * Rebuilds a clean, spec-valid .srt text blob from parsed cues.
 * Cues are re-numbered sequentially (1, 2, 3…) regardless of their
 * original `id`, and re-sorted by startMs so manual edits that cross
 * over neighboring cues still export in the correct order.
 */
export function generateSRTText(parsedSubs) {
  const sorted = [...parsedSubs].sort((a, b) => a.startMs - b.startMs);
  return sorted
    .map((cue, i) => {
      const index = i + 1;
      const timeLine = `${msToTimecode(cue.startMs)} --> ${msToTimecode(cue.endMs)}`;
      return `${index}\n${timeLine}\n${cue.text}\n`;
    })
    .join('\n')
    .trim() + '\n';
}

/**
 * Common film/broadcast frame rates used for progressive-drift conversions.
 * 23.976 is expressed as the exact NTSC fraction (24000/1001) rather than
 * the rounded decimal, since using the rounded value compounds error over
 * a long file — the whole point of this feature is precision.
 */
export const FPS_23_976 = 24000 / 1001;
export const FPS_24 = 24;
export const FPS_25 = 25;

/**
 * Returns a NEW array with every cue's startMs/endMs multiplied by `ratio`.
 * Unlike shiftSRT (a flat +/- offset), this corrects PROGRESSIVE drift caused
 * by a frame-rate mismatch — error that grows the further into the file you
 * get, which a constant offset can't fix. ratio = targetFps / sourceFps.
 * Never mutates the input array.
 */
export function scaleSRT(parsedSubs, ratio) {
  return parsedSubs.map((cue) => ({
    ...cue,
    startMs: Math.max(0, Math.round(cue.startMs * ratio)),
    endMs: Math.max(0, Math.round(cue.endMs * ratio)),
  }));
}

/**
 * Converts total milliseconds into a WebVTT timecode ("00:01:23.456") —
 * identical to SRT's format except the fractional-second separator is a
 * dot instead of a comma.
 */
export function msToVttTimecode(totalMs) {
  return msToTimecode(totalMs).replace(',', '.');
}

/**
 * Rebuilds parsed cues as a spec-valid WebVTT text blob. Cues are sorted
 * and numbered the same way generateSRTText does, so switching export
 * format doesn't change ordering behavior.
 */
export function generateVTTText(parsedSubs) {
  const sorted = [...parsedSubs].sort((a, b) => a.startMs - b.startMs);
  const body = sorted
    .map((cue, i) => {
      const index = i + 1;
      const timeLine = `${msToVttTimecode(cue.startMs)} --> ${msToVttTimecode(cue.endMs)}`;
      return `${index}\n${timeLine}\n${cue.text}\n`;
    })
    .join('\n')
    .trim();
  return `WEBVTT\n\n${body}\n`;
}

/**
 * Validates a single cue and returns a list of human-readable warnings
 * (used by the preview table to flag problems without blocking export).
 */
export function validateCue(cue) {
  const warnings = [];
  if (cue.endMs <= cue.startMs) {
    warnings.push('End time is before or equal to start time');
  }
  if (!cue.text || !cue.text.trim()) {
    warnings.push('Empty subtitle text');
  }
  return warnings;
}
