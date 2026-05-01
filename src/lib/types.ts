export type Person = {
	id: string;
	name: string;
	/** Local calendar date (YYYY-MM-DD) — first smoke-free day */
	startDate: string;
};

export type AppState = {
	people: Person[];
	activeId: string;
};
