'use client';

import { useState, useRef } from 'react';
import { Upload, Music, Loader2, Download, CheckCircle, FileAudio } from 'lucide-react';
import Link from 'next/link';

export default function MediaToMp3Page() {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [convertedUrl, setConvertedUrl] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setConvertedUrl(null);
    }
  };

  const convertToMp3 = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress('Loading WebAssembly FFmpeg...');

    try {
      const { FFmpeg } = await import('@ffmpeg/ffmpeg');
      const { fetchFile, toBlobURL } = await import('@ffmpeg/util');

      const ffmpeg = new FFmpeg();
      
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      ffmpeg.on('log', ({ message }) => {
        if (message.includes('time=')) {
          setProgress(`Processing: ${message}`);
        }
      });

      setProgress('Writing file into in-memory filesystem...');
      const inputName = `input_${Date.now()}.${file.name.split('.').pop()}`;
      await ffmpeg.writeFile(inputName, await fetchFile(file));

      setProgress('Converting video/audio to MP3 (192kbps)...');
      await ffmpeg.exec(['-i', inputName, '-vn', '-acodec', 'libmp3lame', '-b:a', '192k', 'output.mp3']);

      setProgress('Finalizing MP3 output...');
      const data = await ffmpeg.readFile('output.mp3');
      const blob = new Blob([data.buffer], { type: 'audio/mp3' });
      const url = URL.createObjectURL(blob);

      setConvertedUrl(url);
    } catch (err) {
      console.error(err);
      alert('Error converting file. Please ensure it is a valid video/audio file.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-console-50 sm:text-4xl">
          Convert Video or Audio to MP3 Online
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-console-300">
          Extract MP3 audio from MP4, MKV, WEBM, WAV, M4A, or AAC files locally in your browser using WebAssembly. Private, fast, and free.
        </p>
      </header>

      <div className="rounded-2xl border border-console-800 bg-console-900/50 p-6 sm:p-8 backdrop-blur-xl">
        {/* Drop Zone */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-console-700 bg-console-950/40 p-8 text-center cursor-pointer hover:border-signal/50 transition-colors"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="video/*,audio/*" 
            className="hidden" 
          />
          <FileAudio className="mb-3 h-10 w-10 text-signal" />
          <p className="text-sm font-medium text-console-100">
            {file ? file.name : 'Click or drop any Video / Audio file here'}
          </p>
          <p className="mt-1 text-xs text-console-400">
            Supports MP4, MKV, MOV, WEBM, WAV, M4A, FLAC, AAC (Up to 2GB)
          </p>
        </div>

        {/* Action Controls */}
        {file && !convertedUrl && (
          <div className="mt-6 flex flex-col items-center">
            <button
              onClick={convertToMp3}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-signal px-6 py-3 text-sm font-bold text-console-950 transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting MP3...
                </>
              ) : (
                <>
                  <Music className="h-4 w-4" />
                  Convert to MP3 Now
                </>
              )}
            </button>
            {progress && <p className="mt-3 text-xs text-console-400 font-mono">{progress}</p>}
          </div>
        )}

        {/* Output & Download */}
        {convertedUrl && (
          <div className="mt-6 rounded-xl border border-signal/30 bg-signal/10 p-5 text-center">
            <div className="flex items-center justify-center gap-2 text-signal font-semibold mb-3">
              <CheckCircle size={18} />
              <span>Conversion Complete!</span>
            </div>
            <a
              href={convertedUrl}
              download={`${file.name.replace(/\.[^/.]+$/, '')}.mp3`}
              className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-2.5 text-xs font-bold text-console-950 hover:bg-signal/90"
            >
              <Download size={14} />
              Download MP3 File
            </a>
          </div>
        )}
      </div>

      <article className="mt-16 space-y-4 border-t border-console-800 pt-10 text-sm leading-relaxed text-console-300">
        <h2 className="text-xl font-bold text-console-50">Why extract audio directly in the browser?</h2>
        <p>
          Most video editing and subtitle waveform tools perform much smoother when reading compressed audio files like MP3 rather than decoding heavy video containers (like 4K MKV or MP4) in real time.
        </p>
        <p>
          By running WebAssembly FFmpeg on your own device, your video and audio data never gets uploaded to an external server. That means instant processing speeds, zero privacy risks, and no file size upload limits.
        </p>
      </article>
    </main>
  );
}