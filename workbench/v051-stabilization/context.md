# Context

Minimal stack: Next.js, Vercel, Supabase, GitHub. No VPS/Python/Redis/paid CI. PR #1 merged at 7c128a117ad876b157642d92a4dd709b30bacac2; tested app head 4efd7c64de1cf728b246e0a48a0a141b80bbaa34. Local docs commit 1d5f184 depended on previously local 6489fa0/a607770; all three safely cherry-picked from origin/main into fix/v0.5.1-stabilization.

Hosted test already proved actual inbox receipt; do not resend. Old code discarded exception details, so historical timeout is not proven. All hosted migrations/settings changes need a separate exact approval. Preserve yis_ops/cron, main, GitHub Pages and all data. Public intake stays false. Story Engine with Mock Provider begins after stabilization; no implementation in this sprint.
