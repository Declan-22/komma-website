import { KOMMA_SPECS } from './kommaSpecs';
import type { FaqItem } from './seo';

export type ComparisonCategory = 'meeting-notes' | 'dictation';

export interface ComparisonRow {
	feature: string;
	komma: string;
	competitor: string;
	verifiedAt: string;
	note?: string;
}

export interface ComparisonSummaryPoint {
	title: string;
	description: string;
}

export interface ComparisonPage {
	slug: string;
	competitorName: string;
	category: ComparisonCategory;
	categoryLabel: string;
	verifiedAt: string;
	headline: string;
	subtitle: string;
	cardSummary: string;
	metaTitle: string;
	metaDescription: string;
	ogDescription: string;
	summaryPoints: ComparisonSummaryPoint[];
	whenCompetitorFits: string;
	rows: ComparisonRow[];
	faqs: FaqItem[];
	relatedComparisons: string[];
	relatedUseCases: string[];
}

const VERIFIED_DATE = '2026-12-30';

export const VS_HUB_FAQS: FaqItem[] = [
	{
		id: 'why-one-time',
		question: 'How can Komma charge $39 one-time while competitors charge monthly?',
		answer:
			'Cloud dictation and meeting note tools pay ongoing server and API costs for every minute you record. Komma runs speech recognition, speaker diarization, and note enhancement locally on your own computer, so there are no cloud inference bills to pass on to you.'
	},
	{
		id: 'no-meeting-bots',
		question: 'How does Komma record meetings without joining calls as a bot?',
		answer:
			'Komma captures your microphone and system audio directly through native OS audio APIs (WASAPI on Windows and Core Audio on macOS). It works silently alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person meetings without adding a bot participant.'
	},
	{
		id: 'trial-and-devices',
		question: 'Can I test Komma before switching from my current tool?',
		answer:
			'Yes. Komma includes a 7-day free trial with no account and no credit card required. When you buy a $39 license, it covers up to 2 personal computers across Windows and macOS and includes 1 year of updates, with perpetual use of your version.'
	},
	{
		id: 'both-modes',
		question: 'Does Komma replace both a voice typing tool and a meeting note taker?',
		answer:
			'Yes. Komma combines system-wide offline voice typing (hold a global shortcut to dictate into any desktop app) with local AI meeting notes, live speaker diarization, verbatim transcript citations, and read-only .ics calendar sync in one ~30 MB idle Rust app.'
	}
];

