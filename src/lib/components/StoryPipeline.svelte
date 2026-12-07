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

	// Coordinates normalized to the 1600x1060 perceive.webp frame over the 4 workers
	const PERCEIVE_BOXES: VisionBox[] = [
		{ label: 'vest · person', score: '0.94', x: 7, y: 27, w: 28, h: 43, hot: true },
		{ label: 'helmet · worker', score: '0.91', x: 35, y: 24, w: 20, h: 46 },
		{ label: 'person', score: '0.89', x: 54, y: 40, w: 19, h: 30 },
		{ label: 'helmet · vest', score: '0.92', x: 77, y: 25, w: 18, h: 45, hot: true }
	];

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let stepEls: HTMLElement[] = [];
	let continuousG = $state(0);
	let activeStepIndex = $state(0);
	let interactiveDecide = $state(false);
	let dragRatio = $state<number | null>(null);
	let dragAnchorG = 0;
	let isDragging = false;
	let loopCtrl: { triggerStaticFrame: () => void; destroy: () => void } | null = null;

	const currentStep = $derived(STORY_STEPS[activeStepIndex] ?? STORY_STEPS[0]);
	const pipelineProgress = $derived(Math.min(100, Math.max(0, (continuousG / 3) * 100)));
	const perceiveScanProgress = $derived(Math.min(1, Math.max(0.18, 0.25 + (1 - Math.min(1, continuousG)) * 0.75)));

	function jumpToStep(idx: number) {
		const target = stepEls[idx];
		if (!target) return;
		target.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}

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
				// Lock canvas render scene to the Decide calibration threshold plot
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
		<div class="story-grid relative grid grid-cols-1 gap-0 md:grid-cols-[1.18fr_0.82fr] md:gap-[clamp(24px,4vw,56px)]">
			<div class="stage-wrap sticky top-0 z-10 flex h-[54svh] items-center bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/95 to-transparent py-2 md:z-auto md:h-[100svh] md:bg-none md:py-0">
				<div class="flex h-full w-full flex-col overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surf)] shadow-[0_20px_50px_-32px_rgba(15,23,42,0.18)] md:h-[min(74svh,620px)] md:rounded-[24px]">
					<!-- Top instrument chrome -->
					<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surf)] px-4 py-2.5">
						<div class="flex items-center gap-2.5">
							<span class="font-mono text-xs font-semibold tracking-wider text-[var(--acc)]">
								{currentStep.indexLabel}
							</span>
							<span class="hidden text-xs font-medium text-[var(--mute)] sm:inline">
								{currentStep.statusChip}
							</span>
						</div>

						<div class="flex items-center gap-1.5">
							{#if activeStepIndex === 3}
								<button
									type="button"
									onclick={() => {
										interactiveDecide = !interactiveDecide;
										loopCtrl?.triggerStaticFrame();
									}}
									class="cursor-pointer rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
								>
									{interactiveDecide ? 'Show real ledger' : 'Simulate alpha'}
								</button>
							{/if}

							<div class="flex items-center gap-1" role="tablist" aria-label="Pipeline stage jump controls">
								{#each STORY_STEPS as step, idx (step.id)}
									<button
										type="button"
										onclick={() => jumpToStep(idx)}
										aria-label={`Jump to ${step.eyebrow}`}
										class={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-xs font-semibold transition-colors ${
											activeStepIndex === idx
												? 'bg-[var(--ink)] text-white'
												: 'text-[var(--mute)] hover:bg-[var(--bg)] hover:text-[var(--ink)]'
										}`}
									>
										0{idx + 1}
									</button>
								{/each}
							</div>
						</div>
					</div>

					<!-- Visual media viewport -->
					<div
						class="relative min-h-0 flex-1 overflow-hidden"
						style="background-color: {currentStep.surfaceBg};"
					>
						{#each STORY_STEPS as step, idx (step.id)}
							<div
								class={`absolute inset-0 flex items-center justify-center transition-opacity duration-400 ${
									activeStepIndex === idx ? 'opacity-100' : 'pointer-events-none opacity-0'
								}`}
							>
								{#if step.id === 'perceive'}
									<div class="relative flex h-full w-full items-center justify-center bg-white p-2 md:p-3">
										<div class="relative aspect-[1600/1060] max-h-full w-full overflow-hidden rounded-[10px]">
											<img
												src={step.imageSrc}
												alt={step.imageAlt}
												class="block h-full w-full object-cover"
											/>
											<!-- Vision scan beam + calibrated corner brackets aligned 1:1 to 1600x1060 image -->
											<svg
												viewBox="0 0 100 100"
												preserveAspectRatio="none"
												aria-hidden="true"
												class="pointer-events-none absolute inset-0 h-full w-full"
											>
												<line
													x1={perceiveScanProgress * 100}
													y1="0"
													x2={perceiveScanProgress * 100}
													y2="100"
													stroke="#2042D6"
													stroke-width="0.45"
													stroke-opacity="0.9"
												/>
												{#each PERCEIVE_BOXES as box}
													{@const c = box.hot ? '#E03E22' : '#2042D6'}
													<rect
														x={box.x}
														y={box.y}
														width={box.w}
														height={box.h}
														fill={c}
														fill-opacity="0.08"
														stroke={c}
														stroke-width="0.35"
													/>
												{/each}
											</svg>
											{#each PERCEIVE_BOXES as box}
												<span
													class={`pointer-events-none absolute -translate-y-full px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white ${
														box.hot ? 'bg-[var(--hot)]' : 'bg-[var(--acc)]'
													}`}
													style="left: {box.x}%; top: {box.y}%;"
												>
													{box.label} {box.score}
												</span>
											{/each}
										</div>
									</div>
								{:else}
									<img
										src={step.imageSrc}
										alt={step.imageAlt}
										loading={idx === 0 ? 'eager' : 'lazy'}
										class="h-full w-full object-contain p-2 md:p-3"
									/>
								{/if}
							</div>
						{/each}

						<!-- Interactive Decide threshold simulator mounted permanently so canvas sizing stays live -->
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
					</div>

					<!-- Bottom stage telemetry + continuous progress bar -->
					<div class="border-t border-[var(--line)] bg-[var(--surf)]">
						<div class="h-[2px] w-full bg-[var(--bg)]">
							<div
								class="h-full bg-[var(--acc)] transition-[width] duration-150"
								style="width: {pipelineProgress}%"
							></div>
						</div>
						<div class="flex items-center justify-between gap-3 px-4 py-2.5 text-xs font-medium text-[var(--mute)]">
							<span class="truncate">
								{activeStepIndex === 3 && interactiveDecide
									? 'Interactive calibration curve: drag the threshold line left or right'
									: currentStep.caption}
							</span>
							<span class="hidden shrink-0 font-mono text-[11px] text-[var(--ink)] sm:inline">
								{currentStep.id}
							</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Right column: structured 3-layer narrative + evidence strips filling space intentionally -->
			<div class="-mt-[4svh] pb-[10vh] pt-[46svh] md:mt-0 md:py-[6vh]">
				{#each STORY_STEPS as step, idx (step.id)}
					<div
						bind:this={stepEls[idx]}
						class={`flex min-h-[68svh] flex-col justify-center py-8 transition-opacity duration-400 md:min-h-[84svh] ${
							activeStepIndex === idx ? 'opacity-100' : 'opacity-28'
						}`}
					>
						<div class="mb-3 flex items-center gap-3">
							<span class="font-mono text-xs font-semibold tracking-wider uppercase text-[var(--acc)]">
								{step.eyebrow}
							</span>
						</div>

						<h2 class="font-display mb-4 text-[clamp(30px,3.6vw,46px)] leading-[1.08] font-bold tracking-[-0.02em] text-[var(--ink)]">
							{step.title}
						</h2>

						<p class="mb-6 max-w-[48ch] text-base leading-[1.68] text-[var(--mute)]">
							{step.body}
						</p>

						<div class="max-w-[52ch] rounded-[16px] border border-[var(--line)] bg-[var(--surf)] p-4 sm:p-5">
							<div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
								{#each step.metrics as metric}
									<div>
										<div class="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--mute)]">
											{metric.label}
										</div>
										<div
											class={`mt-1 text-sm font-semibold ${
												metric.accent ? 'text-[var(--acc)]' : 'text-[var(--ink)]'
											}`}
										>
											{metric.value}
										</div>
									</div>
								{/each}
							</div>

							<div class="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--line)] pt-3.5">
								{#each step.tags as tag}
									<span class="rounded-full bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--mute)]">
										{tag}
									</span>
								{/each}
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>
