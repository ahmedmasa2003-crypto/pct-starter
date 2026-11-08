import type { TFunction } from 'i18next';

import type { TrackerStatus } from '@/mock/types';

// How far along a tracked certification is, from 0 to 100.
// Completed (proof approved) always counts as 100%, even if the student sent
// proof without ticking topics — they hold the certificate, so they are done.
// Otherwise it is the share of study topics ticked.
export function trackerPercent(status: TrackerStatus, topicsDone: number, topicsTotal: number): number {
  if (status === 'completed') return 100;
  if (topicsTotal === 0) return 0;
  return Math.round((topicsDone / topicsTotal) * 100);
}

// e.g. "In progress · 50%" — used everywhere a tracker status is shown, so
// every screen shows the same thing.
export function statusWithPercent(
  t: TFunction,
  status: TrackerStatus,
  topicsDone: number,
  topicsTotal: number,
): string {
  return t('status.withPercent', {
    status: t(`status.${status}`),
    percent: trackerPercent(status, topicsDone, topicsTotal),
  });
}
