/** Rough timeline summaries — typical patterns cited by public-health quit guides (individual results vary). */

export type Milestone = {
	/** Show this trivia once smoke-free days reach `fromDay` */
	fromDay: number;
	title: string;
	body: string;
};

export const MILESTONES: Milestone[] = [
	{
		fromDay: 0,
		title: 'First hours',
		body:
			'Heart rate and blood pressure often begin to settle within ~20 minutes of the last cigarette; circulation starts adjusting.',
	},
	{
		fromDay: 1,
		title: 'Around 24 hours',
		body:
			'Carbon monoxide levels in blood typically drop toward normal, so oxygen delivery improves — many people feel less “wired”.',
	},
	{
		fromDay: 2,
		title: 'Around 48 hours',
		body:
			'Taste and smell nerve endings recover quickly for many former smokers — food and scents can seem sharper.',
	},
	{
		fromDay: 3,
		title: 'Around 72 hours',
		body:
			'Nicotine clears from the body for most adults; bronchial tubes relax and breathing may feel easier (withdrawal peaks for some around now).',
	},
	{
		fromDay: 7,
		title: 'About one week',
		body:
			'Success rates improve once the first week passes; sleep and concentration often stabilize compared with early withdrawal.',
	},
	{
		fromDay: 14,
		title: 'Two weeks',
		body:
			'Circulation continues to improve; walking may feel easier as lung function begins its gradual climb.',
	},
	{
		fromDay: 30,
		title: 'About one month',
		body:
			'Energy commonly rebounds; chronic cough often becomes less frequent as airways clear debris.',
	},
	{
		fromDay: 90,
		title: 'Around three months',
		body:
			'Lung cilia regain effectiveness for many people — lung infections become less likely than while smoking.',
	},
	{
		fromDay: 180,
		title: 'About six months',
		body:
			'Airway irritation keeps easing; mucus production tends to normalize compared with smoking.',
	},
	{
		fromDay: 365,
		title: 'One year',
		body:
			'Heart attack risk drops sharply versus continuing smoking — often cited as about half that of an active smoker.',
	},
	{
		fromDay: 365 * 5,
		title: 'Five years',
		body:
			'Stroke risk trends closer to that of someone who never smoked; vessels stay less inflamed.',
	},
	{
		fromDay: 365 * 10,
		title: 'Ten years',
		body:
			'Lung cancer death risk can fall to roughly half that of a continuing smoker — oral/throat cancers decline too.',
	},
	{
		fromDay: 365 * 15,
		title: 'Fifteen years',
		body:
			'Coronary heart disease risk often approaches non-smoker levels — a major long-term payoff.',
	},
];

export function milestoneForDays(days: number): Milestone {
	let best = MILESTONES[0];
	for (const m of MILESTONES) {
		if (m.fromDay <= days) best = m;
		else break;
	}
	return best;
}
