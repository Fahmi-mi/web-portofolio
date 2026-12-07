import { PALETTE, clamp01, createSeededRng } from '$lib/utils/canvasField';

export interface StoryMetric {
	label: string;
	value: string;
	accent?: boolean;
}

export interface StoryStepItem {
	id: 'perceive' | 'read' | 'reason' | 'decide';
	indexLabel: string;
	eyebrow: string;
	statusChip: string;
	title: string;
	body: string;
	caption: string;
	imageSrc: string;
	imageAlt: string;
	surfaceBg: string;
	metrics: StoryMetric[];
	tags: string[];
}

export const STORY_STEPS: StoryStepItem[] = [
	{
		id: 'perceive',
		indexLabel: '01 / 04',
		eyebrow: 'Perceive · Signal Ingestion',
		statusChip: '4 detections · PPE & person bounds',
		title: 'Raw signal comes in.',
		body: 'Unstructured frames, sensor ticks, and ragged CSVs are noisy by default. The ingestion layer turns raw pixels and stream payloads into typed observations with calibrated spatial and structural bounds.',
		caption: 'Computer vision detection pass over real field footage',
		imageSrc: '/media/perceive.webp',
		imageAlt: 'Construction workers detected with corner brackets on helmet, vest, and person regions',
		surfaceBg: '#FFFFFF',
		metrics: [
			{ label: 'Input shapes', value: 'Frames, ticks, tabular logs' },
			{ label: 'Normalized output', value: 'Typed events + bbox confidence', accent: true }
		],
		tags: ['Detection bounds', 'Schema validation', 'Protobuf / Parquet']
	},
	{
		id: 'read',
		indexLabel: '02 / 04',
		eyebrow: 'Read · Grounding & Cost Routing',
		statusChip: 'Risk 0.1889 < tau 0.2956 · PASS',
		title: 'Context decides what matters.',
		body: 'Before paying frontier-model latency, the gateway checks grounding evidence across NLI entailment, contradiction, FAISS semantic similarity, and entity overlap to score whether a Tier-1 model is safe.',
		caption: 'Conformal LLM Router: Live Query & Risk Playground telemetry',
		imageSrc: '/media/read.webp',
		imageAlt: 'Conformal LLM Router Live Playground evaluating NLI entailment 97.2%, cosine similarity 0.825, and routing to Tier-1 Groq',
		surfaceBg: '#F6F5F0',
		metrics: [
			{ label: 'Grounded signal', value: '97.2% NLI entailment · 0.825 cosine', accent: true },
			{ label: 'Routed tier', value: 'Tier-1 Groq at $0.00002 / query' }
		],
		tags: ['FAISS cache', 'MAPIE risk score', 'FastAPI gateway']
	},
	{
		id: 'reason',
		indexLabel: '03 / 04',
		eyebrow: 'Reason · Distributed Runtime',
		statusChip: 'Go + NATS · 5-stage LangGraph',
		title: 'Signals travel through layers.',
		body: 'Real reliability lives in system boundaries. EquiSentinel streams anomalies from Go publishers through NATS JetStream and TimescaleDB into a 5-stage LangGraph worker and 4 scheduled Airflow DAGs.',
		caption: 'EquiSentinel full system topology: Go, NATS, Airflow, and LangGraph',
		imageSrc: '/media/reason.webp',
		imageAlt: 'EquiSentinel architecture diagram connecting Simulator, NATS JetStream, TimescaleDB, Go Gateway, 5-stage LangGraph AI worker, Airflow ETL DAGs, and SvelteKit UI',
		surfaceBg: '#FFFFFF',
		metrics: [
			{ label: 'Streaming core', value: 'Go Gateway + NATS JetStream' },
			{ label: 'Reasoning & ETL', value: '5-stage LangGraph + 4 Airflow DAGs', accent: true }
		],
		tags: ['TimescaleDB', 'Redis 5m cache', 'SvelteKit WebSocket']
	},
	{
		id: 'decide',
		indexLabel: '04 / 04',
		eyebrow: 'Decide · Calibrated Guardrails',
		statusChip: 'RAGTruth FAR 4.15% at alpha=0.10',
		title: 'Only accept what is calibrated.',
		body: 'A split conformal guardrail sets the empirical acceptance cutoff from data instead of guesswork. On RAGTruth false-accepts fell from 13.52% to 1.96% (alpha=0.05), while RouterBench kept 96.14% frontier quality.',
		caption: 'Conformal LLM Router: Executive Overview & Risk Calibration ledger',
		imageSrc: '/media/decide.webp',
		imageAlt: 'Conformal LLM Router Executive Overview showing Pareto Cost-Quality Frontier and RAGTruth conformal calibration curve',
		surfaceBg: '#F6F5F0',
		metrics: [
			{ label: 'RAGTruth (n=2,700)', value: 'False-accept 13.52% down to 1.96%', accent: true },
			{ label: 'RouterBench (n=7,214)', value: '96.14% quality · 8.50% saved' }
		],
		tags: ['Split conformal', 'Audit ledger', 'Controlled abstention']
	}
];

