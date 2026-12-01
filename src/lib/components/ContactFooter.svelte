<script lang="ts">
	import { onMount } from 'svelte';
	import { PROFILE } from '$lib/data/portfolio';
	import { drawDotField, mountCanvasLoop } from '$lib/utils/canvasField';
	import { decodeHeading } from '$lib/utils/decodeHeading';
	import { copyEmailSafely } from '$lib/utils/interactions';

	interface Props {
		confidence: number;
		pointerX: number;
		pointerY: number;
	}

	let { confidence, pointerX, pointerY }: Props = $props();

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let copyState = $state<'idle' | 'copied' | 'fallback'>('idle');
	let loopCtrl: { triggerStaticFrame: () => void; destroy: () => void } | null = null;

	$effect(() => {
		confidence;
		pointerX;
		pointerY;
		loopCtrl?.triggerStaticFrame();
	});

	async function handleCopyEmail() {
		const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
		copyState = await copyEmailSafely(PROFILE.email, clipboard);
		if (copyState === 'copied') {
			setTimeout(() => {
				copyState = 'idle';
			}, 2200);
		}
	}

	onMount(() => {
		if (!canvasEl) return;
		const canvas = canvasEl;
		loopCtrl = mountCanvasLoop(canvas, (ctx, w, h, t) => {
			drawDotField(ctx, canvas, w, h, t, pointerX, pointerY, Math.max(0.92, confidence));
		});
		return () => loopCtrl?.destroy();
	});
</script>

<section id="contact" class="relative overflow-hidden border-t border-[var(--line)] py-[clamp(56px,9vw,120px)]">
	<canvas
		bind:this={canvasEl}
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 h-full w-full"
	></canvas>

	<div class="wrap relative z-10">
		<h2
			use:decodeHeading
			class="font-display mb-5 max-w-[16ch] text-[clamp(36px,6.8vw,84px)] font-extrabold text-[var(--ink)]"
		>
			Now you know when to trust it.
		</h2>
		<p class="m-0 mb-9 max-w-[56ch] text-[var(--mute)]">
			Let&rsquo;s build something reliable together.
		</p>

		<div class="mt-2 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
			<button
				type="button"
				onclick={handleCopyEmail}
				class="col-span-2 cursor-pointer rounded-full border-[1.5px] border-[var(--acc)] bg-[var(--acc)] px-6 py-3 text-center text-[15px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 sm:col-span-1"
			>
				{#if copyState === 'copied'}
					Copied
				{:else if copyState === 'fallback'}
					{PROFILE.email}
				{:else}
					Copy email
				{/if}
			</button>
			<a
				href={`mailto:${PROFILE.email}`}
				class="rounded-full border-[1.5px] border-[var(--ink)] bg-white/85 px-6 py-3 text-center text-[15px] font-semibold text-[var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
			>
				Send email
			</a>
			<a
				href={PROFILE.github}
				target="_blank"
				rel="noopener noreferrer"
				class="rounded-full border-[1.5px] border-[var(--ink)] bg-white/85 px-6 py-3 text-center text-[15px] font-semibold text-[var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
			>
				GitHub
			</a>
			<a
				href={PROFILE.linkedin}
				target="_blank"
				rel="noopener noreferrer"
				class="rounded-full border-[1.5px] border-[var(--ink)] bg-white/85 px-6 py-3 text-center text-[15px] font-semibold text-[var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
			>
				LinkedIn
			</a>
			<a
				href={PROFILE.cvPath}
				download={PROFILE.cvDownloadName}
				class="rounded-full border-[1.5px] border-[var(--ink)] bg-white/85 px-6 py-3 text-center text-[15px] font-semibold text-[var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
			>
				Download CV
			</a>
		</div>
	</div>
</section>

<footer class="border-t border-[var(--line)] pt-7 pb-14 text-sm text-[var(--mute)]">
	<div class="wrap">
		{PROFILE.name}, {PROFILE.location}
	</div>
</footer>
