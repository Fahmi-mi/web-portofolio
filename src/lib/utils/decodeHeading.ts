const SCRAMBLE_CHARS = '01<>/#%$&ABCDEFxz';

export function resolveScrambledText(target: string, progress: number): string {
	const clamped = Math.max(0, Math.min(1, progress));
	const resolvedCount = Math.floor(clamped * target.length);
	if (resolvedCount >= target.length) return target;

	let out = '';
	for (let i = 0; i < target.length; i++) {
		const ch = target[i];
		if (i < resolvedCount || ch === ' ' || ch === '\n') {
			out += ch;
		} else {
			out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
		}
	}
	return out;
}

/** Svelte action: scrambles a heading once when it reaches ~75% viewport visibility. */
export function decodeHeading(node: HTMLElement): { destroy: () => void } {
	const original = (node.textContent ?? '').trim();
	if (!original) return { destroy: () => {} };

	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduced) return { destroy: () => {} };

	node.setAttribute('aria-label', original);
	let rafId = 0;

	const runDecode = () => {
		node.style.minHeight = `${node.offsetHeight}px`;
		const start = performance.now();
		const duration = 650;

		const tick = (now: number) => {
			const progress = Math.min(1, (now - start) / duration);
			node.textContent = resolveScrambledText(original, progress);
			if (progress < 1) {
				rafId = window.requestAnimationFrame(tick);
			} else {
				node.textContent = original;
				node.style.minHeight = '';
			}
		};

		rafId = window.requestAnimationFrame(tick);
	};

	const observer = new IntersectionObserver(
		(entries) => {
			if (entries.some((e) => e.isIntersecting)) {
				observer.disconnect();
				runDecode();
			}
		},
		{ threshold: 0.75 }
	);
	observer.observe(node);

	return {
		destroy: () => {
			observer.disconnect();
			if (rafId) window.cancelAnimationFrame(rafId);
			node.textContent = original;
			node.style.minHeight = '';
		}
	};
}
