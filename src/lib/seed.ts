import type { Person } from './types';

/** Calendar day for seeded trackers; corresponds to quit at 2026-05-04 08:00:00 local. */
const SEED_START_DATE = '2026-05-04';

/**
 * MVP hardcoded profiles — duplicate entries or edit names here.
 * Extra people added in the UI are stored in localStorage.
 */
export function seedPeople(): Person[] {
	const start = SEED_START_DATE;
	return [
		{ id: 'seed-1', name: 'Kornelija', startDate: start, resetDailyLog: [] },
		{ id: 'seed-2', name: 'Justas', startDate: start, resetDailyLog: [] },
	];
}

/**
 * Keeps built-in seed ids aligned with `seedPeople()` after edits.
 * Without this, older localStorage would keep e.g. “today” from when seed used dynamic dates.
 */
export function mergeCanonicalSeedProfiles(people: Person[]): Person[] {
	const canonById = new Map(seedPeople().map((s) => [s.id, s]));
	return people.map((p) => {
		const canon = canonById.get(p.id);
		if (!canon) return p;
		return {
			...p,
			name: canon.name,
			startDate: canon.startDate,
		};
	});
}
