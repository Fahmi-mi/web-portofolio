<script lang="ts">
	import { onMount } from 'svelte';
	import {
		PALETTE,
		clamp01,
		createSeededRng,
		mountCanvasLoop,
		smoothstep
	} from '$lib/utils/canvasField';

	interface Props {
		pointerX: number;
		pointerY: number;
	}

	let { pointerX, pointerY }: Props = $props();

	let containerEl = $state<HTMLDivElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);

	onMount(() => {
		if (!canvasEl || !containerEl) return;
		const container = containerEl;
		const canvas = canvasEl;

		const count = window.innerWidth < 700 ? 900 : 1500;
		const rand = createSeededRng(5);

		const nx = new Float32Array(count);
		const ny = new Float32Array(count);
		const nz = new Float32Array(count);
		const cxArr = new Float32Array(count);
		const cyArr = new Float32Array(count);
		const czArr = new Float32Array(count);
		const kx = new Float32Array(count);
		const ky = new Float32Array(count);
		const kz = new Float32Array(count);
		const delay = new Float32Array(count);
		const clusterColors: string[] = [];
		const knotColors: string[] = [];

		const centers = [
			[0.8, 0.3, 0],
			[-0.7, 0.5, 0.3],
			[0.1, -0.8, 0.4],
			[-0.3, -0.2, -0.8],
			[0.4, 0.1, 0.8]
		];
		// Cohesive scientific manifold palette: deep cobalt, teal, warm vermilion, steel sky, amber
		const clusterPalette = ['#2042D6', '#0F766E', '#E03E22', '#3B82F6', '#D97706'];

		for (let i = 0; i < count; i++) {
			nx[i] = (rand() * 2 - 1) * 1.25;
			ny[i] = (rand() * 2 - 1) * 1.25;
			nz[i] = (rand() * 2 - 1) * 1.25;

			const k = i % 5;
			const center = centers[k];
			const g3 = () => (rand() + rand() + rand() - 1.5) * 0.34;
			cxArr[i] = center[0] + g3();
			cyArr[i] = center[1] + g3();
			czArr[i] = center[2] + g3();
			clusterColors.push(clusterPalette[k]);

			const s = rand() * Math.PI * 2;
			const q = 2 + Math.cos(3 * s);
			kx[i] = q * Math.cos(2 * s) * 0.33 + g3() * 0.12;
			ky[i] = q * Math.sin(2 * s) * 0.33 + g3() * 0.12;
			kz[i] = Math.sin(3 * s) * 0.33 + g3() * 0.12;

			// Smooth cobalt -> teal -> warm vermilion sweep across torus knot phase
			const phase = s / (Math.PI * 2);
			const hue = 175 + Math.sin(phase * Math.PI * 2) * 38;
			knotColors.push(`hsl(${hue.toFixed(0)} 72% 44%)`);
			delay[i] = rand();
		}

		let smoothProgress = 0;

		const ctrl = mountCanvasLoop(canvas, (ctx, w, h, t) => {
			const rect = container.getBoundingClientRect();
			const targetP = clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight));
			smoothProgress += (targetP - smoothProgress) * 0.085;

			const cx = w / 2;
			const cy = h / 2;
			const scalePx = Math.min(w, h) * 0.4;
			const mx = pointerX > 0 ? pointerX / Math.max(1, window.innerWidth) - 0.5 : 0;
			const my = pointerY > 0 ? pointerY / Math.max(1, window.innerHeight) - 0.5 : 0;

			const yaw = t * 0.18 + smoothProgress * 2.4 + mx * 1.2;
			const pitch = 0.35 + my * 0.5 + Math.sin(t * 0.2) * 0.08;
			const cosY = Math.cos(yaw);
			const sinY = Math.sin(yaw);
			const cosP = Math.cos(pitch);
			const sinP = Math.sin(pitch);

			const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scalePx * 1.5);
			glow.addColorStop(0, 'rgba(32, 66, 214, 0.12)');
			glow.addColorStop(1, 'rgba(32, 66, 214, 0)');
			ctx.globalAlpha = smoothProgress;
			ctx.fillStyle = glow;
			ctx.fillRect(0, 0, w, h);

			for (let i = 0; i < count; i++) {
				const a = smoothstep(clamp01((smoothProgress - 0.06 - delay[i] * 0.22) / 0.3));
				const b = smoothstep(clamp01((smoothProgress - 0.55 - delay[i] * 0.18) / 0.28));

				let X = nx[i] + (cxArr[i] - nx[i]) * a;
				let Y = ny[i] + (cyArr[i] - ny[i]) * a;
				let Z = nz[i] + (czArr[i] - nz[i]) * a;
				X += (kx[i] - X) * b;
				Y += (ky[i] - Y) * b;
				Z += (kz[i] - Z) * b;

				const wobble = (1 - a) * 0.04;
				X += Math.sin(t * 1.4 + i) * wobble;
				Y += Math.cos(t * 1.2 + i * 1.3) * wobble;

				const x1 = X * cosY + Z * sinY;
				const z1 = -X * sinY + Z * cosY;
				const y1 = Y * cosP - z1 * sinP;
				const z2 = Y * sinP + z1 * cosP;
				const proj = 2.4 / (2.4 + z2);

				ctx.globalAlpha = clamp01((0.22 + 0.6 * a) * (0.5 + 0.5 * proj));
				ctx.fillStyle = b > 0.5 ? knotColors[i] : a > 0.15 ? clusterColors[i] : '#8B94A8';
				ctx.beginPath();
				ctx.arc(cx + x1 * scalePx * proj, cy + y1 * scalePx * proj, (1 + 1.5 * (0.4 + 0.6 * a)) * proj, 0, Math.PI * 2);
				ctx.fill();
			}
		});

		return () => ctrl.destroy();
	});
</script>

<div id="cloud" bind:this={containerEl} aria-hidden="true" class="relative h-[260svh]">
	<div
		class="sticky top-0 h-[100svh] overflow-hidden"
		style="background: radial-gradient(ellipse at 50% 50%, #ffffff 0%, var(--bg) 72%);"
	>
		<canvas bind:this={canvasEl} class="block h-full w-full"></canvas>
	</div>
</div>
