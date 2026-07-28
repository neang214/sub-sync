import SyncWorkspace from '@/components/SyncWorkspace';

export const metadata = {
  title: 'SRT Subtitle Time Shifter — Fix Delay Online Free',
  description:
    'Shift .srt subtitle timestamps forward or backward by an exact millisecond amount. Free, private, browser-based — no upload, no signup.',
};

export default function SrtShifterPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          SRT Subtitle Time Shifter
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300 sm:text-base">
          For a constant delay — every line early or late by the same amount.
          Nudge with quick +/- buttons or type an exact millisecond value, preview
          against the waveform, and download the corrected file.
        </p>
      </header>

      <SyncWorkspace exportFormat="srt" showFlatOffset showFpsPresets={false} />

      <article className="mt-16 space-y-4 border-t border-console-800 pt-10 text-sm leading-relaxed text-console-300">
        <h2 className="text-xl font-bold text-console-50">When to use a flat time shift</h2>
        <p>
          A flat shift is the right fix when the gap between your subtitles and the
          dialogue stays the same size from the first line to the last — for
          example, if the video has a few extra seconds of studio logo or intro
          before the film actually starts. Load your .srt file and the matching
          audio or video above, listen to where the first line of dialogue
          actually begins, and apply the difference as a single offset.
        </p>
        <p>
          If instead the gap keeps growing the further into the file you get, a
          flat shift won't fully fix it — that pattern points to a frame-rate
          mismatch instead, which the{' '}
          <a href="/tools/fps-converter" className="text-signal underline underline-offset-2">
            FPS Drift Converter
          </a>{' '}
          is built for.
        </p>
      </article>
    </main>
  );
}
