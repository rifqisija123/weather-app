import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import Sidebar from '@/components/Sidebar';
import ThemeToggle from '@/components/ThemeToggle';

export const metadata: Metadata = {
  title: 'WeatherApp - Interactive Weather Dashboard',
  description:
    'Get real-time weather forecasts, air quality, UV index, and more for any city worldwide.',
  keywords: ['weather', 'forecast', 'dashboard', 'temperature', 'climate'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark font-display min-h-screen flex overflow-x-hidden">
        <ThemeProvider>
          <Sidebar />
          <main className="flex-1 flex flex-col min-h-screen min-w-0 overflow-y-auto">
            {children}
          </main>
          <ThemeToggle />
        </ThemeProvider>
      </body>
    </html>
  );
}
