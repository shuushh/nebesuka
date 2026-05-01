export type DailyResetBucket = {
	/** YYYY-MM-DD */
	date: string;
	/** How many resets that calendar day */
	count: number;
};

export type Person = {
	id: string;
	name: string;
	/** Local calendar date (YYYY-MM-DD) — original first smoke-free day; never changes */
	startDate: string;
	/** Per-day reset counts — append-only history */
	resetDailyLog: DailyResetBucket[];
};

export type AppState = {
	people: Person[];
	activeId: string;
};
