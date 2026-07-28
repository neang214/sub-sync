'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Is my video or audio file uploaded to a server?',
    a: 'No. Every part of this tool — parsing the .srt file, decoding audio, rendering the waveform, and even extracting audio out of video files — runs inside your browser tab using the Web Audio API and a WebAssembly build of FFmpeg. Your files never leave your device, which also means there\'s no upload wait, no file-size limit imposed by a server, and no privacy risk from third-party storage.',
  },
  {
    q: 'Why did my subtitles go out of sync in the first place?',
    a: 'The most common cause is a frame-rate mismatch: subtitles authored for a 23.976fps release will drift when played against a 24fps or 25fps encode of the same content, since the timing math assumes a different number of frames per second of real time. Other causes include a different cut of the source (extra or missing intro/credits), or a different regional release with trimmed scenes.',
  },
  {
    q: 'What\'s the difference between a global offset and editing one line?',
    a: 'The quick offset buttons and custom millisecond field shift every subtitle in the file by the same amount — use this when the whole file is early or late by a constant amount. Editing a row directly in the table only changes that one cue, which is useful when just a handful of lines have drifted independently (for example, around an inserted advertisement break).',
  },
  {
    q: 'Which file formats are supported?',
    a: 'Subtitles: .srt. Audio: mp3, wav, ogg, aac, m4a, and flac play natively in the waveform. Video: mp4, mkv, mov, avi, webm, and m4v are supported by extracting the audio track locally before waveform rendering — this uses more processing power and may take a few seconds longer on large files.',
  },
  {
    q: 'Does this work on mobile?',
    a: 'Yes, the interface is fully responsive. Keep in mind that in-browser video audio extraction is processor-intensive, so it will run noticeably slower on phones than on a desktop — for large video files on mobile, extracting just the audio track first (if your device allows) will feel snappier.',
  },
];

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="divide-y divide-console-700 rounded-lg border border-console-700">
      {FAQS.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={item.q}>
            <button
              onClick={() => setOpenIndex(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-console-100 transition hover:bg-console-800/60"
            >
              {item.q}
              <ChevronDown
                size={16}
                className={`shrink-0 text-console-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-4 text-sm leading-relaxed text-console-300">{item.a}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
