import Link from 'next/link';
import { Github } from 'lucide-react';

const TOOL_LINKS = [
  { href: '/tools/srt-shifter', label: 'SRT Time Shifter' },
  { href: '/tools/fps-converter', label: 'FPS Drift Converter' },
  { href: '/tools/two-anchor-sync', label: '2-Anchor Sync' },
  { href: '/tools/srt-to-vtt', label: 'SRT to VTT' },
  { href: '/tools/srt-cleaner', label: 'SRT Cleaner' },
  { href: '/tools/media-to-mp3', label: 'Media to MP3' },
  { href: '/tools/srt-to-mp3', label: 'SRT to MP3' },
];

export default function Footer() {
  return (
    <footer className="border-t border-console-800">
      <div className="mx-auto max-w-6xl px-4 py-8 text-xs text-console-400 sm:px-6">
        <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2">
          {TOOL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-console-200">
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} SubSync AI. All processing happens in your browser.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition hover:text-console-200">Privacy Policy</Link>
            <Link href="/terms" className="transition hover:text-console-200">Terms</Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 transition hover:text-console-200"
            >
              <Github size={14} /> GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}