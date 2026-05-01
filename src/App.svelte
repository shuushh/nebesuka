<script lang="ts">
	import type { Person } from './lib/types';
	import { loadState, saveState } from './lib/storage';
	import {
		counterStartDate,
		formatLocalDateLabel,
		smokeFreeDays,
		totalResetEvents,
		todayISO,
	} from './lib/dates';
	import { bumpTodayResetDailyLog } from './lib/resetLog';
	import { milestoneForDays } from './lib/trivia';
	import { dayNounAfterNumberLT, kartasAfterNumberLT } from './lib/ltPlural';
	import FlowerBackdrop from './lib/FlowerBackdrop.svelte';

	const initial = loadState();
	let people = $state<Person[]>(initial.people);
	let activeId = $state(initial.activeId);

	$effect(() => {
		if (people.length && activeId) {
			saveState({ people, activeId });
		}
	});

	function activePerson(): Person | undefined {
		return people.find((p) => p.id === activeId);
	}

	function addPerson(): void {
		const name = window.prompt('Name for the new tracker?', '');
		if (!name?.trim()) return;
		const id = crypto.randomUUID();
		const next: Person = {
			id,
			name: name.trim(),
			startDate: todayISO(),
			resetDailyLog: [],
		};
		people = [...people, next];
		activeId = id;
	}

	function removeActivePerson(): void {
		if (people.length <= 1) return;
		const p = activePerson();
		if (!p) return;
		if (!confirm(`Remove ${p.name} from this device?`)) return;
		const filtered = people.filter((x) => x.id !== p.id);
		people = filtered;
		activeId = filtered[0].id;
	}

	const triviaToday = $derived.by(() => {
		const p = activePerson();
		if (!p) return milestoneForDays(0);
		return milestoneForDays(smokeFreeDays(counterStartDate(p)));
	});

	const triviaNextDay = $derived.by(() => {
		const p = activePerson();
		const days = !p ? 0 : smokeFreeDays(counterStartDate(p));
		return milestoneForDays(days + 1);
	});

	const daysCount = $derived.by(() => {
		const p = activePerson();
		if (!p) return 0;
		return smokeFreeDays(counterStartDate(p));
	});

	function resetVersusDaysClass(resets: number, days: number): string {
		if (resets > days) return 'reset-stat-worse';
		if (resets < days) return 'reset-stat-better';
		return 'reset-stat-equal';
	}

	/**
	 * Cigaretės: tiek, kiek sugriešijimų, kai (a) streak = 0 — visada rodyti visas, arba
	 * (b) streak stiprus — dienos ≥ 2× sugriešijimų. Kitu atveju tik gėlės.
	 * Pastaba: 0 dienų ir N sugriešijimų → anksčiau „0 ≥ 2N“ būdavo netiesa; dabar (a) dengia šį atvejį.
	 */
	const flowerBackdropReplacements = $derived.by(() => {
		const p = people.find((person) => person.id === activeId);
		if (!p) return 0;
		const resets = totalResetEvents(p);
		if (resets <= 0) return 0;
		const days = smokeFreeDays(counterStartDate(p));
		const streakStrongEnough = days >= 2 * resets;
		const noStreak = days === 0;
		return streakStrongEnough || noStreak ? resets : 0;
	});

	/* Velniukas + žaibas laikinai išjungti
	let strikePlaying = $state(false);
	let strikeTimer: ReturnType<typeof setTimeout> | undefined;
	let strikeSeq = $state(0);
	let strikeBoltMain = $state('M 50 50 L 50 50');
	let strikeBoltForks = $state<[string, string, string]>([
		'M 50 50 L 50 50',
		'M 50 50 L 50 50',
		'M 50 50 L 50 50',
	]);

	let strikeLayerEl = $state<HTMLDivElement | undefined>();
	let counterResetNumEl = $state<HTMLSpanElement | undefined>();
	let resetBtnWrapEl = $state<HTMLDivElement | undefined>();
	let resetDevilEl = $state<HTMLSpanElement | undefined>();

	function lightningBranchPath(
		sx: number,
		sy: number,
		ex: number,
		ey: number,
		segments = 12,
	): string {
		const parts: string[] = [`M ${sx} ${sy}`];
		for (let i = 1; i < segments; i++) {
			const t = i / segments;
			let x = sx + (ex - sx) * t;
			let y = sy + (ey - sy) * t;
			const dx = ex - sx;
			const dy = ey - sy;
			const len = Math.hypot(dx, dy) || 1;
			const px = -dy / len;
			const py = dx / len;
			const amp = len * 0.042 * Math.sin(i * 2.71 + sx * 0.07);
			x += px * amp;
			y += py * amp;
			parts.push(`L ${x} ${y}`);
		}
		parts.push(`L ${ex} ${ey}`);
		return parts.join(' ');
	}

	function forkBranchesAt(ex: number, ey: number): [string, string, string] {
		const k = 11;
		return [
			`M ${ex} ${ey} L ${ex - k * 0.75} ${ey - k * 0.55}`,
			`M ${ex} ${ey} L ${ex} ${ey - k * 0.92}`,
			`M ${ex} ${ey} L ${ex + k * 0.75} ${ey - k * 0.55}`,
		];
	}

	function layoutStrikeBolts(): void {
		const layer = strikeLayerEl;
		const counter = counterResetNumEl;
		const btn = resetBtnWrapEl;
		if (!layer || !counter || !btn) return;
		const lw = layer.clientWidth;
		const lh = layer.clientHeight;
		if (lw < 4 || lh < 4) return;

		const lr = layer.getBoundingClientRect();
		const cr = counter.getBoundingClientRect();

		let startCX: number;
		let startCY: number;
		const devil = resetDevilEl;
		const dr = devil?.getBoundingClientRect();
		if (dr && dr.width >= 8 && dr.height >= 8) {
			startCX = dr.left + dr.width * 0.78;
			startCY = dr.top + dr.height * 0.14;
		} else {
			const br = btn.getBoundingClientRect();
			startCX = br.right - br.width * 0.12;
			startCY = br.top - 10;
		}

		const endCX = cr.left + cr.width / 2;
		const endCY = cr.top + cr.height / 2;

		const sx = ((startCX - lr.left) / lw) * 100;
		const sy = ((startCY - lr.top) / lh) * 100;
		const ex = ((endCX - lr.left) / lw) * 100;
		const ey = ((endCY - lr.top) / lh) * 100;

		strikeBoltMain = lightningBranchPath(sx, sy, ex, ey);
		strikeBoltForks = forkBranchesAt(ex, ey);
	}

	async function runStrikeBoltAnimation(): Promise<void> {
		await tick();
		requestAnimationFrame(() => {
			layoutStrikeBolts();
			strikeSeq += 1;
			strikePlaying = true;
			if (strikeTimer !== undefined) clearTimeout(strikeTimer);
			strikeTimer = setTimeout(() => {
				strikePlaying = false;
				strikeTimer = undefined;
			}, 720);
		});
	}
	*/

	function resetCounter(): void {
		const p = activePerson();
		if (!p) return;
		const i = people.findIndex((x) => x.id === p.id);
		if (i === -1) return;
		const next = [...people];
		next[i] = {
			...p,
			resetDailyLog: bumpTodayResetDailyLog(p.resetDailyLog),
		};
		people = next;
	}
