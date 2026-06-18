import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import ThemeSwitcher from '@/components/ThemeSwitcher';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});
const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'GlobalPad — instant shared notes',
  description:
    'Type a path, land in a shared note. No sign-up, real-time collaboration, drop files anyone can grab.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-body`}>
        <ThemeProvider>
          <header className="sticky top-0 z-50 px-4 sm:px-8 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-display font-bold text-lg tracking-tight">
                Global<span style={{ color: 'var(--accent)' }}>Pad</span>
              </span>
            </Link>
            <ThemeSwitcher />
          </header>
          <main>{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
