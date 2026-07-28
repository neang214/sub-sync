import { Sparkles } from 'lucide-react';
import SyncWorkspace from '@/components/SyncWorkspace';
import FAQAccordion from '@/components/FAQAccordion';

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* ---------- Hero ---------- */}
      <section className="mb-10 text-center">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-console-700 bg-console-900 px-3 py-1 text-xs text-console-300">
          <Sparkles size={12} className="text-signal" />
          100% client-side — nothing ever leaves your browser
        </span>
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          Fix out-of-sync subtitles by ear, not by guesswork
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300 sm:text-base">
          Drop in your .srt file and the matching audio or video, line the waveform
          up with the dialogue, and export a perfectly synced file — free, private,
          and instant.
        </p>
      </section>

      {/* ---------- Workspace ---------- */}
      <section id="workspace">
        <SyncWorkspace exportFormat="srt" showFlatOffset showFpsPresets />
      </section>

      {/* ---------- Ad Placement ---------- */}
      <div className="my-8 flex min-h-[90px] items-center justify-center rounded-lg border border-dashed border-console-700 text-xs text-console-500">
        Ad Placement Space
      </div>

      {/* ---------- SEO / Content Section ---------- */}
      <section id="how-it-works" className="mt-16 space-y-10 border-t border-console-800 pt-10">
        <article>
          <h2 className="text-xl font-bold text-console-50">
            How to Fix Subtitle Timing Delays Online
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-console-300">
            Fixing a subtitle delay comes down to answering one question: is the
            whole file offset by a constant amount, or does the drift change over
            the course of the video? Start by loading your .srt file and the
            matching audio or video into the workspace above — the waveform will
            render instantly, letting you see (and hear) exactly where dialogue
            begins relative to where each subtitle currently starts.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-console-300">
            If the first line is early or late by roughly the same amount as the
            last line, you're dealing with a constant offset — the{' '}
            <a href="/tools/srt-shifter" className="text-signal underline underline-offset-2">
              SRT Time Shifter
            </a>{' '}
            handles this with quick +500ms/-500ms buttons or an exact millisecond
            field. If instead the drift grows or shrinks as the video plays, it's
            usually a frame-rate mismatch rather than a simple offset — see the{' '}
            <a href="/tools/fps-converter" className="text-signal underline underline-offset-2">
              FPS Drift Converter
            </a>{' '}
            below. For a handful of stray lines that don't follow the rest of the
            file, edit that row directly in the preview table instead of touching
            the global offset.
          </p>
        </article>

        <article>
          <h2 className="text-xl font-bold text-console-50">
            Why SRT Subtitles Get Out of Sync (23.976 FPS vs 24 FPS)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-console-300">
            Subtitle timecodes are written in real time — hours, minutes, seconds,
            milliseconds — but they're almost always authored against a specific
            video frame rate. A release encoded at 23.976 frames per second (the
            common "film" rate, technically 24000/1001) runs about 0.1% slower
            than a true 24fps encode. Over a 90-minute film, that tiny per-frame
            difference compounds into several seconds of accumulated drift by the
            closing credits, even though the subtitles matched perfectly at the
            opening scene.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-console-300">
            The same math applies to the PAL/NTSC-adjacent pairs like 25fps versus
            23.976fps, which is why subtitles ripped from a European broadcast
            often drift badly against a North American streaming release of the
            same title. A constant millisecond shift can mask a small frame-rate
            mismatch over a short clip, but for a full-length file the reliable
            fix is to rescale the timecodes proportionally by the true frame-rate
            ratio rather than by a flat offset — that's exactly what the ratio
            presets in the workspace above do.
          </p>
        </article>

        <article id="privacy-faq">
          <h2 className="text-xl font-bold text-console-50">Frequently Asked Questions</h2>
          <div className="mt-4">
            <FAQAccordion />
          </div>
        </article>
      </section>
    </main>
  );
}
