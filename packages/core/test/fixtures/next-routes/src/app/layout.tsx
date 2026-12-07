// The public site's root layout: its own stylesheet, and none of the design system's.
import type { Metadata } from 'next';
import '@/styles/site.scss';

export const metadata: Metadata = { title: 'Blog' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
