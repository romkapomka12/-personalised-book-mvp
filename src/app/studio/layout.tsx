import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Студія — Yours in Story',
  description: 'Локальна демонстраційна студія персоналізованих книг.', robots: { index: false, follow: false } };
export default function StudioLayout({ children }: { children: React.ReactNode }) { return children; }
