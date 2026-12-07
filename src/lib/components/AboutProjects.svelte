<script lang="ts">
	import { onMount } from 'svelte';
	import ProjectMedia from '$lib/components/ProjectMedia.svelte';
	import { FEATURED_PROJECTS, SECONDARY_PROJECTS, type ProjectMediaSpec } from '$lib/data/portfolio';
	import { decodeHeading } from '$lib/utils/decodeHeading';
	import { computeScrubWordCount } from '$lib/utils/interactions';

	interface ArchiveProjectRow {
		id: string;
		title: string;
		categoryLabel: 'Data Science & AI' | 'Software Eng';
		visualVariant: 'conformal' | 'causal' | 'equisentinel' | 'tabular' | 'glzr' | 'trello' | 'api' | 'web' | 'localive';
		media?: ProjectMediaSpec;
		shortDesc: string;
		fullSummary: string;
		metricHighlight?: string;
		metaTail: string;
		highlights: string[];
		stack: string[];
		repoUrl: string;
		liveUrl?: string;
	}

	const allRows: ArchiveProjectRow[] = [
		{
			id: FEATURED_PROJECTS[0].id,
			title: FEATURED_PROJECTS[0].title,
			categoryLabel: 'Data Science & AI',
			visualVariant: FEATURED_PROJECTS[0].visualVariant,
			media: FEATURED_PROJECTS[0].media,
			shortDesc: 'Conformal guardrail and cost-quality router for LLMs.',
			fullSummary: FEATURED_PROJECTS[0].summary,
			metricHighlight: 'False-accept 13.52% to 1.96%',
			metaTail: ', 96.14% frontier quality. Python, FAISS.',
			highlights: FEATURED_PROJECTS[0].highlights,
			stack: FEATURED_PROJECTS[0].stack,
			repoUrl: FEATURED_PROJECTS[0].repoUrl
		},
		{
			id: FEATURED_PROJECTS[1].id,
			title: FEATURED_PROJECTS[1].title,
			categoryLabel: 'Data Science & AI',
			visualVariant: FEATURED_PROJECTS[1].visualVariant,
			media: FEATURED_PROJECTS[1].media,
			shortDesc: 'Uplift modeling with a budget optimizer and drift monitor.',
			fullSummary: FEATURED_PROJECTS[1].summary,
			metricHighlight: '$2,679 net profit',
			metaTail: ' vs $1,529 naive. EconML.',
			highlights: FEATURED_PROJECTS[1].highlights,
			stack: FEATURED_PROJECTS[1].stack,
			repoUrl: FEATURED_PROJECTS[1].repoUrl
		},
		{
			id: FEATURED_PROJECTS[2].id,
			title: FEATURED_PROJECTS[2].title,
			categoryLabel: 'Data Science & AI',
			visualVariant: FEATURED_PROJECTS[2].visualVariant,
			media: FEATURED_PROJECTS[2].media,
			shortDesc: 'Market anomaly detection with a LangGraph agent.',
			fullSummary: FEATURED_PROJECTS[2].summary,
			metaTail: 'Go, NATS, Airflow.',
			highlights: FEATURED_PROJECTS[2].highlights,
			stack: FEATURED_PROJECTS[2].stack,
			repoUrl: FEATURED_PROJECTS[2].repoUrl
		},
		{
			id: SECONDARY_PROJECTS[0].id,
			title: SECONDARY_PROJECTS[0].title,
			categoryLabel: 'Data Science & AI',
			visualVariant: SECONDARY_PROJECTS[0].visualVariant,
			media: SECONDARY_PROJECTS[0].media,
			shortDesc: 'Reproducible tabular training with tracked experiments.',
			fullSummary: SECONDARY_PROJECTS[0].summary,
			metaTail: 'LightGBM, MLflow, pytest.',
			highlights: [],
			stack: SECONDARY_PROJECTS[0].stack,
			repoUrl: SECONDARY_PROJECTS[0].repoUrl
		},
		{
			id: SECONDARY_PROJECTS[1].id,
			title: SECONDARY_PROJECTS[1].title,
			categoryLabel: 'Data Science & AI',
			visualVariant: SECONDARY_PROJECTS[1].visualVariant,
			media: SECONDARY_PROJECTS[1].media,
			shortDesc: 'YOLOv11m PPE detection analysis and accelerated video pipeline.',
			fullSummary: SECONDARY_PROJECTS[1].summary,
			metricHighlight: 'YOLOv11m',
			metaTail: ' benchmarked for PPE video accuracy & speed.',
			highlights: [
				'Audited recorded construction-site video datasets across person, helmet, and vest classes to diagnose occlusion and small-object failure modes.',
				'Selected YOLOv11m via accuracy-vs-latency analysis and led post-evaluation dataset and threshold improvements.',
				'Contributed to the Python detection pipeline integrated with the backend service for faster, higher-accuracy field video inference.'
			],
			stack: SECONDARY_PROJECTS[1].stack,
			repoUrl: SECONDARY_PROJECTS[1].repoUrl
		},
		{
			id: SECONDARY_PROJECTS[4].id,
			title: SECONDARY_PROJECTS[4].title,
			categoryLabel: 'Software Eng',
			visualVariant: SECONDARY_PROJECTS[4].visualVariant,
			media: SECONDARY_PROJECTS[4].media,
			shortDesc: 'Clinic CMS and REST API.',
			fullSummary: SECONDARY_PROJECTS[4].summary,
			metaTail: 'Laravel.',
			highlights: [],
			stack: SECONDARY_PROJECTS[4].stack,
			repoUrl: SECONDARY_PROJECTS[4].repoUrl
		},
		{
			id: SECONDARY_PROJECTS[5].id,
			title: SECONDARY_PROJECTS[5].title,
			categoryLabel: 'Software Eng',
			visualVariant: SECONDARY_PROJECTS[5].visualVariant,
			media: SECONDARY_PROJECTS[5].media,
			shortDesc: 'Company website with MySQL persistence and JSON cache fallback.',
			fullSummary: SECONDARY_PROJECTS[5].summary,
			metaTail: 'PHP, MySQL, Live Site.',
			highlights: [
				'Shipped tour package pricing, destination showcases, email inquiry handling (send_email.php), and testimonial APIs (get_testimoni.php, post_testimoni.php).',
				'Built MySQL persistence with spam protection and automatic JSON cache fallback (cache/testimoni.json), plus sitemap.xml and robots.txt SEO.'
			],
			stack: SECONDARY_PROJECTS[5].stack,
			repoUrl: SECONDARY_PROJECTS[5].repoUrl,
			liveUrl: SECONDARY_PROJECTS[5].liveUrl
		},
		{
			id: SECONDARY_PROJECTS[6].id,
			title: SECONDARY_PROJECTS[6].title,
			categoryLabel: 'Software Eng',
			visualVariant: SECONDARY_PROJECTS[6].visualVariant,
			media: SECONDARY_PROJECTS[6].media,
			shortDesc: 'Bilingual CMS REST API, RBAC workflows, and automated media optimization.',
			fullSummary: SECONDARY_PROJECTS[6].summary,
			metaTail: 'PHP, Laravel, RBAC.',
			highlights: [
				'Built and deployed a production Laravel REST API powering a bilingual (ID/EN) tourist-village CMS with draft/publish workflows and role-based access control.',
				'Engineered an automated image optimization pipeline tailored for shared-hosting constraints to ensure fast media delivery.'
			],
			stack: SECONDARY_PROJECTS[6].stack,
			repoUrl: SECONDARY_PROJECTS[6].repoUrl
		},
		{
			id: SECONDARY_PROJECTS[2].id,
			title: SECONDARY_PROJECTS[2].title,
			categoryLabel: 'Software Eng',
			visualVariant: SECONDARY_PROJECTS[2].visualVariant,
			media: SECONDARY_PROJECTS[2].media,
			shortDesc: 'Terminal-first dev workspace.',
			fullSummary: SECONDARY_PROJECTS[2].summary,
			metaTail: 'Svelte.',
			highlights: [],
			stack: SECONDARY_PROJECTS[2].stack,
			repoUrl: SECONDARY_PROJECTS[2].repoUrl
		},
		{
			id: SECONDARY_PROJECTS[3].id,
			title: SECONDARY_PROJECTS[3].title,
			categoryLabel: 'Software Eng',
			visualVariant: SECONDARY_PROJECTS[3].visualVariant,
			media: SECONDARY_PROJECTS[3].media,
			shortDesc: 'Trello from the keyboard.',
			fullSummary: SECONDARY_PROJECTS[3].summary,
			metaTail: 'Terminal UI.',
			highlights: [],
			stack: SECONDARY_PROJECTS[3].stack,
			repoUrl: SECONDARY_PROJECTS[3].repoUrl
		}
	];

	const dsRows = allRows.filter((r) => r.categoryLabel === 'Data Science & AI');
	const sweRows = allRows.filter((r) => r.categoryLabel === 'Software Eng');

	const aboutStatement =
		'I turn noisy data and manual workflows into reliable software, with the statistics to prove it works.';
	const aboutWords = aboutStatement.split(' ');

	let selectedProjectId = $state<string | null>(null);
	let revealedIds = $state<Record<string, boolean>>({});
	let litWordCount = $state(0);
	let scrubEl = $state<HTMLParagraphElement>();
	let rowEls: Record<string, HTMLElement> = {};

	const selectedProject = $derived(
		selectedProjectId ? (allRows.find((p) => p.id === selectedProjectId) ?? null) : null
	);

	// Lock background page scroll cleanly while project modal is open
	$effect(() => {
		if (typeof document === 'undefined' || !selectedProjectId) return;
		const prevHtml = document.documentElement.style.overflow;
		const prevBody = document.body.style.overflow;
		document.documentElement.style.overflow = 'hidden';
		document.body.style.overflow = 'hidden';
		return () => {
			document.documentElement.style.overflow = prevHtml;
			document.body.style.overflow = prevBody;
		};
	});

	onMount(() => {
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						const id = entry.target.getAttribute('data-row-id');
						if (id) revealedIds = { ...revealedIds, [id]: true };
						io.unobserve(entry.target);
					}
				}
			},
			{ threshold: 0.28 }
		);

		Object.values(rowEls).forEach((el) => el && io.observe(el));

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			litWordCount = aboutWords.length;
			return () => io.disconnect();
		}

		let rafId = 0;
		const syncScrub = () => {
			rafId = 0;
			if (!scrubEl) return;
			const rect = scrubEl.getBoundingClientRect();
			litWordCount = computeScrubWordCount(rect.top, rect.height, window.innerHeight, aboutWords.length);
		};
		const scheduleScrub = () => {
			if (!rafId) rafId = window.requestAnimationFrame(syncScrub);
		};

		syncScrub();
		window.addEventListener('scroll', scheduleScrub, { passive: true });
		window.addEventListener('resize', scheduleScrub);

		return () => {
			io.disconnect();
			window.removeEventListener('scroll', scheduleScrub);
			window.removeEventListener('resize', scheduleScrub);
			if (rafId) window.cancelAnimationFrame(rafId);
		};
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && selectedProjectId) {
			selectedProjectId = null;
		}
	}}
