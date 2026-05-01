/**
 * Lithuanian noun form after a cardinal (days, times, etc.).
 * …11–…19 → many; …1 → one; …2–…9 → few; …0 → many.
 */
export function cardinalFormLT(
	n: number,
	one: string,
	few: string,
	many: string,
): string {
	if (!Number.isFinite(n) || n < 0) return many;
	const k = Math.floor(n);
	const mod10 = k % 10;
	const mod100 = k % 100;
	if (mod100 >= 11 && mod100 <= 19) return many;
	if (mod10 === 1) return one;
	if (mod10 >= 2 && mod10 <= 9) return few;
	return many;
}

/** „diena“ after count */
export function dayNounAfterNumberLT(n: number): string {
	return cardinalFormLT(n, 'dieną', 'dienas', 'dienų');
}

/** „kartas“ after count */
export function kartasAfterNumberLT(n: number): string {
	return cardinalFormLT(n, 'kartą', 'kartus', 'kartų');
}
