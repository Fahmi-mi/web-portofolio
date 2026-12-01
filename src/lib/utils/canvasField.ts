export const PALETTE = {
	bg: '#F6F8FC',
	surf: '#FFFFFF',
	ink: '#0F172A',
	mute: '#525E75',
	line: '#DCE3EE',
	acc: '#2042D6',
	hot: '#E03E22'
} as const;

export function clamp01(value: number, min = 0, max = 1): number {
	return Math.max(min, Math.min(max, value));
}

export function smoothstep(v: number): number {
	return v * v * (3 - 2 * v);
}

export function createSeededRng(seed: number): () => number {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function computeGlobalConfidence(scrollProgress: number): number {
	return 0.1 + 0.88 * clamp01(scrollProgress);
}

/** Shared canvas animation lifecycle: DPR capped at 2, pauses offscreen, honors reduced motion. */
export function mountCanvasLoop(
	canvas: HTMLCanvasElement,
	draw: (ctx: CanvasRenderingContext2D, width: number, height: number, timeSec: number) => void
): { triggerStaticFrame: () => void; destroy: () => void } {
	const ctx = canvas.getContext('2d');
	if (!ctx) return { triggerStaticFrame: () => {}, destroy: () => {} };

	const media = window.matchMedia('(prefers-reduced-motion: reduce)');
	let reduced = media.matches;
	let width = 0;
	let height = 0;
	let visible = false;
	let rafId = 0;

	const resize = () => {
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		width = Math.max(1, rect.width);
		height = Math.max(1, rect.height);
		const targetW = Math.round(width * dpr);
		const targetH = Math.round(height * dpr);
		if (canvas.width !== targetW || canvas.height !== targetH) {
			canvas.width = targetW;
			canvas.height = targetH;
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	};

	const renderFrame = (timeMs: number) => {
		if (!width || !height) return;
		ctx.clearRect(0, 0, width, height);
		ctx.globalAlpha = 1;
		draw(ctx, width, height, reduced ? 2 : timeMs / 1000);
	};

	const loop = (now: number) => {
		if (!visible || document.hidden || reduced) {
			rafId = 0;
			return;
		}
		renderFrame(now);
		rafId = window.requestAnimationFrame(loop);
	};

	const start = () => {
		if (rafId) window.cancelAnimationFrame(rafId);
		if (reduced) {
			renderFrame(2000);
		} else if (visible && !document.hidden) {
			rafId = window.requestAnimationFrame(loop);
		}
	};

	resize();
	renderFrame(2000);

	const onResize = () => {
		resize();
		if (reduced || !rafId) renderFrame(2000);
	};
	window.addEventListener('resize', onResize, { passive: true });

	const io = new IntersectionObserver(
		(entries) => {
			visible = entries.some((entry) => entry.isIntersecting);
			if (visible) start();
			else if (rafId) {
				window.cancelAnimationFrame(rafId);
				rafId = 0;
			}
		},
		{ threshold: 0.02 }
	);
	io.observe(canvas);

	const onMotion = (e: MediaQueryListEvent) => {
		reduced = e.matches;
		start();
	};
	media.addEventListener('change', onMotion);

	const onScrollStatic = () => {
		if (reduced && visible) renderFrame(2000);
	};
	window.addEventListener('scroll', onScrollStatic, { passive: true });

	return {
		triggerStaticFrame: () => {
			if (reduced || !rafId) renderFrame(2000);
		},
		destroy: () => {
			if (rafId) window.cancelAnimationFrame(rafId);
			window.removeEventListener('resize', onResize);
			window.removeEventListener('scroll', onScrollStatic);
			io.disconnect();
			media.removeEventListener('change', onMotion);
		}
	};
}

/** Shared interactive Hero/Contact dot field driven by spatial jitter (1 - confidence)^2 and pointer repulsion. */
export function drawDotField(
	ctx: CanvasRenderingContext2D,
	canvas: HTMLCanvasElement,
	width: number,
	height: number,
	timeSec: number,
	pointerX: number,
	pointerY: number,
	confidence: number
): void {
	const rect = canvas.getBoundingClientRect();
	const mx = pointerX - rect.left;
	const my = pointerY - rect.top;
	const gap = 28;
	const radius = 150;
	const jitterAmp = (1 - confidence) * (1 - confidence) * 14;

	for (let i = gap / 2; i < width; i += gap) {
		for (let j = gap / 2; j < height; j += gap) {
			const dx = i - mx;
			const dy = j - my;
			const d = Math.hypot(dx, dy);
			const k = d < radius ? 1 - d / radius : 0;
			const ang = Math.atan2(dy, dx);
			const push = k * k * 22;

			const wave = Math.sin(i * 0.012 + j * 0.015 + timeSec * 0.9);
			const rawSeed = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
			const frac = rawSeed - Math.floor(rawSeed);
			const jx = Math.sin(timeSec * 1.3 + frac * Math.PI * 2) * jitterAmp;
			const jy = Math.cos(timeSec * 1.1 + frac * Math.PI * 2) * jitterAmp;

			ctx.globalAlpha = (0.13 + 0.08 * wave * (1 - confidence * 0.6) + k * 0.72) * (0.7 + 0.3 * confidence);
			ctx.fillStyle = k > 0.05 ? PALETTE.acc : PALETTE.ink;
			ctx.beginPath();
			ctx.arc(
				i + jx + Math.cos(ang) * push,
				j + jy + Math.sin(ang) * push,
				1.5 + k * 3 + (1 - confidence) * frac * 1.6,
				0,
				Math.PI * 2
			);
			ctx.fill();
		}
	}
}
