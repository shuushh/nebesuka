<script lang="ts">
	import type { Person } from './lib/types';
	import { loadState, saveState } from './lib/storage';
	import { smokeFreeDays, todayISO } from './lib/dates';
	import { milestoneForDays } from './lib/trivia';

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

	function setStartDate(iso: string): void {
		const p = activePerson();
		if (!p) return;
		const i = people.findIndex((x) => x.id === p.id);
		if (i === -1) return;
		const next = [...people];
		next[i] = { ...p, startDate: iso };
		people = next;
	}

	function resetCounter(): void {
		const p = activePerson();
		if (!p) return;
		if (!confirm(`Reset smoke-free timer for ${p.name}? The counter will restart from today.`)) return;
		setStartDate(todayISO());
	}

	function addPerson(): void {
		const name = window.prompt('Name for the new tracker?', '');
		if (!name?.trim()) return;
		const id = crypto.randomUUID();
		const next: Person = { id, name: name.trim(), startDate: todayISO() };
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

	const trivia = $derived.by(() => {
		const p = activePerson();
		if (!p) return milestoneForDays(0);
		return milestoneForDays(smokeFreeDays(p.startDate));
	});

	const daysCount = $derived.by(() => {
		const p = activePerson();
		if (!p) return 0;
		return smokeFreeDays(p.startDate);
	});
</script>

<div class="layout">
	<header class="header">
		<h1>Neebesuka</h1>
		<p class="tagline">Smoke-free day tracker — data stays in your browser.</p>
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
		<button type="button" class="tab add" onclick={addPerson}>+ Add</button>
	</nav>

	{#if activePerson()}
		{@const p = activePerson()!}
		<section class="card hero-card" aria-live="polite">
			<p class="label">Smoke-free days</p>
			<p class="counter" aria-label={`${daysCount} days smoke-free`}>{daysCount}</p>
			<label class="field">
				<span>Start date (first smoke-free day)</span>
				<input type="date" value={p.startDate} max={todayISO()} oninput={(e) => setStartDate(e.currentTarget.value)} />
			</label>
			<div class="actions">
				<button type="button" class="btn danger" onclick={resetCounter}>Reset counter</button>
				{#if people.length > 1}
					<button type="button" class="btn ghost" onclick={removeActivePerson}>Remove person</button>
				{/if}
			</div>
		</section>

		<section class="card trivia">
			<h2>Today’s milestone</h2>
			<h3>{trivia.title}</h3>
			<p>{trivia.body}</p>
			<p class="fine-print">
				General timeline facts vary by person — not medical advice. Ask a clinician about withdrawal symptoms or quit aids.
			</p>
		</section>
	{/if}

	<footer class="footer">
		<p>Add or rename default profiles in <code>src/lib/seed.ts</code>. Hosted free on GitHub Pages, Cloudflare Pages, or Netlify.</p>
	</footer>
</div>
