import type { Person } from './types';

/** Latest calendar day from reset history (counter anchor); falls back to original start */
export function counterStartDate(p: Person): string {
	if (!p.resetDailyLog.length) return p.startDate;
	return p.resetDailyLog.reduce(
		(latest, b) => (b.date > latest ? b.date : latest),
		p.resetDailyLog[0].date,
	);
}

/** Total reset button presses across all logged days */
export function totalResetEvents(p: Person): number {
	return p.resetDailyLog.reduce((sum, b) => sum + b.count, 0);
}

/** Human-readable local calendar label for YYYY-MM-DD */
export function formatLocalDateLabel(iso: string): string {
	return parseLocalDate(iso).toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	});
}

/** Today as YYYY-MM-DD in local timezone */
export function todayISO(): string {
	const d = new Date();
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${y}-${m}-${day}`;
}

export function parseLocalDate(iso: string): Date {
	const [y, m, d] = iso.split('-').map(Number);
	return new Date(y, m - 1, d);
}

/** Whole calendar days from startDate through today (0 on quit day). */
export function smokeFreeDays(startDate: string): number {
	const start = parseLocalDate(startDate);
	start.setHours(0, 0, 0, 0);
	const end = new Date();
	end.setHours(0, 0, 0, 0);
	const ms = end.getTime() - start.getTime();
	return Math.max(0, Math.round(ms / 86_400_000));
}