export function computeContinuousSceneIndex(
	refY: number,
	step0CenterY: number,
	step1CenterY: number
): number {
	const span = step1CenterY - step0CenterY;
	if (Math.abs(span) < 1) return 0;
	return clamp01((refY - step0CenterY) / span + 0.5, 0, 3.9999);
}

export function computeDecideFalseAcceptRate(progress: number): number {
	return 13.52 - 11.56 * clamp01(progress * 1.1);
}

const TOKENS = ['Is', 'this', 'answer', 'safe', 'to', 'ship', 'today'];
const LAYERS = [4, 6, 8, 6, 4, 2];

const scatterRng = createSeededRng(11);
const SCATTER_POINTS = Array.from({ length: 90 }, () => {
	const s = scatterRng();
	return { s, y: scatterRng(), bad: scatterRng() > 0.2 + 0.75 * s };
});

function drawHeaderNumber(
	ctx: CanvasRenderingContext2D,
	width: number,
	metric: string,
	label: string,
	alpha: (v: number) => void
) {
	alpha(1);
	ctx.textAlign = 'left';
	ctx.textBaseline = 'middle';
	ctx.fillStyle = PALETTE.ink;
	ctx.font = `800 ${Math.min(46, Math.round(width / 9))}px "Bricolage Grotesque", sans-serif`;
	ctx.fillText(metric, 30, 36);
	ctx.fillStyle = PALETTE.mute;
	ctx.font = '500 12px Figtree, sans-serif';
	ctx.fillText(label, 30, 66);
}

function drawPerceiveScene(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	p: number,
	al: (v: number) => void
) {
	const gy = h * 0.78;
	ctx.fillStyle = PALETTE.line;
	for (let i = 14; i < w; i += 22) {
		for (let j = 14; j < h; j += 22) {
			ctx.fillRect(i, j, 1.5, 1.5);
		}
	}

	al(0.4);
	ctx.strokeStyle = PALETTE.mute;
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(0, gy);
	ctx.lineTo(w, gy);
	ctx.stroke();

	const boxAlpha = clamp01((p - 0.2) * 4);
	const lanes = [
		{ b: 0.2, bw: 0.12, bh: 0.38, label: 'person', car: false },
		{ b: 0.52, bw: 0.28, bh: 0.2, label: 'vehicle', car: true },
		{ b: 0.82, bw: 0.09, bh: 0.26, label: 'person', car: false }
	];

	lanes.forEach((obj, i) => {
		const cx = (obj.b + Math.sin(t * 0.35 + i * 2) * 0.035 + p * 0.03) * w;
		const bw = obj.bw * w;
		const bh = obj.bh * h;
		const top = gy - bh;
		const left = cx - bw / 2;

		ctx.fillStyle = PALETTE.ink;
		ctx.strokeStyle = PALETTE.ink;
		ctx.lineWidth = 1.5;
		al(0.12);
		if (!obj.car) {
			ctx.beginPath();
			ctx.arc(cx, top + bw * 0.22, bw * 0.22, 0, Math.PI * 2);
			ctx.fill();
			ctx.beginPath();
			ctx.roundRect(cx - bw * 0.22, top + bw * 0.5, bw * 0.44, bh - bw * 0.5, 6);
			ctx.fill();
			al(0.5);
			ctx.stroke();
		} else {
			ctx.beginPath();
			ctx.roundRect(left, top + bh * 0.3, bw, bh * 0.55, 8);
			ctx.fill();
			ctx.beginPath();
			ctx.roundRect(cx - bw * 0.28, top, bw * 0.56, bh * 0.4, 6);
			ctx.fill();
			al(0.5);
			ctx.stroke();
		}

		al(boxAlpha * 0.1);
		ctx.fillStyle = PALETTE.hot;
		ctx.fillRect(left - 6, top - 6, bw + 12, bh + 12);
		al(boxAlpha);
		ctx.strokeStyle = PALETTE.hot;
		ctx.lineWidth = 2;
		ctx.strokeRect(left - 6, top - 6, bw + 12, bh + 12);

		const score = (0.5 + 0.46 * clamp01((p - 0.2) * 2.2)).toFixed(2);
		const tag = `${obj.label} ${score}`;
		ctx.font = '600 12px Figtree, sans-serif';
		ctx.textBaseline = 'middle';
		const tw = ctx.measureText(tag).width;
		const lx = Math.min(w - tw - 16, Math.max(4, left - 6));
		ctx.fillStyle = PALETTE.hot;
		ctx.fillRect(lx, top - 26, tw + 12, 20);
		ctx.fillStyle = '#FFFFFF';
		ctx.fillText(tag, lx + 6, top - 16);
	});

	const sx = p * w;
	const grad = ctx.createLinearGradient(sx - 90, 0, sx, 0);
	grad.addColorStop(0, 'rgba(32, 66, 214, 0)');
	grad.addColorStop(1, PALETTE.acc);
	al(0.18);
	ctx.fillStyle = grad;
	ctx.fillRect(sx - 90, 0, 90, h);
	al(0.8);
	ctx.fillStyle = PALETTE.acc;
	ctx.fillRect(sx, 0, 2, h);

	drawHeaderNumber(ctx, w, `${Math.round(boxAlpha * 3)} objects`, 'found in the frame', al);
}

