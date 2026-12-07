<script lang="ts">
	import type { ProjectMediaSpec } from '$lib/data/portfolio';

	interface Props {
		variant: 'conformal' | 'causal' | 'equisentinel' | 'tabular' | 'glzr' | 'trello' | 'api' | 'web' | 'localive';
		title: string;
		media?: ProjectMediaSpec;
	}

	let { variant, title, media }: Props = $props();
</script>

{#if media?.type === 'video'}
	<video
		src={media.src}
		poster={media.poster}
		aria-label={media.alt}
		autoplay
		loop
		muted
		playsinline
		class="h-full w-full object-cover"
	></video>
{:else if media?.type === 'image'}
	<img
		src={media.src}
		alt={media.alt}
		loading="lazy"
		class={`h-full w-full ${media.fit === 'cover' ? 'object-cover' : 'bg-[var(--surf)] object-contain p-2'}`}
	/>
{:else}
	<!-- Crisp light instrumentation preview aligned with the uncertainty-to-confidence palette -->
	<div class="flex h-full w-full items-center justify-center bg-[var(--bg)] p-6">
		{#if variant === 'conformal'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<line x1="36" y1="190" x2="368" y2="190" stroke="#DCE3EE" stroke-width="1.2" />
				<path d="M 36 184 C 130 162, 230 100, 360 56 L 360 36 C 235 76, 135 138, 36 164 Z" fill="#2042D6" fill-opacity="0.12" />
				<path d="M 36 188 C 140 144, 240 82, 360 46" fill="none" stroke="#2042D6" stroke-width="2.6" stroke-linecap="round" />
				<path d="M 36 188 C 145 156, 245 130, 360 124" fill="none" stroke="#E03E22" stroke-width="2" stroke-dasharray="4 3" />
				<circle cx="360" cy="46" r="5" fill="#2042D6" />
				<text x="36" y="28" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#525E75">
					alpha 0.05 · 1.96% FAR · 96.14% quality
				</text>
			</svg>
		{:else if variant === 'causal'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<line x1="32" y1="192" x2="368" y2="192" stroke="#DCE3EE" stroke-width="1.2" />
				<rect x="48" y="130" width="66" height="62" rx="8" fill="#DCE3EE" />
				<rect x="167" y="96" width="66" height="96" rx="8" fill="#E03E22" fill-opacity="0.82" />
				<rect x="286" y="46" width="66" height="146" rx="8" fill="#2042D6" />
				<text x="81" y="212" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11" fill="#525E75">$679 Random</text>
				<text x="200" y="212" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#E03E22">$1,529 Naive</text>
				<text x="319" y="212" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#2042D6">$2,679 DR</text>
			</svg>
		{:else if variant === 'equisentinel'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<line x1="24" y1="178" x2="376" y2="178" stroke="#DCE3EE" stroke-width="1" />
				<polyline
					points="24,148 74,136 112,142 152,110 184,122 222,64 258,92 302,78 340,46 376,68"
					fill="none"
					stroke="#2042D6"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<circle cx="222" cy="64" r="8" fill="#E03E22" fill-opacity="0.16" />
				<circle cx="222" cy="64" r="4" fill="#E03E22" />
				<text x="24" y="30" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#525E75">
					NATS JetStream · LangGraph · 4 Airflow DAGs
				</text>
			</svg>
		{:else if variant === 'tabular'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<rect x="34" y="42" width="100" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="150" y="42" width="100" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="266" y="42" width="100" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<text x="84" y="68" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11.5" font-weight="600" fill="#0F172A">LightGBM</text>
				<text x="200" y="68" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11.5" font-weight="600" fill="#0F172A">XGBoost</text>
				<text x="316" y="68" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11.5" font-weight="600" fill="#0F172A">CatBoost</text>
				<rect x="34" y="114" width="332" height="72" rx="12" fill="#FFFFFF" stroke="#2042D6" stroke-width="1.2" />
				<text x="200" y="146" text-anchor="middle" font-family="Figtree, sans-serif" font-size="12" font-weight="600" fill="#2042D6">Parquet + MLflow Runs + pytest Gate</text>
				<text x="200" y="168" text-anchor="middle" font-family="Figtree, sans-serif" font-size="10.5" fill="#525E75">Reproducible End-to-End Ensemble Training</text>
			</svg>
		{:else if variant === 'glzr'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<rect x="28" y="30" width="166" height="170" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="206" y="30" width="166" height="80" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="206" y="120" width="166" height="80" rx="10" fill="#FFFFFF" stroke="#2042D6" />
				<text x="46" y="58" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#2042D6">$ glzr session</text>
				<text x="46" y="80" font-family="Figtree, sans-serif" font-size="11" fill="#525E75">workspace: dev-ai</text>
				<text x="224" y="62" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#0F172A">pane 01 · nvim</text>
				<text x="224" y="152" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#E03E22">pane 02 · logs</text>
			</svg>
		{:else if variant === 'trello'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<rect x="28" y="34" width="106" height="162" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="147" y="34" width="106" height="162" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="266" y="34" width="106" height="162" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<text x="42" y="58" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#525E75">Backlog</text>
				<text x="161" y="58" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#E03E22">In Progress</text>
				<text x="280" y="58" font-family="Figtree, sans-serif" font-size="11" font-weight="600" fill="#2042D6">Done</text>
				<rect x="40" y="74" width="82" height="24" rx="6" fill="#F6F8FC" stroke="#DCE3EE" />
				<rect x="159" y="74" width="82" height="24" rx="6" fill="#F6F8FC" stroke="#E03E22" />
				<rect x="278" y="74" width="82" height="24" rx="6" fill="#F6F8FC" stroke="#2042D6" />
			</svg>
		{:else if variant === 'api'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<rect x="32" y="38" width="336" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="32" y="94" width="336" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="32" y="150" width="336" height="44" rx="10" fill="#FFFFFF" stroke="#2042D6" />
				<text x="52" y="64" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#2042D6">GET  /api/v1/appointments</text>
				<text x="52" y="120" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#0F172A">POST /api/v1/treatments</text>
				<text x="52" y="176" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#525E75">OPENAPI  /docs/scramble</text>
			</svg>
		{:else if variant === 'localive'}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<rect x="32" y="34" width="336" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="32" y="92" width="160" height="48" rx="10" fill="#FFFFFF" stroke="#2042D6" />
				<rect x="208" y="92" width="160" height="48" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="32" y="154" width="336" height="42" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<text x="52" y="60" font-family="Figtree, sans-serif" font-size="11.5" font-weight="600" fill="#0F172A">Localive · Laravel Bilingual CMS API</text>
				<text x="52" y="120" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="#2042D6">ID / EN + RBAC</text>
				<text x="226" y="120" font-family="JetBrains Mono, monospace" font-size="10" fill="#525E75">Draft / Publish Flow</text>
				<text x="52" y="179" font-family="JetBrains Mono, monospace" font-size="10" fill="#525E75">Automated Image Pipeline · Shared Hosting Ready</text>
			</svg>
		{:else}
			<svg viewBox="0 0 400 230" class="h-full w-full" role="img" aria-label={title}>
				<rect x="32" y="34" width="336" height="44" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="32" y="92" width="160" height="48" rx="10" fill="#FFFFFF" stroke="#2042D6" />
				<rect x="208" y="92" width="160" height="48" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<rect x="32" y="154" width="336" height="42" rx="10" fill="#FFFFFF" stroke="#DCE3EE" />
				<text x="52" y="60" font-family="Figtree, sans-serif" font-size="11.5" font-weight="600" fill="#0F172A">Jogja Tour Borobudur · Production Site</text>
				<text x="52" y="120" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="#2042D6">MySQL + Spam Guard</text>
				<text x="226" y="120" font-family="JetBrains Mono, monospace" font-size="10" fill="#525E75">cache/testimoni.json</text>
				<text x="52" y="179" font-family="JetBrains Mono, monospace" font-size="10" fill="#525E75">/send_email.php · /get_testimoni.php · sitemap.xml</text>
			</svg>
		{/if}
	</div>
{/if}
