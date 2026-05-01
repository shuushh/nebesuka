<script lang="ts">
	const PHI = 0.618033988749895;

	let { replacementCount = 0 }: { replacementCount?: number } = $props();

	const glyphs = ['🌼', '🌸', '🌼', '💮', '🏵️', '🌼', '🌸', '🌼'];

	const TOTAL = 52;

	function spreadIndices(count: number, total: number): Set<number> {
		const set = new Set<number>();
		const n = Math.min(Math.max(0, Math.floor(count)), total);
		if (n <= 0) return set;
		if (n >= total) {
			for (let i = 0; i < total; i++) set.add(i);
			return set;
		}
		for (let j = 0; j < n; j++) {
			const idx = Math.floor(((j + 0.5) / n) * total);
			set.add(Math.min(idx, total - 1));
		}
		let cursor = 0;
		while (set.size < n && cursor < total) {
			if (!set.has(cursor)) set.add(cursor);
			cursor++;
		}
		return set;
	}

	const normalizedReplacementCount = $derived.by(() =>
		Math.min(TOTAL, Math.max(0, Math.floor(Number(replacementCount) || 0))),
	);

	/** Masyvas vietoje Set — patikimesnis atnaujinimas šablone */
	const cigaretteSlot = $derived.by(() => {
		const set = spreadIndices(normalizedReplacementCount, TOTAL);
		const slots = new Array<boolean>(TOTAL);
		for (let i = 0; i < TOTAL; i++) slots[i] = set.has(i);
		return slots;
	});

	const petals = Array.from({ length: TOTAL }, (_, i) => {
		const durWhole = 46 + ((i * 23 + i * i * 3) % 44);
		const durFrac = ((i * 7.891 + i * i * 0.031) % 1000) / 1000;
		const durSec = durWhole + durFrac;

		const phase =
			-(i / TOTAL) * 78 -
			((i * 11) % 19) * 1.41 -
			((i * 17) % 13) * 2.83 -
			(i % 7) * 0.97;

		const leftPct = (((i + 1) * PHI * 100) % 89) + 5.5;

		const sizePx = 19 + ((i * 5) % 11) + ((i % 4) * 1.25);

		const driftPx = -52 + ((i * 9) % 14) * 8 + ((i % 3) - 1) * 6;

		const opacity = 0.3 + ((i * 5) % 8) * 0.035;

		const rotEnd = 240 + ((i * 37) % 200) + ((i % 5) * 11);

		return {
			glyph: glyphs[i % glyphs.length]!,
			leftPct,
			durSec,
			delaySec: phase,
			sizePx,
			driftPx,
			opacity,
			rotEnd,
		};
	});
</script>

<div class="flower-backdrop" aria-hidden="true">
	{#each petals as p, i (`${i}-${normalizedReplacementCount}`)}
		{@const cig = cigaretteSlot[i]}
		<span
			class="petal"
			class:cigarette={cig}
			style:left="{p.leftPct}%"
			style:font-size="{cig ? p.sizePx * 1.42 : p.sizePx}px"
			style:--dur="{p.durSec}s"
			style:--delay="{p.delaySec}s"
			style:--drift="{p.driftPx}px"
			style:--rot-end="{p.rotEnd}deg"
			style:--peak-opacity={String(cig ? Math.min(Math.max(p.opacity + 0.35, 0.82), 0.94) : p.opacity)}
		>
			{cig ? '🚬' : p.glyph}
		</span>
	{/each}
</div>

<style>
	.flower-backdrop {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
		user-select: none;
	}

	.petal {
		position: absolute;
		top: -12vh;
		line-height: 1;
		will-change: transform;
		animation: petal-fall var(--dur) linear infinite;
		animation-delay: var(--delay);
		filter: drop-shadow(0 2px 4px rgba(15, 23, 42, 0.07));
	}

	/* Ryškiau nei gėlės: mažiau grayscale, stiprus kontūrinis šešėlis ant šviesaus fono */
	.petal.cigarette {
		animation-name: cigarette-fall;
		filter: grayscale(0.06) contrast(1.2) saturate(1.15)
			drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95))
			drop-shadow(0 3px 12px rgba(15, 23, 42, 0.38))
			drop-shadow(0 0 14px rgba(51, 65, 85, 0.28));
		text-shadow:
			0 0 4px rgba(255, 255, 255, 1),
			0 2px 8px rgba(15, 23, 42, 0.35);
	}

	@keyframes petal-fall {
		0% {
			transform: translate3d(0, -14vh, 0) rotate(-22deg);
			opacity: 0;
		}
		4% {
			opacity: var(--peak-opacity);
		}
		96% {
			opacity: var(--peak-opacity);
		}
		100% {
			transform: translate3d(var(--drift), 122vh, 0) rotate(var(--rot-end));
			opacity: 0;
		}
	}

	@keyframes cigarette-fall {
		0% {
			transform: translate3d(0, -14vh, 0) rotate(-28deg) scale(1);
			opacity: 0;
		}
		6% {
			opacity: var(--peak-opacity);
		}
		52% {
			opacity: calc(var(--peak-opacity) * 0.95);
		}
		72% {
			opacity: calc(var(--peak-opacity) * 0.72);
		}
		88% {
			opacity: calc(var(--peak-opacity) * 0.42);
		}
		100% {
			transform: translate3d(var(--drift), 122vh, 0) rotate(var(--rot-end)) scale(0.88);
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.petal {
			animation: none;
			opacity: 0 !important;
			visibility: hidden;
		}
	}
</style>
