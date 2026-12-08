<script lang="ts">
	import { onMount } from 'svelte';
	import { clamp01 } from '$lib/utils/canvasField';
	import { decodeHeading } from '$lib/utils/decodeHeading';

	interface TimelineEntry {
		id: string;
		date: string;
		title: string;
		description: string;
		links?: { label: string; href: string }[];
	}

	const entries: TimelineEntry[] = [
		{
			id: 'ristek',
			date: 'Sep 2025',
			title: '2nd runner-up, Datathon',
			description: 'RISTEK Fasilkom, Universitas Indonesia.'
		},
		{
			id: 'pingfest',
			date: 'Oct 2025',
			title: '3rd place, Data Visualization Competition',
			description: 'Pingfest IT Venture, Universitas Sebelas Maret.'
		},
		{
			id: 'assets-ugm',
			date: 'Feb 2026 to now',
			title: 'ASSETS UGM, Data Science & AI division',
			description: 'Mentoring juniors in ML fundamentals.'
		},
		{
			id: 'jogja-tour',
			date: 'Feb to Mar 2026, freelance',
			title: 'Jogja Tour Borobudur',
			description: 'Company site with a cache fallback.',
			links: [
				{ label: 'Live site', href: 'https://jogjatour-borobudur.com' },
				{ label: 'Repository', href: 'https://github.com/Fahmi-mi/jogja-tour-borobudur' }
			]
		},
		{
			id: 'localive',
			date: 'Jul 2026, freelance',
			title: 'Localive Tourist Village Platform',
			description: 'Bilingual CMS with role-based access.',
			links: [{ label: 'Repository', href: 'https://github.com/Fahmi-mi/localive-be' }]
		},
		{
			id: 'smart-school',
			date: 'Jul 2026, freelance',
			title: 'Smart School Platform',
			description: 'AI-assisted exams and a live school dashboard. Laravel.'
		}
	];

	let tlEl = $state<HTMLDivElement | null>(null);
	let itemEls: HTMLElement[] = [];
	let fillRatio = $state(0);
	let activeMap = $state<Record<string, boolean>>({});

	onMount(() => {
		let rafPending = false;
		const updateRail = () => {
			rafPending = false;
			if (!tlEl) return;
			const rect = tlEl.getBoundingClientRect();
			const H = window.innerHeight || 800;
			fillRatio = clamp01((H * 0.65 - rect.top) / Math.max(1, rect.height));
		};

		const onScroll = () => {
			if (!rafPending) {
				rafPending = true;
				window.requestAnimationFrame(updateRail);
			}
		};

		const io = new IntersectionObserver(
			(list) => {
				for (const item of list) {
					if (item.isIntersecting) {
						const id = item.target.getAttribute('data-tl-id');
						if (id) activeMap = { ...activeMap, [id]: true };
						io.unobserve(item.target);
					}
				}
			},
			{ threshold: 0.35 }
		);

		itemEls.forEach((el) => el && io.observe(el));
		updateRail();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', updateRail, { passive: true });

		return () => {
			io.disconnect();
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', updateRail);
		};
	});
</script>

<section id="experience" class="border-t border-[var(--line)] py-[clamp(56px,9vw,120px)]">
	<div class="wrap">
		<h2
			use:decodeHeading
			class="font-display mb-8 text-[clamp(30px,4.6vw,58px)] font-extrabold text-[var(--ink)]"
		>
			Experience &amp; honors
		</h2>

		<div bind:this={tlEl} style={`--p: ${fillRatio};`} class="tl relative pl-8.5">
			{#each entries as entry, idx (entry.id)}
				<div
					bind:this={itemEls[idx]}
					data-tl-id={entry.id}
					class="tli relative pb-10 last:pb-2"
					class:in={activeMap[entry.id]}
				>
					<div class="text-sm text-[var(--mute)]">{entry.date}</div>
					<h3 class="font-display mt-0.5 mb-1.5 text-2xl font-bold text-[var(--ink)]">
						{entry.title}
					</h3>
					<p class="m-0 max-w-[62ch] text-[var(--mute)]">
						{entry.description}
					</p>
					{#if entry.links}
						<div class="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-[var(--mute)]">
							{#each entry.links as link, lIdx}
								{#if lIdx > 0}
									<span>and</span>
								{/if}
								<a
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
									class="text-[var(--ink)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--acc)] hover:decoration-[var(--acc)]"
								>
									{link.label}
								</a>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.tl::before {
		content: '';
		position: absolute;
		left: 7px;
		top: 6px;
		bottom: 6px;
		width: 2px;
		background: var(--line);
	}

	.tl::after {
		content: '';
		position: absolute;
		left: 7px;
		top: 6px;
		bottom: 6px;
		width: 2px;
		background: var(--acc);
		transform-origin: 0 0;
		transform: scaleY(var(--p));
	}

	.tli::before {
		content: '';
		position: absolute;
		left: -34px;
		top: 6px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--bg);
		border: 2px solid var(--line);
		transition: all 0.4s ease;
	}

	.tli.in::before {
		border-color: var(--acc);
		background: var(--acc);
		box-shadow: 0 0 0 6px rgba(32, 66, 214, 0.15);
	}
</style>
