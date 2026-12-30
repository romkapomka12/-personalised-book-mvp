import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Yours in Story — персоналізовані дитячі книги',
  description: 'Персоналізована пригода для дітей 3–8 років українською або англійською мовою.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uk"><body>{children}</body></html>;
}
