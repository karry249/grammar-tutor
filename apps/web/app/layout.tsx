import './globals.css';
import { ReactNode } from 'react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b bg-white">
          <div className="mx-auto max-w-5xl p-4 flex items-center justify-between">
            <h1 className="font-bold">Grammar Tutor</h1>
            <nav className="space-x-4 text-sm">
              <a href="/learn">Learn</a>
              <a href="/practice">Practice</a>
              <a href="/levels">Levels</a>
              <a href="/cms">CMS</a>
              <a href="/auth">Account</a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl p-4">{children}</main>
      </body>
    </html>
  );
}
