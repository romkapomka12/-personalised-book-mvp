import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { isStudioEnabled } from '@/server/studio-visibility';
import { StudioApp } from '@/features/studio/studio-app';

export const dynamic = 'force-dynamic';
export default async function StudioPage() {
  await connection();
  if (!isStudioEnabled()) notFound();
  return <StudioApp />;
}
