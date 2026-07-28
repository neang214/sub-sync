import SyncWorkspace from '@/components/SyncWorkspace';

export const metadata = {
  title: '23.976 to 24 FPS Subtitle Converter — Fix Progressive Drift',
  description:
    'Correct SRT subtitles that drift further out of sync as the video plays. Scale timestamps between 23.976, 24, and 25 fps precisely, free and in your browser.',
};

export default function FpsConverterPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          FPS Drift Subtitle Converter
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300 sm:text-base">
          For progressive drift — subtitles that start in sync but fall further
          behind (or ahead) as the video plays. Rescale timestamps by the exact
          frame-rate ratio instead of guessing at a flat offset.
        </p>
      </header>

      <SyncWorkspace exportFormat="srt" showFlatOffset={false} showFpsPresets />

      <article className="mt-16 space-y-4 border-t border-console-800 pt-10 text-sm leading-relaxed text-console-300">
        <h2 className="text-xl font-bold text-console-50">
          Why 23.976fps subtitles drift against a 24fps release
        </h2>
        <p>
          23.976fps (the exact NTSC film rate, 24000/1001) is very slightly slower
          than a true 24fps encode — about a tenth of a percent. That's negligible
          for a single frame, but subtitle timecodes are written in real time, and
          real time accumulates: over a two-hour film, that tiny per-frame gap
          compounds into several seconds of drift by the end credits, even though
          the opening scene lined up perfectly.
        </p>
        <p>
          A flat millisecond offset can't fix this, because the error isn't
          constant — it grows the further into the file you get. The fix is to
          multiply every timestamp by the ratio of the target frame rate to the
          source frame rate, which is exactly what the presets above do:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong className="text-console-100">23.976 → 24 fps</strong> — subtitles
            were authored for film-rate video but you're playing a 24fps encode
          </li>
          <li>
            <strong className="text-console-100">24 → 23.976 fps</strong> — the
            reverse case
          </li>
          <li>
            <strong className="text-console-100">25 → 23.976 fps</strong> — common
            when subtitles come from a PAL/European broadcast source
          </li>
        </ul>
        <p>
          Upload your file, apply the preset matching your situation, and use the
          waveform to confirm sync holds near the end of the file as well as the
          beginning — that's the real test that the correct ratio was used.
        </p>
      </article>
    </main>
  );
}
