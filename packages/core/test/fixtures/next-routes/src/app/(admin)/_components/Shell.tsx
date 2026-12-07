'use client';
// The admin's shell, the only place the design system's stylesheet is loaded.
import '@/system/tokens.css';

export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="shell">{children}</div>;
}
