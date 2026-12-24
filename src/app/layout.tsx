import type { Metadata } from 'next';
import { Inter, Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { SiteNav } from '@/components/public/site-nav';
import { getExpertise } from '@/lib/content';
import { HideOnAdmin } from '@/components/hide-on-login';
import { getSiteLinks, isAiMatcherEnabled } from '@/lib/features';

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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const aiMatcherEnabled = await isAiMatcherEnabled();
  const expertise = await getExpertise();
  const { resumeUrl, githubUrl, linkedinUrl } = await getSiteLinks();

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
        <HideOnAdmin>
          <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/60 transition-all">
            <div className="max-w-6xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
              <Link href="/" className="font-serif italic font-bold text-2xl tracking-tight text-brand-dark hover:opacity-80 transition">
                <span className="sm:hidden">Rasyad</span>
                <span className="hidden sm:inline">Rasyad Bimasatya</span>
                <span className="text-warm-orange">.</span>
              </Link>

              <SiteNav showExpertise={expertise.cards.length > 0} aiMatcherEnabled={aiMatcherEnabled} />

              <div className="flex items-center gap-3 ml-auto lg:ml-0">
                <a
                  href="mailto:rasyadbimasatya04@gmail.com"
                  className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold hover:bg-neutral-800 transition shadow-sm"
                >
                  Contact
                </a>
              </div>
            </div>
          </header>
        </HideOnAdmin>

        {/* Main Body */}
        <main>{children}</main>

        {/* Footer */}
        <HideOnAdmin>
          <footer className="border-t border-border mt-8 py-12 bg-surface">
            <div className="max-w-6xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-brand-muted">
              <div className="flex items-center gap-2">
                <span>© {new Date().getFullYear()} Rasyad Bimasatya · Makassar, Indonesia</span>
              </div>

              <div className="flex items-center gap-6">
                <a href="mailto:rasyadbimasatya04@gmail.com" className="hover:text-brand-dark transition">
                  Email
                </a>
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-dark transition"
                  >
                    GitHub
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-dark transition"
                  >
                    LinkedIn
                  </a>
                )}
                {resumeUrl && (
                  <a href={resumeUrl} target="_blank" rel="noreferrer" className="hover:text-brand-dark transition">
                    CV (PDF)
                  </a>
                )}
              </div>
            </div>
          </footer>
        </HideOnAdmin>
      </body>
    </html>
  );
}
