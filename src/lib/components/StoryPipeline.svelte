<script lang="ts">
	import { onMount } from 'svelte';
	import { mountCanvasLoop } from '$lib/utils/canvasField';
	import {
		STORY_STEPS,
		computeContinuousSceneIndex,
		renderStoryScene
	} from '$lib/utils/storyScenes';

	interface VisionBox {
		label: string;
		score: string;
		x: number;
		y: number;
		w: number;
		h: number;
		hot?: boolean;
	}

	// Normalized to the 1600x1060 perceive.webp frame over the 4 workers
	const PERCEIVE_BOXES: VisionBox[] = [
		{ label: 'vest', score: '0.94', x: 7, y: 27, w: 28, h: 43, hot: true },
		{ label: 'helmet', score: '0.91', x: 35, y: 24, w: 18, h: 45 },
		{ label: 'person', score: '0.89', x: 54, y: 40, w: 18, h: 29 },
		{ label: 'worker', score: '0.92', x: 77, y: 25, w: 18, h: 44, hot: true }
	];

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let stepEls: HTMLElement[] = [];
	let continuousG = $state(0);
	let activeStepIndex = $state(0);
	let perceiveScan = $state(0);
	let interactiveDecide = $state(false);
	let dragRatio = $state<number | null>(null);
	let dragAnchorG = 0;
	let isDragging = false;
	let loopCtrl: { triggerStaticFrame: () => void; destroy: () => void } | null = null;

	const currentStep = $derived(STORY_STEPS[activeStepIndex] ?? STORY_STEPS[0]);
	const scanActive = $derived(perceiveScan > 0.05 && perceiveScan < 0.99);

	function updateDragFromEvent(e: PointerEvent) {
		if (!canvasEl) return;
		const rect = canvasEl.getBoundingClientRect();
		const th = (e.clientX - rect.left - 30) / Math.max(1, rect.width - 48);
		dragRatio = Math.max(0, Math.min(1, (th - 0.06) / 0.82));
		dragAnchorG = continuousG;
		loopCtrl?.triggerStaticFrame();
	}

	onMount(() => {
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let rafPending = false;

		const syncScene = () => {
			rafPending = false;
			const s0 = stepEls[0];
			const s1 = stepEls[1];
			if (!s0 || !s1) return;
			const r0 = s0.getBoundingClientRect();
			const r1 = s1.getBoundingClientRect();
			const vh = window.innerHeight || 900;
			const isMobile = window.innerWidth < 768;
			const refY = isMobile ? vh * 0.6 : vh * 0.5;
			continuousG = computeContinuousSceneIndex(refY, r0.top + r0.height / 2, r1.top + r1.height / 2);
			activeStepIndex = Math.min(3, Math.floor(continuousG));

			if (reducedMotion) {
				perceiveScan = 1;
			} else {
				const rawScan = isMobile
					? (vh * 0.36 - r0.top) / Math.max(1, vh * 0.28)
					: (vh * 0.06 - r0.top) / Math.max(1, vh * 0.65);
				perceiveScan = Math.max(0, Math.min(1, rawScan));
			}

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
				renderStoryScene(ctx, w, h, t, 3.85, dragRatio);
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
		<div class="story-grid relative grid grid-cols-1 gap-0 md:grid-cols-[1.32fr_0.68fr] md:gap-[clamp(24px,4vw,56px)]">
			<div class="stage-wrap sticky top-0 z-10 flex flex-col justify-start border-b border-[var(--line)] bg-[var(--bg)] pb-3 pt-[max(28px,env(safe-area-inset-top))] md:z-auto md:h-[100svh] md:justify-center md:border-b-0 md:bg-transparent md:py-0">
				<div
					class="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-[var(--line)] shadow-[0_18px_46px_-30px_rgba(15,23,42,0.16)] md:max-h-[72svh] md:rounded-[22px]"
					style="background-color: {currentStep.surfaceBg};"
				>
					{#each STORY_STEPS as step, idx (step.id)}
						<div
							class={`absolute inset-0 flex items-center justify-center transition-opacity duration-400 ${
								activeStepIndex === idx ? 'opacity-100' : 'pointer-events-none opacity-0'
							}`}
						>
							{#if step.id === 'perceive'}
								<img
									src={step.imageSrc}
									alt={step.imageAlt}
									class="block h-full w-full object-cover"
								/>
								<!-- Detections remain hidden at start and reveal incrementally as scroll scan passes -->
								<svg
									viewBox="0 0 100 100"
									preserveAspectRatio="none"
									aria-hidden="true"
									class="pointer-events-none absolute inset-0 h-full w-full"
								>
									{#if scanActive}
										<defs>
											<linearGradient id="story-scan-fade" x1="1" y1="0" x2="0" y2="0">
												<stop offset="0%" stop-color="#2042D6" stop-opacity="0.18" />
												<stop offset="100%" stop-color="#2042D6" stop-opacity="0" />
											</linearGradient>
										</defs>
										<rect
											x={Math.max(0, perceiveScan * 100 - 12)}
											y="0"
											width={Math.min(12, perceiveScan * 100)}
											height="100"
											fill="url(#story-scan-fade)"
										/>
										<line
											x1={perceiveScan * 100}
											y1="0"
											x2={perceiveScan * 100}
											y2="100"
											stroke="#2042D6"
											stroke-width="0.45"
											stroke-opacity="0.9"
										/>
									{/if}
									{#each PERCEIVE_BOXES as box}
										{@const c = box.hot ? '#E03E22' : '#2042D6'}
										{@const revealed = perceiveScan * 100 >= box.x + box.w * 0.45}
										<rect
											x={box.x}
											y={box.y}
											width={box.w}
											height={box.h}
											fill={c}
											fill-opacity="0.08"
											stroke={c}
											stroke-width="0.38"
											class="transition-opacity duration-200"
											style="opacity: {revealed ? 1 : 0};"
										/>
									{/each}
								</svg>
								{#each PERCEIVE_BOXES as box}
									{@const revealed = perceiveScan * 100 >= box.x + box.w * 0.45}
									<span
										class={`pointer-events-none absolute -translate-y-full whitespace-nowrap px-1 py-0 font-mono text-[8px] font-semibold leading-tight text-white transition-opacity duration-200 sm:px-1.5 sm:py-0.5 sm:text-[10px] ${
											box.hot ? 'bg-[var(--hot)]' : 'bg-[var(--acc)]'
										} ${revealed ? 'opacity-100' : 'opacity-0'}`}
										style="left: {box.x}%; top: {box.y}%;"
									>
										{box.label} {box.score}
									</span>
								{/each}
							{:else}
								<img
									src={step.imageSrc}
									alt={step.imageAlt}
									loading="lazy"
									class={`h-full w-full object-contain ${step.id === 'reason' ? 'p-1.5 md:p-2' : 'p-1'}`}
								/>
							{/if}
						</div>
					{/each}

					<!-- Interactive Decide threshold simulator mounted permanently for stable canvas dimensions -->
					<div
						class={`absolute inset-0 bg-[var(--surf)] transition-opacity duration-300 ${
							activeStepIndex === 3 && interactiveDecide
								? 'opacity-100 pointer-events-auto'
								: 'opacity-0 pointer-events-none'
						}`}
					>
						<canvas
							bind:this={canvasEl}
							aria-label="Interactive calibration threshold chart: drag vertically to explore accepted predictions"
							class="block h-full w-full cursor-ew-resize touch-pan-y"
							onpointerdown={(e) => {
								if (activeStepIndex !== 3 || !interactiveDecide) return;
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
					</div>

					{#if activeStepIndex === 3}
						<button
							type="button"
							onclick={() => {
								interactiveDecide = !interactiveDecide;
								loopCtrl?.triggerStaticFrame();
							}}
							class="absolute bottom-2 right-2 z-10 cursor-pointer rounded-full border border-[var(--line)] bg-[var(--surf)]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] md:bottom-3 md:right-3 md:px-3 md:py-1 md:text-xs"
						>
							{interactiveDecide ? 'Show real dashboard' : 'Drag threshold'}
						</button>
					{/if}
				</div>

				<p class="mt-1.5 truncate text-[11px] font-medium text-[var(--mute)] md:mt-2.5 md:text-xs">
					{activeStepIndex === 3 && interactiveDecide
						? 'Interactive calibration curve: drag the threshold line left or right'
						: currentStep.caption}
				</p>
			</div>

			<!-- Editorial right column: sized compactly on mobile below sticky stage, brisk 120svh dwell on desktop -->
			<div class="pb-10 pt-4 md:mt-0 md:py-[6vh]">
				{#each STORY_STEPS as step, idx (step.id)}
					<div
						bind:this={stepEls[idx]}
						data-story-step={idx}
						class={`flex min-h-[54svh] flex-col justify-start py-6 transition-opacity duration-400 md:min-h-[120svh] md:py-8 ${
							activeStepIndex === idx ? 'opacity-100' : 'opacity-28'
						}`}
					>
						<div class="md:sticky md:top-0 md:flex md:h-[90svh] md:flex-col md:justify-center">
							<div class="mb-2 text-sm font-semibold text-[var(--acc)] md:mb-2.5">
								{step.kicker}
							</div>

							<h2 class="font-display mb-3 text-[clamp(26px,3.4vw,44px)] leading-[1.08] font-bold tracking-[-0.02em] text-[var(--ink)] md:mb-3.5">
								{step.title}
							</h2>

							<p class="mb-5 max-w-[44ch] text-[15px] leading-[1.62] text-[var(--mute)] md:mb-6 md:text-base md:leading-[1.68]">
								{step.body}
							</p>

							<dl class="max-w-[46ch]">
								{#each step.metrics as metric}
									<div class="border-t border-[var(--line)] py-2.5 md:py-3">
										<dt class="text-xs font-medium text-[var(--mute)]">
											{metric.label}
										</dt>
										<dd
											class={`mt-0.5 text-sm font-semibold ${
												metric.accent ? 'text-[var(--acc)]' : 'text-[var(--ink)]'
											}`}
										>
											{metric.value}
										</dd>
									</div>
								{/each}
							</dl>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>
