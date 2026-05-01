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
