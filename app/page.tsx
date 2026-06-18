import * as db from '@/lib/db';
import DashboardClient from '@/components/DashboardClient';
import type { Stats } from '@/types';

export default function HomePage() {
  const stats = db.getStats() as Stats;

  return <DashboardClient initialStats={stats} />;
}
