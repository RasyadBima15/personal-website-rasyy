import type { Metadata } from 'next';
import { Inter, Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { TelemetryDrawer } from '@/components/public/telemetry-drawer';
import Link from 'next/link';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['italic', 'normal'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rasyad Bimasatya — Backend & AI Engineer',
  description:
    'Personal portfolio of Rasyad Bimasatya. Specializing in High-Throughput Backends, LLM Evaluation Pipelines, RAG Architectures, and Asynchronous Systems.',
  keywords: [
    'Rasyad Bimasatya',
    'Backend Engineer',
    'AI Engineer',
    'Machine Learning',
    'FastAPI',
    'Next.js',
    'PostgreSQL',
    'LLM Systems',
    'RAG',
  ],
  authors: [{ name: 'Rasyad Bimasatya' }],
  openGraph: {
    title: 'Rasyad Bimasatya — Backend & AI Engineer',
    description: 'Specializing in High-Throughput Backends, LLM Evaluation Pipelines, and Distributed Systems.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${jakarta.variable} ${jetbrains.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-background text-brand-dark antialiased selection:bg-warm-amber/20 selection:text-brand-dark"
        suppressHydrationWarning
      >
        {/* Navigation Bar */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/60 transition-all">
          <div className="max-w-6xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
            <Link href="/" className="font-serif italic font-bold text-2xl tracking-tight text-brand-dark hover:opacity-80 transition">
              Rasyad.
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-brand-muted">
              <Link href="/#hero" className="hover:text-brand-dark transition">
                Home
              </Link>
              <Link href="/#competencies" className="hover:text-brand-dark transition">
                Services
              </Link>
              <Link href="/#projects" className="hover:text-brand-dark transition">
                Works
              </Link>
              <Link href="/#experience" className="hover:text-brand-dark transition">
                Experience
              </Link>
              <Link href="/#ai-matcher" className="hover:text-brand-dark transition">
                AI Matcher
              </Link>
              <Link href="/admin" className="hover:text-brand-dark transition">
                CMS
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <a
                href="mailto:rasyadbimasatya04@gmail.com"
                className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold hover:bg-neutral-800 transition shadow-sm"
              >
                Contact
              </a>
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main>{children}</main>

        {/* Footer */}
        <footer className="border-t border-border mt-20 py-12 bg-surface">
          <div className="max-w-6xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-brand-muted">
            <div className="flex items-center gap-2">
              <span className="font-serif italic font-bold text-base text-brand-dark">Rasyad.</span>
              <span>— Crafted with Next.js 14, Neon Postgres & Cloudflare R2</span>
            </div>

            <div className="flex items-center gap-6">
              <a
                href="https://github.com/rasyad"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-dark transition"
              >
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/rasyad"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-dark transition"
              >
                LinkedIn
              </a>
              <Link href="/api/v1/resume.json" className="hover:text-brand-dark transition">
                JSON-LD Resume
              </Link>
              <Link href="/admin" className="hover:text-brand-dark transition">
                Admin Panel
              </Link>
            </div>
          </div>
        </footer>

        {/* Diagnostic Telemetry Drawer */}
        <TelemetryDrawer />
      </body>
    </html>
  );
}
