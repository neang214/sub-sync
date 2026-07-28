import SrtToSpeech from '@/components/SrtToSpeech';

export const metadata = {
  title: 'SRT to MP3 — Convert Subtitles to Spoken Audio Free',
  description:
    'Turn .srt subtitle files into a narrated MP3 using free, in-browser AI voices. Choose a voice, preview it, and generate audio timed to your subtitles — no upload, no signup.',
};

export default function SrtToMp3Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          SRT to MP3 — AI Narration
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300 sm:text-base">
          Convert subtitle text into spoken audio. Pick a voice, preview it, and generate
          an MP3 where each line is timed to match its original subtitle timestamp — useful
          for audio descriptions, proofreading a script by ear, or accessibility narration.
        </p>
      </header>

      <SrtToSpeech />

      <article className="mt-16 space-y-4 border-t border-console-800 pt-10 text-sm leading-relaxed text-console-300">
        <h2 className="text-xl font-bold text-console-50">How this works, and why it's free</h2>
        <p>
          This tool uses Kokoro, an open-source, 82-million-parameter text-to-speech model
          that runs entirely inside your browser using WebAssembly (or WebGPU, when your
          browser supports it) — the same way the rest of this site keeps your files off
          any server. The first time you use it, your browser downloads the voice model
          directly from a public model registry; after that it's cached locally, so later
          visits are instant.
        </p>
        <p>
          Because there's no cloud API call per request, there's no per-character billing
          and no usage limit — generate as many lines as you want. The trade-off is a larger
          one-time download and generation that runs at your device's own processing speed
          rather than a data-center GPU, so very long subtitle files will take longer on
          older phones than on a desktop.
        </p>
        <h2 className="text-xl font-bold text-console-50">Choosing a voice</h2>
        <p>
          Use the preview button next to the voice dropdown to hear a short sample before
          committing to generating the full file — this avoids waiting through an entire
          narration only to find the voice isn't the fit you wanted. Voice options include
          a mix of American and British, male and female voices; quality and available
          accents depend on the underlying model and may expand in future updates.
        </p>
      </article>
    </main>
  );
}
