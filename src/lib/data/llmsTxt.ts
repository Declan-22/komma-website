import type { BlogPostSummary } from './blogFormat.ts';
import type { ComparisonPage } from './comparisons.ts';
import {
	KOMMA_SPECS,
	PLATFORM_MANIFEST,
	RELEASE_VERSION,
	VERIFIED_MODELS,
	type VerifiedModelSpec
} from './kommaSpecs.ts';
import type { UseCasePage } from './useCases.ts';

export const SITE_ORIGIN = 'https://komma.so';

export const LLMS_MARKDOWN_HEADERS = {
	'Content-Type': 'text/markdown; charset=utf-8',
	'Cache-Control': 'public, max-age=3600'
} as const;

export const LLMS_DISCOVERY_LINK_HEADER =
	`<${SITE_ORIGIN}/llms.txt>; rel="alternate"; type="text/markdown", ` +
	`<${SITE_ORIGIN}/llms-full.txt>; rel="alternate"; type="text/markdown"`;

export interface LlmsContentInputs {
	comparisons?: readonly ComparisonPage[];
	useCases?: readonly UseCasePage[];
	blogPosts?: readonly BlogPostSummary[];
}

function formatModelsLine(models: readonly VerifiedModelSpec[]): string {
	return models.map((model) => `${model.name} (${model.size})`).join(', ');
}

