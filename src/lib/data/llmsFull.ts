import { ARCHITECTURE_ITEMS } from './architecture.ts';
import { HOME_FAQ_ITEMS } from './faq.ts';
import {
	KOMMA_SPECS,
	PLATFORM_MANIFEST,
	RELEASE_VERSION,
	VERIFIED_MODELS,
	type VerifiedModelSpec
} from './kommaSpecs.ts';
import { SITE_ORIGIN, type LlmsContentInputs } from './llmsTxt.ts';
import { SECURITY_SECTIONS } from './security.ts';

const VERIFIED_MODEL_CATEGORIES: ReadonlyArray<{
	category: VerifiedModelSpec['category'];
	title: string;
}> = [
	{ category: 'transcription', title: 'Transcription' },
	{ category: 'diarization', title: 'Speaker Diarization' },
	{ category: 'enhancement', title: 'Note Enhancement' }
];

export function buildLlmsFullMarkdown(inputs: LlmsContentInputs = {}): string {
	const comparisons = inputs.comparisons ?? [];
	const useCases = inputs.useCases ?? [];
	const publishedPosts = (inputs.blogPosts ?? []).filter((post) => !post.draft);

	const lines: string[] = [
		'# Komma — Full Technical Reference',
		'',
		`> Offline-first native desktop app for ${PLATFORM_MANIFEST.summary} combining system-wide voice typing, local AI meeting notes, live speaker diarization, and calendar sync.`,
		'',
		'## Product Overview',
		'',
		`Komma (v${RELEASE_VERSION}) runs 100% locally on your own hardware using native Rust and GPUI rather than Electron. It uploads 0 KB of audio to the cloud, never joins calls with a bot, sits around 30 MB of RAM at idle, stays under 200 MB of RAM while transcribing or enhancing, and unloads local models automatically when finished.`,
		'',
		`- **Latest Release:** v${RELEASE_VERSION}`,
		`- **Voice Typing:** ${KOMMA_SPECS.dictation}.`,
		`- **Local AI Meeting Notes:** Captures microphone and system audio natively (${PLATFORM_MANIFEST.audioBackends}) alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person conversations. Synthesizes rough notes into structured writing anchored to verbatim transcript citations.`,
		'- **Speaker Diarization & Memory:** Separates speakers in real time and stores local voiceprint embeddings on disk to recognize recurring speakers automatically.',
		`- **Calendar Sync:** ${KOMMA_SPECS.calendarSync}.`,
		`- **Offline Operation:** ${KOMMA_SPECS.offline}.`,
		`- **Cloud Upload:** ${KOMMA_SPECS.cloudUpload}.`,
		`- **Meeting Bots:** ${KOMMA_SPECS.meetingBots}.`,
		'',
		'Canonical pages:',
		`- Home: ${SITE_ORIGIN}/`,
		`- Download: ${SITE_ORIGIN}/download`,
		`- Pricing: ${SITE_ORIGIN}/pricing`,
		`- Models: ${SITE_ORIGIN}/models`,
		`- Security: ${SITE_ORIGIN}/security`,
		`- Comparisons: ${SITE_ORIGIN}/vs`,
		`- Use Cases: ${SITE_ORIGIN}/use-cases`,
		`- Blog: ${SITE_ORIGIN}/blog`,
		`- Privacy Policy: ${SITE_ORIGIN}/privacy`,
		`- Terms of Service: ${SITE_ORIGIN}/terms`,
		`- Support: ${SITE_ORIGIN}/support`,
		`- Concise Summary: ${SITE_ORIGIN}/llms.txt`,
		'',
		'## Pricing & Trial Terms',
		'',
		`- **Price:** ${KOMMA_SPECS.priceDetail}.`,
		`- **Free Trial:** ${KOMMA_SPECS.trial}. Download the app to start immediately.`,
		`- **Devices Included:** ${KOMMA_SPECS.devices}.`,
		`- **Updates:** ${KOMMA_SPECS.updates}.`,
		`- **Checkout & Licensing:** ${KOMMA_SPECS.checkout}.`,
		'',
		'## System Requirements',
		'',
		`- **Windows:** ${PLATFORM_MANIFEST.windows.requirementLine}`,
		`- **macOS:** ${PLATFORM_MANIFEST.macos.requirementLine}`,
		`- **Linux:** ${PLATFORM_MANIFEST.linux.requirementLine}`,
		`- **Runtime & Acceleration:** ${KOMMA_SPECS.runtime}; CPU fallback supported.`,
		'',
		'## Architecture',
		'',
		'Every layer runs natively on your machine, from raw audio capture to grounded notes.',
		''
	];

	for (const item of ARCHITECTURE_ITEMS) {
		lines.push(`### ${item.title}`);
		lines.push('');
		lines.push(item.description);
		lines.push('');
	}

	lines.push('## Supported Local Models');
	lines.push('');
	lines.push(
		`Every model runs locally via ${PLATFORM_MANIFEST.gpuBackends}, or ONNX Runtime (with CPU fallback), verifies with SHA-256, and unloads when idle (${SITE_ORIGIN}/models).`
	);
	lines.push('');

	for (const group of VERIFIED_MODEL_CATEGORIES) {
		const models = VERIFIED_MODELS.filter((model) => model.category === group.category);
		if (models.length === 0) continue;
		lines.push(`### ${group.title}`);
		lines.push('');
		for (const model of models) {
			lines.push(`- **${model.name}** (${model.size}): ${model.summary}`);
		}
		lines.push('');
	}

	lines.push('## Security Controls');
	lines.push('');
	lines.push(
		`Komma protects audio, transcripts, speaker embeddings, and notes through an offline-first, native desktop architecture (${SITE_ORIGIN}/security).`
	);
	lines.push('');

	for (const section of SECURITY_SECTIONS) {
		lines.push(`### ${section.title}`);
		lines.push('');
		for (const subsection of section.subsections) {
			lines.push(`#### ${subsection.title}`);
			lines.push('');
			for (const item of subsection.items) {
				const text = item.email ? `${item.description} ${item.email}.` : item.description;
				lines.push(`- **${item.label}:** ${text}`);
			}
			lines.push('');
		}
	}

	if (comparisons.length > 0) {
		lines.push('## Competitor Comparisons');
		lines.push('');
		lines.push(
			`Side-by-side comparisons against cloud dictation tools and bot-based meeting recorders (${SITE_ORIGIN}/vs).`
		);
		lines.push('');

		const seenComparisonSlugs = new Set<string>();
		for (const comparison of comparisons) {
			if (seenComparisonSlugs.has(comparison.slug)) continue;
			seenComparisonSlugs.add(comparison.slug);

			lines.push(`### ${comparison.headline}`);
			lines.push('');
			lines.push(`- **URL:** ${SITE_ORIGIN}/vs/${comparison.slug}`);
			lines.push(`- **Category:** ${comparison.categoryLabel} (verified ${comparison.verifiedAt})`);
			for (const point of comparison.summaryPoints) {
				lines.push(`- **${point.title}:** ${point.description}`);
			}
			lines.push(`- **When ${comparison.competitorName} fits:** ${comparison.whenCompetitorFits}`);
			lines.push('');
		}
	}

	if (useCases.length > 0) {
		lines.push('## Role-Based Use Cases');
		lines.push('');
		lines.push(
			`Recommended local workflows and model stacks by profession (${SITE_ORIGIN}/use-cases).`
		);
		lines.push('');

		const seenUseCaseSlugs = new Set<string>();
		for (const useCase of useCases) {
			if (seenUseCaseSlugs.has(useCase.slug)) continue;
			seenUseCaseSlugs.add(useCase.slug);

			const modelStack = useCase.localModelNotes
				.map((model) => `${model.name} (${model.role}, ${model.size})`)
				.join('; ');

			lines.push(`### Komma for ${useCase.role}`);
			lines.push('');
			lines.push(`- **URL:** ${SITE_ORIGIN}/use-cases/${useCase.slug}`);
			lines.push(`- **Summary:** ${useCase.cardSummary}`);
			lines.push(`- **Local Model Stack:** ${modelStack}`);
			lines.push('');
		}
	}

	if (publishedPosts.length > 0) {
		lines.push('## Blog Posts');
		lines.push('');
		lines.push(
			`Engineering essays, local model benchmarks, and architecture notes (${SITE_ORIGIN}/blog).`
		);
		lines.push('');

		const seenBlogSlugs = new Set<string>();
		for (const post of publishedPosts) {
			if (seenBlogSlugs.has(post.slug)) continue;
			seenBlogSlugs.add(post.slug);

			lines.push(`### ${post.title}`);
			lines.push('');
			lines.push(`- **URL:** ${SITE_ORIGIN}/blog/${post.slug}`);
			lines.push(`- **Published:** ${post.publishedAt} | **Tags:** ${post.tags.join(', ')}`);
			lines.push(`- **Summary:** ${post.description}`);
			lines.push('');
		}
	}

	lines.push('## Frequently Asked Questions');
	lines.push('');

	for (const faq of HOME_FAQ_ITEMS) {
		lines.push(`### ${faq.question}`);
		lines.push('');
		lines.push(faq.answer);
		lines.push('');
	}

	return lines.join('\n');
}
