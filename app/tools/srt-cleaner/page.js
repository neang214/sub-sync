'use client';

import { useState, useRef } from 'react';
import { Upload, Download, Sparkles, FileText, CheckCircle } from 'lucide-react';

export default function SrtCleanerPage() {
  const [inputSrt, setInputSrt] = useState('');
  const [fileName, setFileName] = useState('');
  const [stripSDH, setStripSDH] = useState(true);
  const [stripHTML, setStripHTML] = useState(true);
  const [fixCase, setFixCase] = useState(false);
  const [cleanedSrt, setCleanedSrt] = useState('');
  const fileInputRef = useRef(null);

  // Handle File Upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setInputSrt(event.target.result);
      setCleanedSrt(''); // Reset previous output
    };
    reader.readAsText(file);
  };

  // Cleaning Logic
  const cleanSubtitles = () => {
    if (!inputSrt.trim()) return;
    let result = inputSrt;

    if (stripSDH) {
      // Strip [Music] and (Door slams)
      result = result.replace(/\[.*?\]|\(.*?\)/g, '');
    }

    if (stripHTML) {
      // Strip <i>, <b>, <font>
      result = result.replace(/<[^>]*>/g, '');
    }

    if (fixCase) {
      // Convert ALL-CAPS words (4+ chars) to Title Case
      result = result.replace(/([A-Z]{4,})/g, (match) => {
        return match.charAt(0) + match.slice(1).toLowerCase();
      });
    }

    // Clean up empty lines created by removals
    result = result.replace(/^\s*[\r\n]/gm, '');

    setCleanedSrt(result);
  };

  // Handle Download
  const handleDownload = () => {
    if (!cleanedSrt) return;
    const blob = new Blob([cleanedSrt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const downloadName = fileName ? `cleaned_${fileName}` : 'cleaned_subtitles.srt';

    const a = document.createElement('a');
    a.href = url;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          SRT Subtitle Cleaner & Tag Stripper
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300">
          Upload an SRT file or paste text to strip hearing-impaired captions like <code className="rounded bg-console-800 px-1 py-0.5 text-xs">[Music]</code>, remove HTML tags, and fix ALL-CAPS subtitles.
        </p>
      </header>

      <div className="rounded-2xl border border-console-800 bg-console-900/50 p-6 space-y-6 backdrop-blur-xl">
        
        {/* File Upload Area */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-console-700 bg-console-950/40 p-6 text-center cursor-pointer hover:border-signal/50 transition-colors"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".srt,.vtt,.txt" 
            className="hidden" 
          />
          <Upload className="mb-2 h-8 w-8 text-signal" />
          <p className="text-xs font-medium text-console-100">
            {fileName ? `Loaded: ${fileName}` : 'Click or drop your .srt file here to upload'}
          </p>
          <p className="mt-1 text-[11px] text-console-400">
            Or paste text directly into the area below
          </p>
        </div>

        {/* Text Input */}
        <div>
          <label className="block text-xs font-semibold uppercase text-console-400 mb-2">
            Subtitle Content
          </label>
          <textarea
            rows={6}
            value={inputSrt}
            onChange={(e) => setInputSrt(e.target.value)}
            placeholder="Paste .srt contents here..."
            className="w-full rounded-xl border border-console-800 bg-console-950 p-3 text-xs font-mono text-console-100 focus:border-signal focus:outline-none"
          />
        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-4 text-xs text-console-200">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={stripSDH} onChange={(e) => setStripSDH(e.target.checked)} />
            Strip SDH Captions <code className="rounded bg-console-800 px-1 text-console-300">[Music]</code>, <code className="rounded bg-console-800 px-1 text-console-300">(Laughter)</code>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={stripHTML} onChange={(e) => setStripHTML(e.target.checked)} />
            Strip HTML tags <code className="rounded bg-console-800 px-1 text-console-300">&lt;i&gt;</code>, <code className="rounded bg-console-800 px-1 text-console-300">&lt;b&gt;</code>, <code className="rounded bg-console-800 px-1 text-console-300">&lt;font&gt;</code>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={fixCase} onChange={(e) => setFixCase(e.target.checked)} />
            Convert ALL-CAPS to Sentence Case
          </label>
        </div>

        {/* Clean Action Button */}
        <button
          onClick={cleanSubtitles}
          disabled={!inputSrt.trim()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-signal py-3 text-xs font-bold text-console-950 hover:bg-signal/90 disabled:opacity-50 transition-colors"
        >
          <Sparkles size={15} />
          Clean SRT File Now
        </button>

        {/* Cleaned Output Area */}
        {cleanedSrt && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase text-signal">
                <CheckCircle size={14} />
                Cleaned Result
              </span>
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3 py-1.5 text-xs font-bold text-console-950 hover:bg-signal/90 transition-colors"
              >
                <Download size={13} />
                Download Cleaned .SRT
              </button>
            </div>
            <textarea
              rows={6}
              readOnly
              value={cleanedSrt}
              className="w-full rounded-xl border border-signal/30 bg-console-950 p-3 text-xs font-mono text-console-100"
            />
          </div>
        )}
      </div>
    </main>
  );
}