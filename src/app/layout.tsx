import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIETE.com — Research Paper Progress Monitor',
  description:
    'Track research papers from No Submission through liquidation, dissemination, utilization, and SieteSuri archiving.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f6f7fb] text-[#181b34] antialiased">
        {children}
      </body>
    </html>
  );
}
