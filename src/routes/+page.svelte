<script lang="ts">
	import { onMount } from 'svelte';
	import HeroField from '$lib/components/HeroField.svelte';
	import StoryPipeline from '$lib/components/StoryPipeline.svelte';
	import EmbeddingCloud from '$lib/components/EmbeddingCloud.svelte';
	import AboutProjects from '$lib/components/AboutProjects.svelte';
	import ExperienceTimeline from '$lib/components/ExperienceTimeline.svelte';
	import ToolsMarquee from '$lib/components/ToolsMarquee.svelte';
	import ContactFooter from '$lib/components/ContactFooter.svelte';
	import { clamp01, computeGlobalConfidence } from '$lib/utils/canvasField';

	let confidence = $state(0.1);
	let pointerX = $state(-999);
	let pointerY = $state(-999);

	onMount(() => {
		let rafPending = false;
		const syncConfidence = () => {
			rafPending = false;
			const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
			const ratio = maxScroll > 0 ? clamp01(window.scrollY / maxScroll) : 0;
			confidence = computeGlobalConfidence(ratio);
		};

		const onScroll = () => {
			if (!rafPending) {
				rafPending = true;
				window.requestAnimationFrame(syncConfidence);
			}
		};

		const onPointerMove = (e: PointerEvent) => {
			pointerX = e.clientX;
			pointerY = e.clientY;
		};

		syncConfidence();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', syncConfidence, { passive: true });
		window.addEventListener('pointermove', onPointerMove, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', syncConfidence);
			window.removeEventListener('pointermove', onPointerMove);
		};
	});
</script>

<svelte:head>
	<title>Fahmi Haqqul Ihsan</title>
</svelte:head>

<HeroField {confidence} {pointerX} {pointerY} />
<main>
	<StoryPipeline />
	<EmbeddingCloud {pointerX} {pointerY} />
	<AboutProjects />
	<ExperienceTimeline />
	<ToolsMarquee />
	<ContactFooter {confidence} {pointerX} {pointerY} />
</main>