/>

<section id="about" class="border-t border-[var(--line)] py-[clamp(56px,9vw,120px)]">
	<div class="wrap">
		<p
			id="scrub"
			bind:this={scrubEl}
			aria-label={aboutStatement}
			class="font-display m-0 max-w-[26ch] text-[clamp(24px,3.6vw,44px)] leading-[1.25] font-bold tracking-[-0.02em]"
		>
			{#each aboutWords as word, i}
				<span class:lit={i < litWordCount}>{word}</span>{#if i < aboutWords.length - 1}{' '}{/if}
			{/each}
		</p>
		<div class="mt-8 flex flex-wrap gap-2.5">
			<span class="rounded-full border border-[var(--line)] bg-[var(--surf)] px-3.5 py-1.5 text-sm text-[var(--mute)]">
				Universitas Gadjah Mada
			</span>
			<span class="rounded-full border border-[var(--line)] bg-[var(--surf)] px-3.5 py-1.5 text-sm text-[var(--mute)]">
				Yogyakarta, Indonesia
			</span>
			<span class="rounded-full border border-[var(--line)] bg-[var(--surf)] px-3.5 py-1.5 text-sm text-[var(--mute)]">
				AI Calibration &amp; Causal ML
			</span>
			<span class="rounded-full border border-[var(--line)] bg-[var(--surf)] px-3.5 py-1.5 text-sm text-[var(--mute)]">
				Fullstack &amp; Production Backends
			</span>
		</div>
	</div>
</section>

<section id="work" class="border-t border-[var(--line)] py-[clamp(56px,9vw,120px)]">
	<div class="wrap">
		<h2
			use:decodeHeading
			class="font-display mb-8 text-[clamp(30px,4.6vw,58px)] font-extrabold text-[var(--ink)]"
		>
			Selected projects
		</h2>

		<div class="text-sm font-semibold text-[var(--acc)]">Data science and AI</div>
		<div class="mt-2">
			{#each dsRows as row (row.id)}
				<article
					bind:this={rowEls[row.id]}
					data-row-id={row.id}
					class="project-row relative py-6"
					class:is-in={revealedIds[row.id]}
				>
					<button
						type="button"
						onclick={() => (selectedProjectId = row.id)}
						aria-haspopup="dialog"
						class="group grid w-full cursor-pointer grid-cols-1 items-baseline gap-2 text-left md:grid-cols-[1fr_1.5fr] md:gap-9"
					>
						<h3 class="font-display text-[22px] font-bold text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
							{row.title}
						</h3>
						<div>
							<p class="m-0 text-[var(--mute)]">{row.shortDesc}</p>
							<small class="mt-2 block text-[13px] text-[var(--mute)]">
								{#if row.metricHighlight}
									<span class="font-semibold text-[var(--acc)]">{row.metricHighlight}</span>
								{/if}
								{row.metaTail}
							</small>
						</div>
					</button>
				</article>
			{/each}
		</div>

		<div class="mt-9 text-sm font-semibold text-[var(--acc)]">Software engineering</div>
		<div class="mt-2">
			{#each sweRows as row (row.id)}
				<article
					bind:this={rowEls[row.id]}
					data-row-id={row.id}
					class="project-row relative py-6"
					class:is-in={revealedIds[row.id]}
				>
					<button
						type="button"
						onclick={() => (selectedProjectId = row.id)}
						aria-haspopup="dialog"
						class="group grid w-full cursor-pointer grid-cols-1 items-baseline gap-2 text-left md:grid-cols-[1fr_1.5fr] md:gap-9"
					>
						<h3 class="font-display text-[22px] font-bold text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
							{row.title}
						</h3>
						<div>
							<p class="m-0 text-[var(--mute)]">{row.shortDesc}</p>
							<small class="mt-2 block text-[13px] text-[var(--mute)]">{row.metaTail}</small>
						</div>
					</button>
				</article>
			{/each}
		</div>
	</div>
</section>

<!-- Non-scrolling centered detail modal aligned with the light architectural system -->
{#if selectedProject}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-hidden overscroll-none bg-[#0F172A]/40 p-4 backdrop-blur-xs sm:p-6"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) selectedProjectId = null;
		}}
	>
		<div
			role="dialog"
			aria-modal="true"
			aria-labelledby="project-modal-title"
			class="modal-enter relative w-full max-w-5xl overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surf)] p-5 shadow-[0_32px_72px_-24px_rgba(15,23,42,0.24)] sm:p-8"
		>
			<div class="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-3.5">
				<span class="text-sm font-semibold text-[var(--acc)]">
					{selectedProject.categoryLabel}
				</span>
				<button
					type="button"
					onclick={() => (selectedProjectId = null)}
					class="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--surf)] px-4 py-1 text-xs font-semibold text-[var(--ink)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--bg)]"
				>
					Close
				</button>
			</div>

			<div class="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
				<div class="aspect-[16/9] max-h-[210px] w-full overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--bg)] sm:aspect-[16/10] sm:max-h-none">
					<ProjectMedia
						variant={selectedProject.visualVariant}
						title={selectedProject.title}
						media={selectedProject.media}
					/>
				</div>

				<div class="flex flex-col justify-between">
					<div>
						<h3 id="project-modal-title" class="font-display text-2xl font-extrabold text-[var(--ink)] sm:text-[28px]">
							{selectedProject.title}
						</h3>
						<p class="mt-2.5 text-sm leading-relaxed text-[var(--mute)] sm:text-[15px]">
							{selectedProject.fullSummary}
						</p>

						{#if selectedProject.highlights.length > 0}
							<ul class="mt-4 space-y-2 text-xs leading-snug text-[var(--ink)] sm:text-[13px]">
								{#each selectedProject.highlights as bullet}
									<li class="flex items-start gap-2.5">
										<span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--acc)]" aria-hidden="true"></span>
										<span>{bullet}</span>
									</li>
								{/each}
							</ul>
						{/if}

						<div class="mt-4 flex flex-wrap gap-1.5">
							{#each selectedProject.stack as tech}
								<span class="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--mute)]">
									{tech}
								</span>
							{/each}
						</div>
					</div>

					<div class="mt-6 flex flex-wrap items-center gap-3">
						<a
							href={selectedProject.repoUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="rounded-full border-[1.5px] border-[var(--acc)] bg-[var(--acc)] px-5 py-2 text-sm font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5"
						>
							Repository
						</a>
						{#if selectedProject.liveUrl}
							<a
								href={selectedProject.liveUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--surf)] px-5 py-2 text-sm font-semibold text-[var(--ink)] transition-transform duration-150 hover:-translate-y-0.5"
							>
								Live Demo
							</a>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.project-row::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 1px;
		background: var(--ink);
		transform: scaleX(0);
		transform-origin: 0 50%;
		transition: transform 0.85s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.project-row.is-in::before {
		transform: scaleX(1);
	}

	#scrub span {
		color: #c5ccdb;
		transition: color 0.25s;
	}

	#scrub span.lit {
		color: var(--ink);
	}

	@media (prefers-reduced-motion: reduce) {
		.project-row::before {
			transform: scaleX(1);
			transition: none;
		}

		#scrub span {
			color: var(--ink);
			transition: none;
		}
	}
</style>
