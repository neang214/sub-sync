/**
 * next.config.js
 *
 * `output: 'export'` produces a fully static site (out/) — no Node.js server,
 * no serverless functions. The result is a folder of HTML/JS/CSS that can be
 * dropped on any CDN (Cloudflare Pages, Netlify, GitHub Pages, S3+CloudFront)
 * and scale to arbitrary traffic for $0 in compute, since every request is a
 * static asset fetch. All subtitle/audio/video processing happens in the
 * visitor's own browser — the server never sees uploaded files.
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    // next/image's optimization API needs a server; disable it for static export.
    unoptimized: true,
  },
  // FFmpeg WASM's multi-threaded core benefits from cross-origin isolation
  // (COOP/COEP headers), but `headers()` is a no-op under `output: 'export'`
  // since there's no server to apply it at request time. The equivalent
  // headers are shipped instead via public/_headers (Netlify/Cloudflare
  // Pages) — set the matching config on whatever static host you deploy to.
  reactStrictMode: true,
};

module.exports = nextConfig;
