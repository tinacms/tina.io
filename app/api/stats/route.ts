import { NextResponse } from 'next/server';
import { getLiveStats } from 'utils/stats/getLiveStats';

// The figures cover a rolling 30 days, so an hour-old copy is as good as a
// fresh one. Next.js serves the cached response and rebuilds it in the
// background at most once an hour, so PostHog is queried once an hour, not on
// every page view.
export const revalidate = 3600;

export async function GET() {
  const stats = await getLiveStats();
  return NextResponse.json(stats);
}
