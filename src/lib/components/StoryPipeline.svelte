<script lang="ts">
	import { onMount } from 'svelte';
	import { mountCanvasLoop } from '$lib/utils/canvasField';
	import {
		STORY_STEPS,
		computeContinuousSceneIndex,
		renderStoryScene
	} from '$lib/utils/storyScenes';

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let stepEls: HTMLElement[] = [];
	let continuousG = $state(0);
	let activeStepIndex = $state(0);
	let dragRatio = $state<number | null>(null);
	let dragAnchorG = 0;
	let isDragging = false;
	let loopCtrl: { triggerStaticFrame: () => void; destroy: () => void } | null = null;

	const currentCaption = $derived(STORY_STEPS[activeStepIndex]?.caption ?? STORY_STEPS[0].caption);

	function updateDragFromEvent(e: PointerEvent) {
		if (!canvasEl) return;
		const rect = canvasEl.getBoundingClientRect();
		const th = (e.clientX - rect.left - 30) / Math.max(1, rect.width - 48);
		dragRatio = Math.max(0, Math.min(1, (th - 0.06) / 0.82));
		dragAnchorG = continuousG;
		loopCtrl?.triggerStaticFrame();
	}

	onMount(() => {
		let rafPending = false;
		const syncScene = () => {
			rafPending = false;
			const s0 = stepEls[0];
			const s1 = stepEls[1];
			if (!s0 || !s1) return;
			const r0 = s0.getBoundingClientRect();
			const r1 = s1.getBoundingClientRect();
			const refY = window.innerWidth <= 820 ? window.innerHeight * 0.75 : window.innerHeight * 0.5;
			continuousG = computeContinuousSceneIndex(refY, r0.top + r0.height / 2, r1.top + r1.height / 2);
			activeStepIndex = Math.min(3, Math.floor(continuousG));
			if (activeStepIndex < 3 || Math.abs(continuousG - dragAnchorG) > 0.2) {
				dragRatio = null;
			}
			loopCtrl?.triggerStaticFrame();
		};

		const onScroll = () => {
			if (!rafPending) {
				rafPending = true;
				window.requestAnimationFrame(syncScene);
			}
		};

		if (canvasEl) {
			const canvas = canvasEl;
			loopCtrl = mountCanvasLoop(canvas, (ctx, w, h, t) => {
				renderStoryScene(ctx, w, h, t, continuousG, dragRatio);
			});
		}

		syncScene();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', syncScene, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', syncScene);
			loopCtrl?.destroy();
		};
	});
</script>

<section id="story" class="border-t border-[var(--line)]">
	<div class="wrap">
		<div class="story-grid relative grid grid-cols-1 gap-0 md:grid-cols-[1.15fr_0.85fr] md:gap-[clamp(20px,4vw,56px)]">
			<div class="stage-wrap sticky top-0 z-10 flex h-[50svh] items-center bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/95 to-transparent py-2 md:z-auto md:h-[100svh] md:bg-none md:py-0">
				<div class="relative h-full w-full overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surf)] md:h-[min(76svh,640px)] md:rounded-[24px]">
					<canvas
						bind:this={canvasEl}
						aria-label="Animated scene that changes as you scroll: vision, language, a neural network, and a calibration threshold"
						class="block h-full w-full touch-pan-y"
						class:cursor-ew-resize={activeStepIndex === 3}
						onpointerdown={(e) => {
							if (activeStepIndex !== 3) return;
							isDragging = true;
							try {
								e.currentTarget.setPointerCapture(e.pointerId);
							} catch {}
							updateDragFromEvent(e);
						}}
						onpointermove={(e) => {
							if (isDragging) updateDragFromEvent(e);
						}}
						onpointerup={() => {
							isDragging = false;
						}}
						onpointercancel={() => {
							isDragging = false;
						}}
					></canvas>
					<span class="pointer-events-none absolute bottom-3.5 left-4 font-sans text-[13px] font-semibold text-[var(--mute)]">
						{currentCaption}
					</span>
				</div>
			</div>

			<div class="-mt-[8svh] pb-[10vh] pt-[46svh] md:mt-0 md:pt-0">
				{#each STORY_STEPS as step, idx (step.id)}
					<div
						bind:this={stepEls[idx]}
						class={`flex min-h-[70svh] flex-col justify-center transition-opacity duration-400 md:min-h-[100svh] ${
							activeStepIndex === idx ? 'opacity-100' : 'opacity-28'
						}`}
					>
						<h2 class="font-display mb-3.5 text-[clamp(30px,3.8vw,48px)] font-bold text-[var(--ink)]">
							{step.title}
						</h2>
						<p class="m-0 max-w-[44ch] text-[var(--mute)]">
							{step.body}
						</p>
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>