function drawReadScene(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	p: number,
	al: (v: number) => void
) {
	ctx.font = '500 14px Figtree, sans-serif';
	const totalAt14 =
		TOKENS.reduce((acc, s) => acc + ctx.measureText(s).width + 22, 0) + 7 * (TOKENS.length - 1);
	const fs = Math.max(9, Math.min(17, (14 * (w - 44)) / totalAt14));
	ctx.font = `500 ${fs}px Figtree, sans-serif`;
	ctx.textBaseline = 'middle';
	ctx.textAlign = 'center';

	const pad = fs * 0.8;
	const gap = 7;
	const ws = TOKENS.map((s) => ctx.measureText(s).width + pad * 2);
	const totalW = ws.reduce((a, b) => a + b, 0) + gap * (TOKENS.length - 1);

	let px = (w - totalW) / 2;
	const cy = h * 0.46;
	const ch = fs * 2.3;
	const cx: number[] = [];
	ws.forEach((v) => {
		cx.push(px + v / 2);
		px += v + gap;
	});

	const q = Math.min(TOKENS.length - 1, Math.floor(p * TOKENS.length));
	const weights = TOKENS.map((_, j) =>
		j === q ? 0 : 0.1 + 0.9 * Math.pow(Math.sin(j * 1.9 + q * 2.7 + 1) * 0.5 + 0.5, 2)
	);

	TOKENS.forEach((_, j) => {
		if (j === q) return;
		const a = cx[q];
		const b = cx[j];
		const arcH = Math.min(h * 0.26, Math.abs(a - b) * 0.5 + 16);
		ctx.beginPath();
		ctx.moveTo(a, cy - ch / 2);
		ctx.quadraticCurveTo((a + b) / 2, cy - ch / 2 - arcH * 1.7, b, cy - ch / 2);
		ctx.strokeStyle = PALETTE.acc;
		al(0.15 + 0.8 * weights[j]);
		ctx.lineWidth = 1 + 4 * weights[j];
		ctx.stroke();
	});

	al(1);
	TOKENS.forEach((tok, j) => {
		const left = cx[j] - ws[j] / 2;
		ctx.beginPath();
		ctx.roundRect(left, cy - ch / 2, ws[j], ch, 9);
		if (j === q) {
			ctx.fillStyle = PALETTE.acc;
			ctx.fill();
			ctx.fillStyle = '#FFFFFF';
		} else {
			ctx.fillStyle = PALETTE.surf;
			ctx.fill();
			ctx.strokeStyle = PALETTE.line;
			ctx.lineWidth = 1.2;
			ctx.stroke();
			ctx.fillStyle = PALETTE.ink;
		}
		ctx.fillText(tok, cx[j], cy + 0.5);

		ctx.fillStyle = PALETTE.line;
		ctx.fillRect(left + 4, cy + ch / 2 + 9, ws[j] - 8, 4);
		ctx.fillStyle = PALETTE.acc;
		ctx.fillRect(left + 4, cy + ch / 2 + 9, (ws[j] - 8) * weights[j], 4);

		for (let r = 0; r < 3; r++) {
			al(0.1 + 0.6 * weights[j] * (0.5 + 0.5 * Math.sin(j * 3 + r * 2 + t)));
			ctx.fillStyle = PALETTE.acc;
			ctx.fillRect(left + 4, cy + ch / 2 + 22 + r * 8, ws[j] - 8, 5);
		}
		al(1);
	});

	const my = cy + ch / 2 + 64;
	const mz = Math.max(40, Math.min(w * 0.5, h * 0.28, 230, h - 46 - my));
	const mc = mz / TOKENS.length;
	const m0 = (w - mz) / 2;

	TOKENS.forEach((_, i) => {
		const rowW = TOKENS.map((__, j) =>
			i === j ? 0 : 0.1 + 0.9 * Math.pow(Math.sin(j * 1.9 + i * 2.7 + 1) * 0.5 + 0.5, 2)
		);
		const rowSum = rowW.reduce((a, b) => a + b, 0);
		rowW.forEach((v, j) => {
			al(Math.min(1, 0.06 + (0.9 * v) / rowSum * 2.2 * (i === q ? 1 : 0.55)));
			ctx.fillStyle = PALETTE.acc;
			ctx.fillRect(m0 + j * mc + 1, my + i * mc + 1, mc - 2, mc - 2);
		});
	});

	al(1);
	ctx.strokeStyle = PALETTE.acc;
	ctx.lineWidth = 1.5;
	ctx.strokeRect(m0 - 1, my + q * mc - 1, mz + 2, mc + 2);

	const weightSum = weights.reduce((a, b) => a + b, 0);
	const maxIdx = weights.indexOf(Math.max(...weights));
	drawHeaderNumber(
		ctx,
		w,
		`${((weights[maxIdx] / weightSum) * 100).toFixed(0)}%`,
		`attention on \u201c${TOKENS[maxIdx]}\u201d`,
		al
	);
}

