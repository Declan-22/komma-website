import { ARCHITECTURE_ITEMS } from './architecture.ts';
import { HOME_FAQ_ITEMS } from './faq.ts';
import { KOMMA_SPECS } from './kommaSpecs.ts';
import { MODEL_GROUPS } from './models.ts';
import { SECURITY_SECTIONS } from './security.ts';

export function buildLlmsFullMarkdown(): string {
	const lines: string[] = [
		'# Komma — Full Technical Reference',
		'',
		'> Offline-first native desktop app for Windows and macOS combining system-wide voice typing, local AI meeting notes, live speaker diarization, and calendar sync.',
		'',
		'## Product Overview',
		'',
		'Komma runs 100% locally on your own hardware using native Rust and GPUI rather than Electron. It uploads 0 KB of audio to the cloud, never joins calls with a bot, sits around 30 MB of RAM at idle, stays under 200 MB of RAM while transcribing or enhancing, and unloads local models automatically when finished.',
		'',
		`- **Voice Typing:** ${KOMMA_SPECS.dictation}.`,
		'- **Local AI Meeting Notes:** Captures microphone and system audio natively (WASAPI on Windows, Core Audio on macOS) alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person conversations. Synthesizes rough notes into structured writing anchored to verbatim transcript citations.',
		'- **Speaker Diarization & Memory:** Separates speakers in real time and stores local voiceprint embeddings on disk to recognize recurring speakers automatically.',
		`- **Calendar Sync:** ${KOMMA_SPECS.calendarSync}.`,
		`- **Offline Operation:** ${KOMMA_SPECS.offline}.`,
		`- **Cloud Upload:** ${KOMMA_SPECS.cloudUpload}.`,
		`- **Meeting Bots:** ${KOMMA_SPECS.meetingBots}.`,
		'',
		'Canonical pages:',
		'- Home: https://komma.so/',
		'- Download: https://komma.so/download',
		'- Pricing: https://komma.so/pricing',
		'- Models: https://komma.so/models',
		'- Security: https://komma.so/security',
		'- Comparisons: https://komma.so/vs',
		'- Use Cases: https://komma.so/use-cases',
		'- Blog: https://komma.so/blog',
		'- Privacy Policy: https://komma.so/privacy',
		'- Terms of Service: https://komma.so/terms',
		'- Support: https://komma.so/support',
		'- Concise Summary: https://komma.so/llms.txt',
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
		'- **Windows:** Windows 10 or 11 (64-bit x64 or ARM64), 4 GB RAM, 2 GB free disk space, optional Vulkan 1.2+ GPU.',
		'- **macOS:** macOS 13 Ventura or later (Apple Silicon or Intel), 4 GB unified memory, 2 GB free disk space, optional Apple Metal GPU.',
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
		'Every model runs locally via Vulkan on Windows, Metal on macOS, or ONNX Runtime (with CPU fallback), verifies with SHA-256, and unloads when idle (https://komma.so/models).'
	);
	lines.push('');

	for (const group of MODEL_GROUPS) {
		lines.push(`### ${group.title}`);
		lines.push('');
		for (const model of group.models) {
			lines.push(`- **${model.name}** (${model.size}): ${model.desc}`);
		}
		lines.push('');
	}

	lines.push('## Security Controls');
	lines.push('');
	lines.push(
		'Komma protects audio, transcripts, speaker embeddings, and notes through an offline-first, native desktop architecture (https://komma.so/security).'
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
