import type { DailyResetBucket } from './types';
import { todayISO } from './dates';

/** Merge rows that share the same calendar date and sort ascending by date */
export function mergeDailyBuckets(buckets: DailyResetBucket[]): DailyResetBucket[] {
	const map = new Map<string, number>();
	for (const b of buckets) {
		map.set(b.date, (map.get(b.date) ?? 0) + b.count);
	}
	return [...map.entries()]
		.map(([date, count]) => ({ date, count }))
		.sort((a, b) => a.date.localeCompare(b.date));
}

/** Append one reset for today (same calendar day increments count). */
export function bumpTodayResetDailyLog(log: DailyResetBucket[]): DailyResetBucket[] {
	const merged = mergeDailyBuckets(log);
	const map = new Map(merged.map((b) => [b.date, b.count] as const));
	const t = todayISO();
	map.set(t, (map.get(t) ?? 0) + 1);
	return [...map.entries()]
		.map(([date, count]) => ({ date, count }))
		.sort((a, b) => a.date.localeCompare(b.date));
}