function drawReasonScene(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	p: number,
	al: (v: number) => void
) {
	const wavefront = clamp01(p * 1.4) * (LAYERS.length - 1);
	const topY = 92;
	const botY = h - 58;
	const pos = (layerIdx: number, nodeIdx: number) => ({
		x: 34 + (layerIdx / (LAYERS.length - 1)) * (w - 130),
		y:
			topY +
			((nodeIdx + 1) / (LAYERS[layerIdx] + 1)) * (botY - topY) +
			Math.sin(t * 0.8 + layerIdx * 2 + nodeIdx) * 4
	});

	ctx.lineWidth = 1.2;
	for (let l = 0; l < LAYERS.length - 1; l++) {
		for (let i = 0; i < LAYERS[l]; i++) {
			for (let j = 0; j < LAYERS[l + 1]; j++) {
				const a = pos(l, i);
				const b = pos(l + 1, j);
				const k = clamp01(wavefront - l);
				ctx.strokeStyle = k > 0 ? PALETTE.acc : PALETTE.line;
				al(k > 0 ? 0.12 + 0.5 * k : 1);
				ctx.beginPath();
				ctx.moveTo(a.x, a.y);
				ctx.lineTo(b.x, b.y);
				ctx.stroke();
			}
		}
	}

	al(1);
	for (let l = 0; l < LAYERS.length; l++) {
		for (let i = 0; i < LAYERS[l]; i++) {
			const node = pos(l, i);
			const active = clamp01(1 - Math.abs(l - wavefront) * 1.1);
			const seen = l < wavefront ? 0.35 : 0;
			const r = 6 + active * 4;

			ctx.fillStyle = PALETTE.surf;
			ctx.strokeStyle = PALETTE.ink;
			ctx.lineWidth = 1.6;
			ctx.beginPath();
			ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();

			const hotAccept = l === LAYERS.length - 1 && i === 0 && p > 0.72;
			al(Math.max(active, seen, hotAccept ? 1 : 0));
			ctx.fillStyle = hotAccept ? PALETTE.hot : PALETTE.acc;
			ctx.beginPath();
			ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
			ctx.fill();
			al(1);

			if (l === LAYERS.length - 1) {
				ctx.fillStyle = PALETTE.mute;
				ctx.font = '500 13px Figtree, sans-serif';
				ctx.textBaseline = 'middle';
				ctx.textAlign = 'left';
				ctx.fillText(i ? 'reject' : 'accept', node.x + 20, node.y);
			}
		}
	}

	ctx.fillStyle = PALETTE.mute;
	ctx.font = '500 12px Figtree, sans-serif';
	ctx.textAlign = 'left';
	ctx.fillText('input', 22, botY + 14);
	ctx.fillText('output', 34 + (w - 130) - 14, botY + 14);

	drawHeaderNumber(
		ctx,
		w,
		`layer ${Math.min(LAYERS.length, Math.floor(wavefront) + 1)} / ${LAYERS.length}`,
		'signal moving forward',
		al
	);
}

