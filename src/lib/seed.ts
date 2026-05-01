import type { Person } from './types';
import { todayISO } from './dates';

/**
 * MVP hardcoded profiles — duplicate entries or edit names here.
 * Extra people added in the UI are stored in localStorage.
 */
export function seedPeople(): Person[] {
	const start = todayISO();
	return [
		{ id: 'seed-1', name: 'Kornelija', startDate: start },
		{ id: 'seed-2', name: 'Justas', startDate: start },
		{ id: 'seed-3', name: 'Alvydas3', startDate: start },
	];
}