export const COMPARISONS: ComparisonPage[] = [
	{
		slug: 'otter-ai',
		competitorName: 'Otter.ai',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Otter.ai',
		subtitle:
			'Compare offline, bot-free local meeting notes and voice typing for $39 one-time against Otter.ai’s cloud subscription and meeting bot workflow.',
		cardSummary:
			'0 KB cloud upload and zero meeting bots for $39 one-time instead of recurring monthly cloud transcription seats.',
		metaTitle: 'Komma vs Otter.ai: Offline, Bot-Free Alternative | Komma',
		metaDescription:
			'Compare Komma vs Otter.ai on pricing ($39 one-time vs subscription), privacy (0 KB cloud upload), bot-free capture, offline mode, and Windows & macOS support.',
		ogDescription:
			'See how Komma’s $39 one-time offline desktop app compares to Otter.ai on privacy, meeting bots, pricing, and system-wide voice typing.',
		summaryPoints: [
			{
				title: 'Zero bots in your calls',
				description:
					'OtterPilot joins calls as a visible participant. Komma captures microphone and system audio natively through WASAPI on Windows and Core Audio on macOS, so no bot ever joins Zoom, Meet, Teams, or Discord.'
			},
			{
				title: '0 KB uploaded to the cloud',
				description:
					'Every recording, transcript, speaker voiceprint, and enhanced note stays inside your local application data directory. Once local models are downloaded, Komma works completely offline.'
			},
			{
				title: '$39 one-time vs monthly seat fees',
				description:
					'Instead of paying per user every month with monthly minute caps, Komma is a $39 one-time purchase covering up to 2 personal computers across Windows and macOS with a 7-day free trial.'
			}
		],
		whenCompetitorFits:
			'Otter.ai can fit teams that specifically want a shared web workspace with cloud link sharing and automated bot attendance across mobile and browser sessions. Choose Komma if you want private, local-only meeting notes, zero call bots, system-wide voice typing, and one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Recurring monthly or annual per-seat subscription; free tier has minute limits',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account required for free plan or paid trial',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Audio uploaded to cloud servers for transcription and AI summaries',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Uses OtterPilot bot joining calendar calls',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for cloud transcription and AI chat',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not designed as a system-wide desktop dictation shortcut',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'Web app, iOS, and Android apps',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Resource footprint',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Browser tab / cloud web client',
				verifiedAt: VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'otter-bot-free',
				question: 'Does Komma join Zoom or Google Meet calls like OtterPilot?',
				answer:
					'No. Komma never joins your calls as a bot. It records microphone and system audio locally through Windows WASAPI or macOS Core Audio, so other participants are never interrupted by a recording bot.'
			},
			{
				id: 'otter-minutes',
				question: 'Does Komma have monthly transcription minute limits?',
				answer:
					'No. Because Parakeet TDT 0.6B v3, Cohere Transcribe 2.0 Nano, PyAnnote + WeSpeaker diarization, and Komma Brief/Jot run locally on your own hardware, there are no monthly minute quotas or per-hour overages.'
			},
			{
				id: 'otter-speakers',
				question: 'Can Komma identify speakers without uploading audio to the cloud?',
				answer:
					'Yes. Komma runs PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB via ONNX Runtime) locally to separate speakers in real time and remember named voiceprints on your computer.'
			},
			{
				id: 'otter-try',
				question: 'How can I compare Komma alongside Otter.ai on my own calls?',
				answer:
					'Download Komma for Windows or macOS to start the 7-day free trial with no account or credit card required. You can test both local meeting notes and system-wide voice typing immediately.'
			}
		],
		relatedComparisons: ['fireflies-ai', 'granola', 'wispr-flow'],
		relatedUseCases: ['lawyers', 'journalists', 'researchers']
	},
	{
		slug: 'fireflies-ai',
		competitorName: 'Fireflies.ai',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Fireflies.ai',
		subtitle:
			'An offline-first, bot-free desktop app for Windows and macOS compared against Fireflies.ai’s cloud bot and subscription storage model.',
		cardSummary:
			'Skip the Fred bot and recurring cloud seats with native local capture, on-device diarization, and $39 one-time ownership.',
		metaTitle: 'Komma vs Fireflies.ai: No-Bot Local Meeting Notes | Komma',
		metaDescription:
			'Compare Komma vs Fireflies.ai: $39 one-time vs monthly subscription, 0 KB cloud upload vs cloud storage, no Fred meeting bot, and local Windows & macOS models.',
		ogDescription:
			'Compare Komma’s offline-first Rust desktop app against Fireflies.ai on meeting bots, privacy, pricing, and local AI notes.',
		summaryPoints: [
			{
				title: 'No bot joining sensitive meetings',
				description:
					'Fireflies relies on its Fred bot joining video calls. Komma captures audio locally via OS APIs so client interviews, legal discussions, and 1:1s stay private and bot-free.'
			},
			{
				title: 'Local storage you actually own',
				description:
					'Komma uploads 0 KB of audio to the cloud and stores transcripts, notes, and voiceprints strictly on your disk under your OS full-disk encryption (FileVault or BitLocker).'
			},
			{
				title: 'One-time license for 2 personal computers',
				description:
					'Pay $39 once after a 7-day free trial, with no recurring seat fees, no cloud storage caps, and your version stays yours forever.'
			}
		],
		whenCompetitorFits:
			'Fireflies.ai is geared toward sales and revenue teams that want CRM integrations, team-wide cloud search, and cloud analytics dashboards. Choose Komma if you want zero-upload local privacy, no meeting bots, fast system-wide dictation, and a single $39 license.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Recurring monthly/annual subscription per seat with storage and credit tiers',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup required; free tier limits storage and AI features',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Audio and transcripts stored and processed on cloud servers',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Uses Fred notetaker bot to join scheduled calls',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Calendar integration',
				komma: KOMMA_SPECS.calendarSync,
				competitor: 'OAuth calendar access to auto-dispatch meeting bots',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires cloud connectivity for recording, transcription, and search',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not included',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Desktop architecture',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cloud web application and browser extension',
				verifiedAt: VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'fireflies-oauth',
				question: 'Does Komma need full OAuth access to my Google or Outlook calendar?',
				answer:
					'No. Komma subscribes to standard read-only .ics calendar feeds (Google Calendar, Apple Calendar, or Outlook) locally and lets you export .ics events directly from your notes, without granting third-party servers write access to your calendar.'
			},
			{
				id: 'fireflies-citations',
				question: 'How does Komma keep AI meeting notes grounded in what was actually said?',
				answer:
					'Komma synthesizes your rough notes and local transcript using fine-tuned local models (Komma Brief 1.7B or Komma Jot 0.6B) and links structured notes back to verbatim transcript citations.'
			},
			{
				id: 'fireflies-platforms',
				question: 'Can I use one Komma license on both Windows and macOS?',
				answer:
					'Yes. One $39 license covers up to 2 personal computers across Windows 10/11 (x64 & ARM64) and macOS 13+ (Apple Silicon & Intel).'
			}
		],
		relatedComparisons: ['otter-ai', 'granola', 'superwhisper'],
		relatedUseCases: ['lawyers', 'engineers', 'doctors']
	},
	{
		slug: 'granola',
		competitorName: 'Granola',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Granola',
		subtitle:
			'Both tools skip meeting bots and turn rough notes into structured summaries. Here is how Komma’s 100% local, $39 one-time Windows & macOS app compares to Granola’s cloud AI notepad.',
		cardSummary:
			'Keep the bot-free rough-notes workflow while moving transcription and note synthesis 100% on-device for $39 one-time on Windows and macOS.',
		metaTitle: 'Komma vs Granola: Local Offline AI Meeting Notes | Komma',
		metaDescription:
			'Compare Komma vs Granola: 100% local on-device AI vs cloud LLM processing, $39 one-time vs monthly subscription, Windows & macOS native Rust app, plus voice typing.',
		ogDescription:
			'Love bot-free meeting notes that build on your rough notes? Compare Komma’s local $39 desktop app with Granola.',
		summaryPoints: [
			{
				title: 'Same bot-free rough-notes workflow, 100% local',
				description:
					'Just like Granola, Komma captures system audio with zero bots and synthesizes your rough notes with the transcript. Unlike Granola, Komma uploads 0 KB to cloud transcription or LLM APIs.'
			},
			{
				title: 'Native Windows and macOS from day one',
				description:
					'Komma is built in Rust + GPUI for both Windows 10/11 (WASAPI + Vulkan) and macOS 13+ (Core Audio + Metal), idling around 30 MB of RAM instead of running Electron.'
			},
			{
				title: 'Includes system-wide voice typing + $39 one-time pricing',
				description:
					'Hold a shortcut to dictate into any desktop app, separate speakers locally with PyAnnote + WeSpeaker, and pay $39 once instead of an ongoing monthly subscription.'
			}
		],
		whenCompetitorFits:
			'Granola can suit teams that prefer cloud-hosted frontier LLM templates and collaborative cloud note sharing across an organization. Choose Komma if you need 0 KB cloud upload, offline operation, native Windows & macOS support, system-wide dictation, and a one-time $39 license.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Recurring monthly subscription after limited free meetings',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account login required; limited free meeting quota',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Cloud audio & LLM upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Streams audio/transcripts to cloud transcription and cloud LLM providers',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'No meeting bots (captures device audio locally before cloud processing)',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for transcription and note enhancement',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Speaker diarization & memory',
				komma: 'Local PyAnnote + WeSpeaker (32 MB) with saved local voiceprint memory',
				competitor: 'Cloud-assisted speaker attribution',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not included',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Desktop client connected to cloud services',
				verifiedAt: VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'granola-notes',
				question: 'Does Komma enhance my rough meeting notes like Granola?',
				answer:
					'Yes. Jot rough bullets during your meeting while Komma records microphone and system audio locally. When you finish, Komma Brief 1.7B or Komma Jot 0.6B synthesizes your notes with verbatim transcript citations, entirely on your device.'
			},
			{
				id: 'granola-privacy',
				question: 'Why does local processing matter if neither app uses a meeting bot?',
				answer:
					'Avoiding a bot only hides the recorder from the call UI; it does not stop audio or transcripts from leaving your computer. Komma guarantees 0 KB cloud upload so confidential client, patient, or internal engineering discussions never touch third-party servers.'
			},
			{
				id: 'granola-ram',
				question: 'Will local models slow down my laptop during video calls?',
				answer:
					'Komma is written in native Rust + GPUI, idles around 30 MB of RAM, stays under 200 MB while active, accelerates inference via Vulkan (Windows) or Metal (macOS), and unloads local models automatically when finished.'
			}
		],
		relatedComparisons: ['otter-ai', 'fireflies-ai', 'wispr-flow'],
		relatedUseCases: ['engineers', 'lawyers', 'researchers']
	},
	{
		slug: 'wispr-flow',
		competitorName: 'Wispr Flow',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Wispr Flow',
		subtitle:
			'Compare offline, system-wide voice typing plus local AI meeting notes for $39 one-time against Wispr Flow’s cloud dictation subscription.',
		cardSummary:
			'Dictate into any Windows or macOS app with 0 KB cloud upload, ~30 MB idle RAM, and full local meeting notes for $39 once.',
		metaTitle: 'Komma vs Wispr Flow: Offline Voice Typing Alternative | Komma',
		metaDescription:
			'Compare Komma vs Wispr Flow: $39 one-time vs monthly subscription, 100% offline local dictation with 0 KB cloud upload, ~30 MB idle RAM, and built-in meeting notes.',
		ogDescription:
			'Want fast system-wide dictation without cloud audio uploads or monthly subscriptions? Compare Komma vs Wispr Flow.',
		summaryPoints: [
			{
				title: 'Private, 100% offline voice typing',
				description:
					'Komma runs Parakeet TDT 0.6B v3 or Cohere Transcribe 2.0 Nano locally on your GPU/CPU. Your dictated emails, code comments, and messages never leave your machine.'
			},
			{
				title: 'Voice typing + local meeting notes in one app',
				description:
					'Instead of paying separately for a dictation app and a meeting recorder, Komma gives you both system-wide voice typing and bot-free AI meeting notes with speaker diarization.'
			},
			{
				title: '$39 one-time vs recurring monthly subscription',
				description:
					'No word-count caps on a free tier and no monthly billing. Try Komma free for 7 days without creating an account, then own it for $39 across up to 2 personal computers.'
			}
		],
		whenCompetitorFits:
			'Wispr Flow can appeal to users who want cloud-rewritten dictation synced across desktop and mobile devices with account-backed settings. Choose Komma if you want 100% offline dictation, 0 KB cloud upload, native Rust efficiency (~30 MB idle RAM), built-in meeting notes, and a $39 one-time license.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Recurring monthly/annual subscription after weekly free word cap',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account required; free tier has weekly word limit',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Sends dictated audio to cloud servers for transcription and formatting',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for cloud dictation pipeline',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'System-wide dictation',
				komma: KOMMA_SPECS.dictation,
				competitor: 'System-wide hold-to-dictate into desktop apps',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Local AI meeting notes',
				komma: 'Included: bot-free capture, live speaker diarization, verbatim citations, .ics calendar sync',
				competitor: 'Focused on dictation rather than full meeting transcription & diarization',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS, Windows, and iOS via cloud account',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Runtime & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cloud-connected desktop client',
				verifiedAt: VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'wispr-apps',
				question: 'Does Komma’s voice typing work in any desktop application?',
				answer:
					'Yes. Hold your global shortcut to dictate directly into email, Slack, docs, browsers, terminals, or IDEs. If no text field is focused, Komma copies the transcription straight to your clipboard automatically.'
			},
			{
				id: 'wispr-replacements',
				question: 'Can I set custom terms or text replacements for technical jargon?',
				answer:
					'Yes. Komma includes custom text replacements and a searchable local dictation history so product names, acronyms, and formatting stay consistent.'
			},
			{
				id: 'wispr-account',
				question: 'Do I need to create an account to try Komma?',
				answer:
					'No. Download Komma and start the 7-day free trial immediately with no account and no credit card required.'
			}
		],
		relatedComparisons: ['superwhisper', 'granola', 'otter-ai'],
		relatedUseCases: ['engineers', 'doctors', 'lawyers']
	},
	{
		slug: 'superwhisper',
		competitorName: 'Superwhisper',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Superwhisper',
		subtitle:
			'Compare cross-platform Windows & macOS offline dictation and local AI meeting notes for $39 one-time against Superwhisper’s macOS-first dictation tool.',
		cardSummary:
			'Native Windows and macOS support, local meeting notes with speaker diarization, and $39 one-time pricing for up to 2 computers.',
		metaTitle: 'Komma vs Superwhisper: Windows & macOS Offline Dictation + Notes | Komma',
		metaDescription:
			'Compare Komma vs Superwhisper: $39 one-time for 2 computers across Windows & macOS, built-in local AI meeting notes, live speaker diarization, and ~30 MB idle Rust app.',
		ogDescription:
			'Compare Komma vs Superwhisper on Windows & macOS support, local AI meeting notes, speaker diarization, and $39 one-time pricing.',
		summaryPoints: [
			{
				title: 'Native Windows and macOS under one $39 license',
				description:
					'Komma runs natively in Rust + GPUI on Windows 10/11 (x64 & ARM64 with Vulkan) and macOS 13+ (Apple Silicon & Intel with Metal). One $39 license covers up to 2 personal computers across both platforms.'
			},
			{
				title: 'Built-in local meeting notes & speaker diarization',
				description:
					'Beyond system-wide dictation, Komma records system + mic audio with zero bots, separates speakers locally with PyAnnote + WeSpeaker (32 MB), and synthesizes rough notes with Komma Brief 1.7B or Komma Jot 0.6B.'
			},
			{
				title: 'Lightweight ~30 MB idle footprint',
				description:
					'Komma sits around 30 MB of RAM at idle, stays under 200 MB while transcribing or enhancing, and automatically unloads local models when idle.'
			}
		],
		whenCompetitorFits:
			'Superwhisper is a strong choice for Apple-only users who want deep macOS/iOS custom prompt modes and bring-your-own cloud API keys. Choose Komma if you want both Windows and macOS support, built-in local meeting notes with speaker diarization, and straightforward $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Monthly/annual subscription or higher-priced lifetime license tier',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Free tier with limited models; paid plan for pro modes',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Operating systems',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS and iOS (no native Windows desktop app)',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Supports local models offline; optional cloud LLM/API modes upload text/audio',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Local AI meeting notes',
				komma: 'Built-in: system audio capture, rough-note synthesis, verbatim transcript citations, .ics calendar sync',
				competitor: 'Primarily focused on voice dictation and audio file transcription',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Live speaker diarization',
				komma: 'Included: PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, saved voiceprints)',
				competitor: 'Not built around live multi-speaker meeting diarization & voiceprint memory',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Local transcription models',
				komma: 'Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB) & Lite (367 MB)',
				competitor: 'Whisper and local speech models on Apple Silicon / macOS',
				verifiedAt: VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Native macOS app',
				verifiedAt: VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'superwhisper-windows',
				question: 'Does Komma run natively on Windows as well as macOS?',
				answer:
					'Yes. Komma runs natively on Windows 10 and 11 (x64 and ARM64) with WASAPI audio capture and Vulkan GPU acceleration, and on macOS 13+ (Apple Silicon and Intel) with Core Audio and Metal.'
			},
			{
				id: 'superwhisper-models',
				question: 'Which local models are included in Komma?',
				answer:
					'Komma supports Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), and Cohere Transcribe 2.0 Nano Lite (367 MB) for transcription; PyAnnote + WeSpeaker (32 MB) for speaker diarization; and fine-tuned Komma Brief 1.7B (1.85 GB) and Komma Jot 0.6B (400 MB) for note enhancement.'
			},
			{
				id: 'superwhisper-license',
				question: 'What happens after the first year of Komma updates?',
				answer:
					'You keep using your version of Komma forever with all local models, transcripts, and notes intact. Renewing for another year of updates is completely optional.'
			}
		],
		relatedComparisons: ['wispr-flow', 'granola', 'otter-ai'],
		relatedUseCases: ['engineers', 'journalists', 'doctors']
	}
];

export function getComparisonBySlug(slug: string): ComparisonPage | undefined {
	return COMPARISONS.find((item) => item.slug === slug);
}

export function getRelatedComparisons(slugs: string[]): ComparisonPage[] {
	return slugs
		.map((slug) => getComparisonBySlug(slug))
		.filter((item): item is ComparisonPage => Boolean(item));
}
