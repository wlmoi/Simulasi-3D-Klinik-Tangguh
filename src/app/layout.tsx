import type { Metadata } from 'next';
import './globals.css';
import { OFFICIAL_PROJECT_TITLE, INSTITUTION_NAME } from '@/data/translations';

export const metadata: Metadata = {
  title: OFFICIAL_PROJECT_TITLE,
  description: `${OFFICIAL_PROJECT_TITLE} · ${INSTITUTION_NAME}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans antialiased bg-[#0B1724] text-[#F8FAFC] overflow-hidden">
        {children}
      </body>
    </html>
  );
}
