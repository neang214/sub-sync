# SubSync AI — SRT & Audio Subtitle Synchronizer

100% client-side subtitle sync tool. No backend, no uploads — everything
(SRT parsing, waveform rendering, video audio extraction) runs in the
visitor's browser via the Web Audio API and FFmpeg WebAssembly.

## Why this scales to high traffic on $0 server cost

`next build` with `output: 'export'` produces a folder of static
HTML/CSS/JS (see `out/` after building) — there is no Node.js server and
no serverless function on the request path. Every visit is a plain static
asset fetch, so it can sit behind any CDN (Cloudflare Pages, Netlify, GitHub
Pages, S3 + CloudFront) and scale horizontally for free. The only "backend"
work — audio decoding, waveform rendering, and video→audio extraction via
FFmpeg WASM — happens on the visitor's own device, so server load stays flat
no matter how many people use the tool concurrently.

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
```

## Production build (static export)

```bash
npm run build       # outputs to ./out
```

Deploy the contents of `./out` to any static host.

## Cross-origin isolation (optional, for faster video extraction)

FFmpeg WASM can use a faster multi-threaded core if the page is served with:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: credentialless
```

`public/_headers` already sets these for hosts that read that file
(Netlify, Cloudflare Pages). On other hosts, configure the equivalent in
your CDN/server config. The app works without these headers too — FFmpeg
falls back to a slightly slower single-threaded path automatically.

## Project structure

```
app/
  layout.js          Root layout, fonts, metadata
  page.js             Main single-page app (workspace + SEO content)
  globals.css         Tailwind + base styles
components/
  Header.jsx, Footer.jsx
  DropZone.jsx        Upload zone; routes video through FFmpeg extraction
  AudioWaveform.jsx    wavesurfer.js waveform + transport controls
  OffsetControls.jsx  Quick + custom millisecond offset shifting
  SubtitleTable.jsx   Editable per-line cue table
  FAQAccordion.jsx
utils/
  srtEngine.js        Pure SRT parse/shift/generate functions
  ffmpegExtractor.js  Lazy-loaded FFmpeg WASM audio extraction
```
