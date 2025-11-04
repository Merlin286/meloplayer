
import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/providers/theme-provider';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});


export const metadata: Metadata = {
  title: 'MeloPlayer', // Updated App Name
  description: 'Listen to your favorite tunes.',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><path d=%22M25 87.5 C25 91.6421 21.6421 95 17.5 95 C13.3579 95 10 91.6421 10 87.5 C10 83.3579 13.3579 80 17.5 80 C21.6421 80 25 83.3579 25 87.5 Z M80 82.5 C80 86.6421 76.6421 90 72.5 90 C68.3579 90 65 86.6421 65 82.5 C65 78.3579 68.3579 75 72.5 75 C76.6421 75 80 78.3579 80 82.5 Z M25 87.5 L25 25 C25 25 30 20 80 10 L80 25 C80 25 75 30 25 40 L25 87.5 Z M80 25 L80 82.5%22 fill=%22%2329ABE2%22 stroke=%22%2329ABE2%22 stroke-width=%225%22></path></svg>',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark" /* Defaulting to dark theme */
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