export function buildLlmsTxtMarkdown(inputs: LlmsContentInputs = {}): string {
	const comparisons = inputs.comparisons ?? [];
	const useCases = inputs.useCases ?? [];
	const publishedPosts = (inputs.blogPosts ?? []).filter((post) => !post.draft);

	const transcriptionModels = VERIFIED_MODELS.filter((m) => m.category === 'transcription');
	const diarizationModels = VERIFIED_MODELS.filter((m) => m.category === 'diarization');
	const enhancementModels = VERIFIED_MODELS.filter((m) => m.category === 'enhancement');

	const seenUrls = new Set<string>([
		`${SITE_ORIGIN}/llms-full.txt`,
		`${SITE_ORIGIN}/`,
		`${SITE_ORIGIN}/download`,
		`${SITE_ORIGIN}/pricing`,
		`${SITE_ORIGIN}/models`,
		`${SITE_ORIGIN}/security`,
		`${SITE_ORIGIN}/privacy`,
		`${SITE_ORIGIN}/terms`,
		`${SITE_ORIGIN}/support`,
		`${SITE_ORIGIN}/vs`,
		`${SITE_ORIGIN}/use-cases`,
		`${SITE_ORIGIN}/blog`,
		`${SITE_ORIGIN}/rss.xml`
	]);

	const lines: string[] = [
		'# Komma',
		'',
		`> Offline-first native desktop app for ${PLATFORM_MANIFEST.summary} combining system-wide voice typing, local AI meeting notes, live speaker diarization, and calendar sync.`,
		'',
		`Komma (v${RELEASE_VERSION}) runs 100% locally on your own hardware using native Rust and GPUI. It uploads 0 KB of audio to the cloud, never joins calls with a bot, sits around 30 MB of RAM at idle, and unloads local models automatically when finished.`,
		'',
		`For the complete technical reference (architecture pillars, local models, security controls, comparisons, use cases, blog summaries, and full FAQs), see [llms-full.txt](${SITE_ORIGIN}/llms-full.txt).`,
		'',
		'## Pricing & Licensing',
		'',
		`- **Latest release:** v${RELEASE_VERSION}`,
		`- **Price:** ${KOMMA_SPECS.priceDetail}.`,
		`- **Free trial:** ${KOMMA_SPECS.trial}. Download the app to start immediately.`,
		`- **Computers included:** ${KOMMA_SPECS.devices}.`,
		`- **Updates:** ${KOMMA_SPECS.updates}.`,
		`- **Checkout & delivery:** ${KOMMA_SPECS.checkout}.`,
		'',
		'## Core Features',
		'',
		`- **System-wide offline voice typing:** ${KOMMA_SPECS.dictation}.`,
		`- **Local AI meeting notes:** Record microphone and system audio natively (${PLATFORM_MANIFEST.audioBackends}) alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, or in-person conversations with zero bots. Rough notes are synthesized into structured meeting notes with verbatim transcript citations.`,
		'- **Live speaker diarization & speaker memory:** Separates speakers in real time and remembers named voiceprints locally across future meetings.',
		`- **Calendar sync:** ${KOMMA_SPECS.calendarSync}.`,
		'',
		'## Supported Local Models',
		'',
		`- **Transcription:** ${formatModelsLine(transcriptionModels)}.`,
		`- **Speaker Diarization:** ${formatModelsLine(diarizationModels)} (ONNX Runtime).`,
		`- **Note Enhancement:** ${formatModelsLine(enhancementModels)}, accelerated via ${PLATFORM_MANIFEST.gpuBackends} (CPU fallback supported).`,
		'',
		'## System Requirements',
		'',
		`- **Windows:** ${PLATFORM_MANIFEST.windows.requirementLine}`,
		`- **macOS:** ${PLATFORM_MANIFEST.macos.requirementLine}`,
		`- **Linux:** ${PLATFORM_MANIFEST.linux.requirementLine}`,
		'',
		'## Pages',
		'',
		`- [Home](${SITE_ORIGIN}/)`,
		`- [Download](${SITE_ORIGIN}/download)`,
		`- [Pricing](${SITE_ORIGIN}/pricing)`,
		`- [Models](${SITE_ORIGIN}/models)`,
		`- [Security](${SITE_ORIGIN}/security)`,
		`- [Privacy Policy](${SITE_ORIGIN}/privacy)`,
		`- [Terms of Service](${SITE_ORIGIN}/terms)`,
		`- [Support](${SITE_ORIGIN}/support)`,
		'',
		'## Comparisons',
		'',
		`Per-page Markdown alternate: append \`.md\` to any comparison URL (e.g. \`${SITE_ORIGIN}/vs/{slug}.md\`) or send \`Accept: text/markdown\`.`,
		'',
		`- [All Comparisons](${SITE_ORIGIN}/vs): Side-by-side comparisons against cloud dictation tools and bot-based meeting recorders.`
	];

	for (const comparison of comparisons) {
		const url = `${SITE_ORIGIN}/vs/${comparison.slug}`;
		if (seenUrls.has(url)) continue;
		seenUrls.add(url);
		lines.push(`- [${comparison.headline}](${url}): ${comparison.cardSummary}`);
	}

	lines.push(
		'',
		'## Use Cases',
		'',
		`Per-page Markdown alternate: append \`.md\` to any use-case URL (e.g. \`${SITE_ORIGIN}/use-cases/{slug}.md\`) or send \`Accept: text/markdown\`.`,
		'',
		`- [All Use Cases](${SITE_ORIGIN}/use-cases): Role-based workflows for private offline voice typing and bot-free local AI meeting notes.`
	);

	for (const useCase of useCases) {
		const url = `${SITE_ORIGIN}/use-cases/${useCase.slug}`;
		if (seenUrls.has(url)) continue;
		seenUrls.add(url);
		lines.push(`- [Komma for ${useCase.role}](${url}): ${useCase.cardSummary}`);
	}

	lines.push(
		'',
		'## Blog',
		'',
		`Per-page Markdown alternate: append \`.md\` to any blog post URL (e.g. \`${SITE_ORIGIN}/blog/{slug}.md\`) or send \`Accept: text/markdown\`.`,
		'',
		`- [Komma Blog](${SITE_ORIGIN}/blog): Engineering essays, local model evaluations, and architecture notes from the Komma team ([RSS Feed](${SITE_ORIGIN}/rss.xml)).`
	);

	for (const post of publishedPosts) {
		const url = `${SITE_ORIGIN}/blog/${post.slug}`;
		if (seenUrls.has(url)) continue;
		seenUrls.add(url);
		lines.push(`- [${post.title}](${url}): ${post.description}`);
	}

	lines.push('');

	return lines.join('\n');
}
