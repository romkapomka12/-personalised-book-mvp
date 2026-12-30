import { studioUk } from '@/content/studio/uk';
import type { DraftInput } from '../state/draft-input';

export function SamplePortrait({ styleId }: { styleId: DraftInput['styleId'] }) {
  const palettes = { warm: ['#e8d7ac', '#7b634b'], forest: ['#c9d7bd', '#285548'], terracotta: ['#eac9b9', '#a45036'] };
  const [paper, accent] = palettes[styleId];
  return <svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label={studioUk.sample}>
    <rect width="120" height="120" rx="12" fill={paper} />
    <path d="M20 120V104C20 72 100 72 100 104V120" fill={accent} />
    <ellipse cx="60" cy="49" rx="27" ry="32" fill="#f3d6b6" />
    <path d="M31 48C24 4 96 2 89 48L73 28L52 38Z" fill="#65503f" />
    <circle cx="50" cy="49" r="2" fill="#233d34" /><circle cx="70" cy="49" r="2" fill="#233d34" />
    <path d="M51 64Q60 71 69 64" fill="none" stroke="#8b452d" strokeWidth="2" />
  </svg>;
}
