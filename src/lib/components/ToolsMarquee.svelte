<script lang="ts">
	import SkillIcon from '$lib/components/SkillIcon.svelte';
	import { MARQUEE_ROWS } from '$lib/data/portfolio';
	import { decodeHeading } from '$lib/utils/decodeHeading';

	const categoryGroups = [
		{ name: 'Languages', items: 'Python, SQL, TypeScript, Go, PHP' },
		{
			name: 'ML and statistics',
			items: 'scikit-learn, LightGBM, PyTorch, EconML, MAPIE, SciPy, pandas, Polars'
		},
		{ name: 'LLM and retrieval', items: 'LangGraph, LangChain, FAISS, FastAPI' },
		{
			name: 'Backend and data',
			items: 'Laravel, Airflow, PostgreSQL, TimescaleDB, DuckDB, Redis, Docker'
		}
	];
	const marqueeTracks = [
		{ skills: MARQUEE_ROWS.top, trackClass: 'marquee-track-left', spacingClass: '' },
		{ skills: MARQUEE_ROWS.bottom, trackClass: 'marquee-track-right', spacingClass: 'mb-10' }
	];
</script>

<section id="stack" class="border-t border-[var(--line)] py-[clamp(56px,9vw,120px)]">
	<div class="wrap">
		<h2
			use:decodeHeading
			class="font-display mb-8 text-[clamp(30px,4.6vw,58px)] font-extrabold text-[var(--ink)]"
		>
			Tools I use
		</h2>

		{#each marqueeTracks as row}
			<div class="marquee-row overflow-x-clip overflow-y-visible {row.spacingClass}" aria-hidden="true">
				<!-- Clip X only and give generous Y padding so lifted hover borders never clip -->
				<div class="marquee-mask overflow-x-clip overflow-y-visible py-3">
					<div class="{row.trackClass} flex w-max items-center">
						{#each [false, true] as isDuplicate}
							{#each row.skills as skill}
								<span
									class="{isDuplicate ? 'marquee-duplicate ' : ''}mr-2.5 inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--surf)] px-4.5 py-2 text-[15px] font-semibold text-[var(--ink)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--ink)]"
								>
									<SkillIcon iconSrc={skill.iconSrc} />
									<span>{skill.name}</span>
								</span>
							{/each}
						{/each}
					</div>
				</div>
			</div>
		{/each}

		<details class="mt-2">
			<summary class="cursor-pointer py-1.5 text-[15px] font-semibold text-[var(--mute)] transition-colors hover:text-[var(--ink)]">
				See by category
			</summary>
			<div class="mt-3">
				{#each categoryGroups as group}
					<div class="grid grid-cols-1 gap-1.5 border-t border-[var(--line)] py-4 md:grid-cols-[200px_1fr] md:gap-8">
						<b class="font-semibold text-[var(--ink)]">{group.name}</b>
						<span class="text-[var(--mute)]">{group.items}</span>
					</div>
				{/each}
			</div>
		</details>
	</div>
</section>
