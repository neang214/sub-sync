'use client';

/**
 * components/Header.jsx
 *
 * Site header with a "Tools" dropdown linking to dedicated pSEO tool routes 
 * plus legal pages required for AdSense compliance.
 */

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AudioLines, ChevronDown, Menu, X } from 'lucide-react';

const TOOL_LINKS = [
  { href: '/tools/srt-shifter', label: 'SRT Time Shifter', desc: 'Flat offset correction' },
  { href: '/tools/fps-converter', label: 'FPS Drift Converter', desc: '23.976 ↔ 24 ↔ 25 fps' },
  { href: '/tools/two-anchor-sync', label: '2-Anchor Point Sync', desc: 'Sync first & last line' },
  { href: '/tools/srt-to-vtt', label: 'SRT to VTT Converter', desc: 'Format conversion' },
  { href: '/tools/srt-cleaner', label: 'SRT Cleaner', desc: 'Strip [Music] & HTML tags' },
  { href: '/tools/media-to-mp3', label: 'Media to MP3', desc: 'Extract audio via WASM' },
  { href: '/tools/srt-to-mp3', label: 'SRT to MP3', desc: 'AI voice narration' },
];

const LEGAL_LINKS = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms' },
];

export default function Header() {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close the desktop dropdown on outside click.
  useEffect(() => {
    function onClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setToolsOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-console-800 bg-console-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-signal/10 text-signal">
            <AudioLines size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-console-100">SubSync AI</p>
            <p className="text-[11px] text-console-400">Free client-side subtitle synchronizer</p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 text-sm text-console-300 sm:flex">
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              className="flex items-center gap-1 transition hover:text-console-100"
            >
              Tools
              <ChevronDown size={14} className={`transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>
            {toolsOpen && (
              <div className="absolute left-1/2 top-full mt-2 w-64 -translate-x-1/2 rounded-lg border border-console-700 bg-console-900 p-1.5 shadow-xl">
                {TOOL_LINKS.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    onClick={() => setToolsOpen(false)}
                    className="block rounded-md px-3 py-2 transition hover:bg-console-800"
                  >
                    <span className="block text-sm text-console-100">{tool.label}</span>
                    <span className="block text-xs text-console-400">{tool.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <a href="/#how-it-works" className="transition hover:text-console-100">
            How It Works
          </a>
          <Link href="/privacy" className="transition hover:text-console-100">
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition hover:text-console-100">
            Terms
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="text-console-300 sm:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile flattened menu */}
      {mobileOpen && (
        <nav className="border-t border-console-800 bg-console-950 px-4 py-3 text-sm sm:hidden">
          <p className="mb-1 mt-2 text-xs uppercase tracking-wide text-console-500">Tools</p>
          {TOOL_LINKS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-2 py-2 text-console-200 transition hover:bg-console-800"
            >
              {tool.label}
            </Link>
          ))}
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block rounded-md px-2 py-2 text-console-200 transition hover:bg-console-800"
          >
            How It Works
          </a>
          <div className="mt-2 border-t border-console-800 pt-2">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-2 py-2 text-console-300 transition hover:bg-console-800"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}