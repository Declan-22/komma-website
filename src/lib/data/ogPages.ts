export interface CorePageOgCard {
	pathname: string;
	slug: string;
	badge: string;
	title: string;
	subtitle: string;
	alt: string;
	imageUrl: string;
}

export const CORE_PAGE_OG_CARDS: readonly CorePageOgCard[] = [
	{
		pathname: '/',
		slug: 'home',
		badge: 'Desktop App',
		title: 'Offline Voice Typing & Local AI Meeting Notes',
		subtitle:
			'Dictate into any app or record meetings locally with live speaker diarization and zero cloud upload.',
		alt: 'Komma: Offline voice typing and local AI meeting notes',
		imageUrl: 'https://komma.so/og/pages/home.png'
	},
	{
		pathname: '/blog',
		slug: 'blog',
		badge: 'Engineering Blog',
		title: 'Local AI & Offline Speech Engineering Essays',
		subtitle:
			'Benchmarks, local ASR architecture deep dives, and privacy guides from the Komma team.',
		alt: 'Komma Blog: Engineering essays and local AI guides',
		imageUrl: 'https://komma.so/og/pages/blog.png'
	},
	{
		pathname: '/download',
		slug: 'download',
		badge: 'Download',
		title: 'Download Komma for Windows, macOS & Linux',
		subtitle:
			'Start your 7-day free trial with offline voice typing, bot-free meeting notes, and local diarization.',
		alt: 'Download Komma for Windows, macOS, and Linux',
		imageUrl: 'https://komma.so/og/pages/download.png'
	},
	{
		pathname: '/models',
		slug: 'models',
		badge: 'Local Models',
		title: 'On-Device AI Models for Transcription & Notes',
		subtitle:
			'Parakeet TDT 0.6B v3, Cohere Transcribe 2.0 Nano, PyAnnote + WeSpeaker, and Komma Brief & Jot.',
		alt: 'Komma Local AI Models for transcription, diarization, and note enhancement',
		imageUrl: 'https://komma.so/og/pages/models.png'
	},
	{
		pathname: '/pricing',
		slug: 'pricing',
		badge: 'Pricing',
		title: '$39 One-Time Offline License. Zero Subscriptions.',
		subtitle:
			'Covers up to 2 personal computers on Windows, macOS, and Linux with 1 year of updates and a 7-day free trial.',
		alt: 'Komma Pricing: $39 one-time offline license',
		imageUrl: 'https://komma.so/og/pages/pricing.png'
	},
	{
		pathname: '/privacy',
		slug: 'privacy',
		badge: 'Privacy Policy',
		title: 'Privacy Policy: 0 KB Cloud Audio Upload',
		subtitle:
			'How Komma keeps microphone audio, transcripts, notes, and speaker voiceprints strictly on your device.',
		alt: 'Komma Privacy Policy: 0 KB cloud audio upload',
		imageUrl: 'https://komma.so/og/pages/privacy.png'
	},
	{
		pathname: '/security',
		slug: 'security',
		badge: 'Security',
		title: 'Security Architecture & Local-First Privacy',
		subtitle:
			'Offline-first Rust desktop architecture, SHA-256 model verification, and OS-level disk encryption.',
		alt: 'Komma Security Architecture and local privacy guarantees',
		imageUrl: 'https://komma.so/og/pages/security.png'
	},
	{
		pathname: '/support',
		slug: 'support',
		badge: 'Support',
		title: 'Support, Troubleshooting & Licensing Help',
		subtitle:
			'Get help with Komma on Windows, macOS, and Linux via support@komma.so or the Komma Discord.',
		alt: 'Komma Support, troubleshooting, and licensing help',
		imageUrl: 'https://komma.so/og/pages/support.png'
	},
	{
		pathname: '/terms',
		slug: 'terms',
		badge: 'Terms of Service',
		title: 'Terms of Service & Desktop Software License',
		subtitle:
			'Your Komma desktop license, full ownership of local recordings and notes, and recording consent.',
		alt: 'Komma Terms of Service and software license',
		imageUrl: 'https://komma.so/og/pages/terms.png'
	},
	{
		pathname: '/use-cases',
		slug: 'use-cases',
		badge: 'Use Cases',
		title: 'Offline Dictation & Meeting Notes by Profession',
		subtitle:
			'Role-specific local AI workflows for lawyers, clinicians, engineers, journalists, researchers, and more.',
		alt: 'Komma Use Cases: Offline dictation and meeting notes by profession',
		imageUrl: 'https://komma.so/og/pages/use-cases.png'
	},
	{
		pathname: '/vs',
		slug: 'vs',
		badge: 'Comparisons',
		title: 'Komma vs Cloud Dictation & Meeting Note Tools',
		subtitle:
			'Side-by-side comparisons on privacy, meeting bots, offline mode, and $39 one-time pricing.',
		alt: 'Komma Comparisons: Komma vs cloud dictation and meeting note tools',
		imageUrl: 'https://komma.so/og/pages/vs.png'
	}
];

const CORE_PAGE_OG_CARD_MAP = new Map<string, CorePageOgCard>(
	CORE_PAGE_OG_CARDS.map((card) => [card.pathname, card])
);

export function getCorePageOgCard(pathname: string): CorePageOgCard | undefined {
	const trimmed = pathname.trim();
	const normalized = !trimmed || trimmed === '/' ? '/' : `/${trimmed.replace(/^\/+|\/+$/g, '')}`;
	return CORE_PAGE_OG_CARD_MAP.get(normalized);
}
