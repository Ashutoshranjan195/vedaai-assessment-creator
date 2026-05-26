import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'VedaAI – Assessment Creator',
  description: 'Generate exam-ready question papers with AI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="no-print border-b border-slate-200 bg-white">
            <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
              <a href="/" className="text-xl font-semibold text-veda-700">
                VedaAI
              </a>
              <nav className="text-sm text-slate-600 flex gap-4">
                <a href="/" className="hover:text-veda-600">Dashboard</a>
                <a href="/assignments/new" className="hover:text-veda-600">
                  New assignment
                </a>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
