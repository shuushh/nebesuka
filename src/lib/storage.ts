import type { AppState, DailyResetBucket, Person } from './types';
import { mergeCanonicalSeedProfiles, seedPeople } from './seed';
import { mergeDailyBuckets } from './resetLog';

const STORAGE_KEY = 'nebesuka-v1';

function freshState(): AppState {
	const people = seedPeople();
	return { people, activeId: people[0]?.id ?? '' };
}

export function loadState(): AppState {
	if (typeof localStorage === 'undefined') {
		return freshState();
	}
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return freshState();
		const data = JSON.parse(raw) as unknown;
		if (!data || typeof data !== 'object') return freshState();
		const people = (data as AppState).people;
		const activeId = (data as AppState).activeId;
		if (!Array.isArray(people) || typeof activeId !== 'string') return freshState();
		const normalized = people.filter(isValidStoredPerson).map(normalizeStoredPerson);
		if (normalized.length === 0) return freshState();
		const merged = mergeCanonicalSeedProfiles(normalized);
		const safeActive = merged.some((p) => p.id === activeId)
			? activeId
			: merged[0].id;
		return { people: merged, activeId: safeActive };
	} catch {
		return freshState();
	}
}

function isValidStoredPerson(x: unknown): boolean {
	if (!x || typeof x !== 'object') return false;
	const p = x as Record<string, unknown>;
	if (
		typeof p.id !== 'string' ||
		typeof p.name !== 'string' ||
		!(p.name as string).trim().length ||
		typeof p.startDate !== 'string' ||
		!/^\d{4}-\d{2}-\d{2}$/.test(p.startDate)
	) {
		return false;
	}
	if ('lastResetDate' in p && p.lastResetDate != null) {
		if (typeof p.lastResetDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.lastResetDate)) {
			return false;
		}
	}
	if ('resetCount' in p && p.resetCount !== undefined && p.resetCount !== null) {
		if (
			typeof p.resetCount !== 'number' ||
			!Number.isFinite(p.resetCount) ||
			p.resetCount < 0 ||
			!Number.isInteger(p.resetCount)
		) {
			return false;
		}
	}
	if ('resetDailyLog' in p && p.resetDailyLog != null && !Array.isArray(p.resetDailyLog)) {
		return false;
	}
	return true;
}

function parseDailyResetLog(raw: unknown): DailyResetBucket[] {
	if (!Array.isArray(raw)) return [];
	const out: DailyResetBucket[] = [];
	for (const item of raw) {
		if (!item || typeof item !== 'object') continue;
		const o = item as Record<string, unknown>;
		if (typeof o.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) continue;
		if (typeof o.count !== 'number' || !Number.isInteger(o.count) || o.count < 1) continue;
		out.push({ date: o.date, count: o.count });
	}
	return mergeDailyBuckets(out);
}

function normalizeStoredPerson(x: unknown): Person {
	const p = x as Record<string, unknown>;
	let resetDailyLog = parseDailyResetLog(p.resetDailyLog);

	if (resetDailyLog.length === 0) {
		const lr = p.lastResetDate;
		if (typeof lr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(lr)) {
			const legacyRc =
				typeof p.resetCount === 'number' &&
				Number.isFinite(p.resetCount) &&
				p.resetCount >= 0 &&
				Number.isInteger(p.resetCount)
					? p.resetCount
					: 0;
			resetDailyLog = [{ date: lr, count: Math.max(1, legacyRc || 1) }];
		}
	}

	return {
		id: p.id as string,
		name: (p.name as string).trim(),
		startDate: p.startDate as string,
		resetDailyLog,
	};
}

export function saveState(state: AppState): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		/* quota / private mode */
	}
}