function drawDecideScene(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	_t: number,
	p: number,
	al: (v: number) => void,
	dragRatio: number | null
) {
	const pp = dragRatio !== null ? dragRatio : clamp01(p * 1.5);
	const left = 30;
	const bot = 52;
	const top = 84;
	const right = 18;
	const X = (v: number) => left + v * (w - left - right);
	const Y = (v: number) => top + (1 - v) * (h - top - bot);
	const th = 0.06 + 0.82 * pp;

	ctx.strokeStyle = PALETTE.line;
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(left, top);
	ctx.lineTo(left, h - bot);
	ctx.lineTo(w - right, h - bot);
	ctx.stroke();

	ctx.font = '500 12px Figtree, sans-serif';
	ctx.fillStyle = PALETTE.mute;
	ctx.textBaseline = 'middle';
	ctx.textAlign = 'left';
	ctx.fillText('model confidence', left, h - 38);

	SCATTER_POINTS.forEach((pt) => {
		const accepted = pt.s >= th;
		al(accepted ? 0.95 : 0.2);
		ctx.fillStyle = accepted ? (pt.bad ? PALETTE.hot : PALETTE.acc) : PALETTE.ink;
		ctx.beginPath();
		ctx.arc(X(pt.s), Y(pt.y), accepted ? 4.2 : 3, 0, Math.PI * 2);
		ctx.fill();
	});

	al(1);
	ctx.setLineDash([5, 5]);
	ctx.strokeStyle = PALETTE.ink;
	ctx.beginPath();
	ctx.moveTo(X(th), top - 8);
	ctx.lineTo(X(th), h - bot);
	ctx.stroke();
	ctx.setLineDash([]);

	ctx.fillStyle = PALETTE.ink;
	ctx.beginPath();
	ctx.arc(X(th), top - 8, 8, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#FFFFFF';
	ctx.fillRect(X(th) - 3, top - 11, 2, 6);
	ctx.fillRect(X(th) + 1, top - 11, 2, 6);

	if (dragRatio === null && p > 0.3) {
		ctx.fillStyle = PALETTE.mute;
		ctx.font = '500 12px Figtree, sans-serif';
		ctx.fillText(
			'drag the line',
			X(th) + 100 > w - 8 ? X(th) - 96 : X(th) + 14,
			top - 8
		);
	}

	drawHeaderNumber(ctx, w, `${computeDecideFalseAcceptRate(pp).toFixed(2)}%`, 'false-accept rate', al);

	ctx.font = '500 12px Figtree, sans-serif';
	ctx.textAlign = 'left';
	ctx.fillStyle = PALETTE.hot;
	ctx.fillText('wrong but accepted', w - right - 118, 26);
	ctx.fillStyle = PALETTE.acc;
	ctx.fillText('right and accepted', w - right - 118, 46);
}

export function renderStoryScene(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	continuousG: number,
	dragRatio: number | null
): number {
	const k = Math.min(3, Math.floor(continuousG));
	const p = continuousG - k;
	const fade = clamp01(Math.min(k ? p / 0.12 : 1, k < 3 ? (1 - p) / 0.12 : 1));
	const al = (v: number) => {
		ctx.globalAlpha = fade * v;
	};

	al(1);
	if (k === 0) drawPerceiveScene(ctx, w, h, t, p, al);
	else if (k === 1) drawReadScene(ctx, w, h, t, p, al);
	else if (k === 2) drawReasonScene(ctx, w, h, t, p, al);
	else drawDecideScene(ctx, w, h, t, p, al, dragRatio);

	return k;
}
