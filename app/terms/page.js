export const metadata = {
  title: 'Terms of Service',
  description: 'Terms of use for SubSync AI, a free browser-based subtitle synchronization tool.',
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-console-50">Terms of Service</h1>
      <p className="mt-2 text-xs text-console-500">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-console-300">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Acceptance of terms</h2>
          <p>
            By using SubSync AI ("the Service"), you agree to these Terms of
            Service. If you do not agree, please do not use the Service.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Description of service</h2>
          <p>
            SubSync AI is a free, browser-based tool for viewing, editing,
            time-shifting, frame-rate-correcting, and format-converting subtitle
            files (.srt/.vtt) against an audio or video waveform. All processing
            occurs locally within your browser; no file processing happens on our
            servers.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Your responsibilities</h2>
          <p>
            You are solely responsible for ensuring you have the legal right to
            upload, modify, and use any subtitle, audio, or video file you
            process with the Service. The Service is intended for lawful personal
            use, such as correcting subtitle timing for content you own or are
            otherwise authorized to modify.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">No warranty</h2>
          <p>
            The Service is provided "as is" and "as available," without warranty
            of any kind, express or implied. We do not guarantee that the Service
            will be uninterrupted, error-free, or produce a correctly synced
            output file in every case — always review the result before relying
            on it.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Limitation of liability</h2>
          <p>
            To the fullest extent permitted by law, we are not liable for any
            indirect, incidental, or consequential damages arising from your use
            of, or inability to use, the Service.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Advertising</h2>
          <p>
            The Service may display third-party advertisements. We are not
            responsible for the content of those advertisements or for any
            products or services offered through them.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-console-100">Changes to these terms</h2>
          <p>
            We may update these terms from time to time. Continued use of the
            Service after changes are posted constitutes acceptance of the
            updated terms.
          </p>
        </section>
      </div>
    </main>
  );
}
