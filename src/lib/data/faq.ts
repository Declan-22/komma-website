import type { FaqEntry } from '../seo/structuredData.ts';
import { KOMMA_SPECS, PLATFORM_MANIFEST } from './kommaSpecs.ts';

export interface HomeFaqItem {
	id: string;
	question: string;
	answer: string;
	links?: boolean;
}

export const HOME_FAQ_PRIVACY_SECURITY_SUFFIX =
	'See our Privacy Policy and Security pages for full details.';

export const HOME_FAQ_ITEMS: readonly HomeFaqItem[] = [
	{
		id: 'what-is-komma',
		question: 'What is Komma?',
		answer: `Komma is an offline-first desktop app for ${PLATFORM_MANIFEST.summary} that combines system-wide voice typing with local meeting notes. Hold a shortcut to dictate directly into any app, or record conversations and let Komma separate speakers and synthesize your rough notes with verbatim citations.`
	},
	{
		id: 'offline',
		question: 'Does Komma really work completely offline?',
		answer:
			'Yes. Speech recognition, speaker diarization, and note enhancement all run locally on your machine using on-device models. Once your chosen models are downloaded, Komma works with zero internet connection and 0 KB uploaded to the cloud.'
	},
	{
		id: 'no-bots',
		question: 'Does a bot join my calls or meetings?',
		answer:
			'Never. Komma captures your microphone and system audio natively through your operating system, so it works quietly alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person conversations without placing a bot in your call.'
	},
	{
		id: 'performance',
		question: 'How much memory and hardware does Komma need?',
		answer:
			'Komma is built natively in Rust with GPUI instead of Electron. It sits around 30 MB of RAM at idle and stays under 200 MB while transcribing or enhancing, loading local models into memory only when needed.'
	},
	{
		id: 'storage',
		question: 'Where are my audio, transcripts, and notes stored?',
		answer:
			'Everything stays strictly on your computer inside your local application data directory. We never see your recordings, speaker voiceprints, or notes, and you can export or permanently delete any item at any time.',
		links: true
	},
	{
		id: 'platforms',
		question: 'Which operating systems does Komma support?',
		answer: `Komma runs natively on ${KOMMA_SPECS.platforms}. Your voice typing shortcut works system-wide across every desktop app, or copies straight to your clipboard when no text field is focused.`
	}
];

export function getHomeFaqStructuredDataEntries(
	items: readonly HomeFaqItem[] = HOME_FAQ_ITEMS
): FaqEntry[] {
	return items.map((item) => ({
		question: item.question,
		answer: item.links ? `${item.answer} ${HOME_FAQ_PRIVACY_SECURITY_SUFFIX}` : item.answer
	}));
}
