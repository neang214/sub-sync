import SyncWorkspace from '@/components/SyncWorkspace';

export const metadata = {
  title: 'Convert SRT to VTT Online — Free & Instant',
  description:
    'Convert .srt subtitle files to WebVTT (.vtt) format instantly in your browser. No upload, no signup — optionally nudge timing before exporting.',
};

export default function SrtToVttPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          SRT to VTT Converter
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300 sm:text-base">
          Upload an .srt file to convert it to WebVTT format, used by HTML5{' '}
          <code className="rounded bg-console-800 px-1 py-0.5 text-xs">&lt;track&gt;</code>{' '}
          elements and most web video players. Nudge timing first if needed, then
          download the .vtt file.
        </p>
      </header>

      <SyncWorkspace exportFormat="vtt" showFlatOffset showFpsPresets={false} />

      <article className="mt-16 space-y-4 border-t border-console-800 pt-10 text-sm leading-relaxed text-console-300">
        <h2 className="text-xl font-bold text-console-50">SRT vs VTT: what's different</h2>
        <p>
          SRT (SubRip) and WebVTT are structurally almost identical — both list
          numbered cues with a start and end timestamp followed by the subtitle
          text. The practical differences are a{' '}
          <code className="rounded bg-console-800 px-1 py-0.5 text-xs">WEBVTT</code>{' '}
          header line required at the top of the file, and timestamps that use a
          period instead of a comma before the milliseconds (
          <code className="rounded bg-console-800 px-1 py-0.5 text-xs">00:01:23.456</code>{' '}
          instead of{' '}
          <code className="rounded bg-console-800 px-1 py-0.5 text-xs">00:01:23,456</code>
          ). VTT also supports additional styling and positioning cues that most
          basic players ignore.
        </p>
        <p>
          Browsers require VTT (not SRT) for native{' '}
          <code className="rounded bg-console-800 px-1 py-0.5 text-xs">&lt;track&gt;</code>{' '}
          captions on HTML5 video, so this conversion is the usual first step
          before embedding subtitles on a website. If your subtitles also need a
          timing fix, apply that here before downloading rather than converting
          and re-syncing separately.
        </p>
      </article>
    </main>
  );
}
