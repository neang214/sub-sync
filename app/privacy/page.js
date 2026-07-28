export const metadata = {
  title: 'Privacy Policy',
  description: 'How SubSync AI handles your data — in short, it doesn\'t, because everything runs locally in your browser.',
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-console-50">Privacy Policy</h1>
      <p className="mt-2 text-xs text-console-500">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-console-300">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Your files never leave your device</h2>
          <p>
            SubSync AI processes subtitle files, audio, and video entirely inside
            your web browser using JavaScript, the Web Audio API, and a
            WebAssembly build of FFmpeg. When you upload a .srt file or a media
            file, it is read directly into your browser's memory — it is never
            transmitted to our servers or any third-party server we control. We
            have no ability to see, store, or access the content of any file you
            process with this tool.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">What we do collect</h2>
          <p>
            Like most websites, our hosting provider and any analytics or
            advertising services we use may automatically collect standard
            technical information — such as IP address, browser type, device
            type, and pages visited — through server logs and cookies. This
            information is used in aggregate to understand site usage and is not
            linked to the content of any file you upload, since that content
            never reaches us in the first place.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Advertising</h2>
          <p>
            This site may display advertisements served by third-party ad
            networks (such as Google AdSense). These networks may use cookies or
            similar technologies to serve ads based on your prior visits to this
            or other websites. You can opt out of personalized advertising
            through your ad network's settings — for Google, via{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noreferrer"
              className="text-signal underline underline-offset-2"
            >
              Google Ads Settings
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Third-party resources</h2>
          <p>
            The FPS/video-extraction feature loads a WebAssembly FFmpeg core from
            a public CDN (unpkg.com) the first time you upload a video file. That
            request goes to the CDN, not to us, and is subject to the CDN
            provider's own privacy practices. Fonts are loaded from Google Fonts.
            No part of your uploaded subtitle or media file is included in either
            request.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Changes to this policy</h2>
          <p>
            We may update this policy from time to time. Changes will be posted
            on this page with an updated revision date.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Contact</h2>
          <p>
            Questions about this policy can be directed via the GitHub link in
            the site footer.
          </p>
        </section>
      </div>
    </main>
  );
}
