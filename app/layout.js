import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: {
    default: 'SubSync AI — Free Client-Side Subtitle Synchronizer',
    template: '%s | SubSync AI',
  },
  description:
    'Fix out-of-sync .srt subtitles by ear using an interactive waveform. Shift timecodes, edit lines, and export — 100% in your browser, nothing uploaded.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0d0f',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-console-950 bg-grain font-sans text-console-100 antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
