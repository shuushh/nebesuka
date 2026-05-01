import type { AppState, Person } from './types';
import { seedPeople } from './seed';

const STORAGE_KEY = 'neebesuka-v1';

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
		const normalized = people.filter(isPerson);
		if (normalized.length === 0) return freshState();
		const safeActive = normalized.some((p) => p.id === activeId)
			? activeId
			: normalized[0].id;
		return { people: normalized, activeId: safeActive };
	} catch {
		return freshState();
	}
}

function isPerson(x: unknown): x is Person {
	if (!x || typeof x !== 'object') return false;
	const p = x as Person;
	return (
		typeof p.id === 'string' &&
		typeof p.name === 'string' &&
		p.name.trim().length > 0 &&
		typeof p.startDate === 'string' &&
		/^\d{4}-\d{2}-\d{2}$/.test(p.startDate)
	);
}

export function saveState(state: AppState): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		/* quota / private mode */
	}
}