</script>

<FlowerBackdrop replacementCount={flowerBackdropReplacements} />

<div class="layout">
	<header class="header">
		<h1>Kornelija nebesuka* </h1>
		<p class="tagline">* vyniojant daryti, gaminti</p>
	</header>

	<nav class="tabs" aria-label="People">
		{#each people as p (p.id)}
			<button
				type="button"
				class="tab"
				class:active={p.id === activeId}
				onclick={() => (activeId = p.id)}
			>
				{p.name}
			</button>
		{/each}
		<!-- <button type="button" class="tab add" onclick={addPerson}>+ Add</button> -->
	</nav>

	{#if activePerson()}
		{@const p = activePerson()!}
		{@const totalResets = totalResetEvents(p)}
		{@const resetHistoryDesc = [...p.resetDailyLog].sort((a, b) => b.date.localeCompare(a.date))}
		<div class="main-with-side-trivia">
			<section class="card trivia trivia-side trivia-col-today" aria-labelledby="trivia-today-heading">
				<h2 id="trivia-today-heading">Šiandienos etapas</h2>
				<h3>{triviaToday.title}</h3>
				<p>{triviaToday.body}</p>
			</section>
			<section class="card hero-card hero-main" aria-live="polite">
				<!-- Žaibo sluoksnis (reset-strike-layer + {#key strikeSeq} SVG): atkomentuoti kartu su script „Velniukas + žaibas“ bloku -->
				<p class="label">Nebesuka</p>
				<p
					class="counter-line"
					aria-label={`${daysCount} ${dayNounAfterNumberLT(daysCount)} nebesukimo`}
				>
					<span class="counter-num">{daysCount}</span>
					<span class="counter-unit">{dayNounAfterNumberLT(daysCount)}</span>
				</p>
				<p class="label reset-times-label">Sugriešyta</p>
				<p
					class="counter-reset-line {resetVersusDaysClass(totalResets, daysCount)}"
					aria-label={`${totalResets} ${kartasAfterNumberLT(totalResets)} sugriešyta; ${daysCount} ${dayNounAfterNumberLT(daysCount)} nebesukimo`}
				>
					<span class="counter-reset-num">{totalResets}</span>
					<span class="counter-reset-unit">{kartasAfterNumberLT(totalResets)}</span>
				</p>
				<div class="field readonly-field">
					<span>Kelias į sveikatą prasidėjo</span>
					<p class="date-readonly"><time datetime={p.startDate}>{formatLocalDateLabel(p.startDate)}</time></p>
				</div>
				<div class="actions">
					<!-- Velniukas laikinai išjungtas — atkomentuoti script bloką „Velniukas + žaibas“, grąžinti reset-btn-wrap + span.reset-devil ir klasę strike-playing ant hero -->
					<button type="button" class="btn danger" onclick={resetCounter}>Suklydau, atleiskite</button>
					<!-- {#if people.length > 1}
						<button type="button" class="btn ghost" onclick={removeActivePerson}>Remove person</button>
					{/if} -->
				</div>
			</section>
			<section class="card trivia trivia-side trivia-next trivia-col-next" aria-labelledby="trivia-next-heading">
				<h2 id="trivia-next-heading">Rytojaus etapas</h2>
				<h3>{triviaNextDay.title}</h3>
				<p>{triviaNextDay.body}</p>
			</section>
		</div>

		{#if p.resetDailyLog.length > 0}
			<section class="card reset-card" aria-labelledby="reset-heading">
				<h2 id="reset-heading" class="reset-heading">
					{p.resetDailyLog.length === 1 ? 'Paskutinis griekas įvykdytas' : 'Įvykdyti griekai'}
				</h2>
				<ul class="reset-history">
					{#each resetHistoryDesc as bucket (bucket.date)}
						<li class="reset-body">
							<strong><time datetime={bucket.date}>{formatLocalDateLabel(bucket.date)}</time></strong>
							{#if bucket.count > 1}
								<span class="reset-same-day-count">
									{' '}({bucket.count} {kartasAfterNumberLT(bucket.count)})
								</span>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/if}
</div>
