<script lang="ts">
	import { onMount } from 'svelte';
	import { PROFILE } from '$lib/data/portfolio';
	import { drawDotField, mountCanvasLoop } from '$lib/utils/canvasField';

	interface Props {
		confidence: number;
		pointerX: number;
		pointerY: number;
	}

	let { confidence, pointerX, pointerY }: Props = $props();

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let heroEl = $state<HTMLElement | null>(null);
	let glowX = $state('70%');
	let glowY = $state('30%');
	let loopCtrl: { triggerStaticFrame: () => void; destroy: () => void } | null = null;

	$effect(() => {
		confidence;
		pointerX;
		pointerY;
		if (heroEl && pointerX > 0) {
			const rect = heroEl.getBoundingClientRect();
			glowX = `${Math.round(pointerX - rect.left)}px`;
			glowY = `${Math.round(pointerY - rect.top)}px`;
		}
		loopCtrl?.triggerStaticFrame();
	});

	onMount(() => {
		if (!canvasEl) return;
		const canvas = canvasEl;
		loopCtrl = mountCanvasLoop(canvas, (ctx, w, h, t) => {
			drawDotField(ctx, canvas, w, h, t, pointerX, pointerY, confidence);
		});
		return () => loopCtrl?.destroy();
	});
</script>

<header
	id="top"
	bind:this={heroEl}
	style={`background: radial-gradient(520px circle at ${glowX} ${glowY}, rgba(32, 66, 214, 0.10), transparent 70%);`}
	class="relative flex min-h-[100svh] flex-col overflow-hidden"
>
	<canvas bind:this={canvasEl} aria-hidden="true" class="pointer-events-none absolute inset-0 h-full w-full"></canvas>

	<div class="wrap relative z-10 flex flex-1 flex-col">
		<nav class="flex items-center justify-between py-6" aria-label="Primary navigation">
			<a href="#top" class="font-display text-lg font-bold text-[var(--ink)] no-underline">
				{PROFILE.name}
			</a>

			<div class="flex items-center gap-6 text-[15px]">
				<a href="#story" class="hidden font-medium text-[var(--mute)] transition-colors hover:text-[var(--ink)] md:inline">
					Story
				</a>
				<a href="#work" class="hidden font-medium text-[var(--mute)] transition-colors hover:text-[var(--ink)] md:inline">
					Projects
				</a>
				<a href="#experience" class="hidden font-medium text-[var(--mute)] transition-colors hover:text-[var(--ink)] md:inline">
					Experience
				</a>
				<a href="#contact" class="hidden font-medium text-[var(--mute)] transition-colors hover:text-[var(--ink)] md:inline">
					Contact
				</a>
				<a
					href={PROFILE.cvPath}
					download={PROFILE.cvDownloadName}
					class="rounded-full border-[1.5px] border-[var(--ink)] bg-white/85 px-5 py-2 text-sm font-semibold text-[var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
				>
					Download CV
				</a>
			</div>
		</nav>

		<div class="flex flex-1 flex-col justify-center py-[6vh] pb-[12vh]">
			<h1
				class="font-display max-w-[15ch] text-[clamp(42px,7.6vw,96px)] font-extrabold text-[var(--ink)]"
				aria-label="I build AI that knows when it’s wrong."
			>
				<span class="hero-line"><span>I build AI</span></span>
				<span class="hero-line"><span style="animation-delay: 50ms">that knows</span></span>
				<span class="hero-line"><span style="animation-delay: 100ms">when it&rsquo;s</span></span>
				<span class="hero-line"><span style="animation-delay: 150ms">wrong.</span></span>
			</h1>

			<p class="mt-7 mb-8 max-w-[56ch] text-[clamp(16px,1.7vw,19px)] text-[var(--mute)]">
				{PROFILE.bio}
			</p>

			<div class="flex flex-wrap gap-3">
				<a
					href="#story"
					class="rounded-full border-[1.5px] border-[var(--acc)] bg-[var(--acc)] px-6 py-3 text-[15px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
				>
					Follow one request
				</a>
				<a
					href="#work"
					class="rounded-full border-[1.5px] border-[var(--ink)] bg-white/80 px-6 py-3 text-[15px] font-semibold text-[var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
				>
					See projects
				</a>
			</div>
		</div>
	</div>

	<div class="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-[13px] text-[var(--mute)]">
		Move your cursor. Then scroll.
	</div>
</header>
