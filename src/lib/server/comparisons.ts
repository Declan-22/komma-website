import { KOMMA_SPECS } from '../data/kommaSpecs.ts';
import type {
	ComparisonCard,
	ComparisonLink,
	ComparisonPage
} from '../data/comparisons.ts';
import type { FaqItem } from '../data/seo.ts';

const VERIFIED_DATE = '2026-12-30';
const NEW_VERIFIED_DATE = '2026-12-31';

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
		ogImage: 'https://komma.so/og/vs/otter-ai.png',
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
		relatedComparisons: ['fireflies-ai', 'fathom', 'granola'],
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
		ogImage: 'https://komma.so/og/vs/fireflies-ai.png',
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
		relatedComparisons: ['otter-ai', 'fathom', 'krisp'],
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
		ogImage: 'https://komma.so/og/vs/granola.png',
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
		relatedComparisons: ['notion-ai', 'krisp', 'otter-ai'],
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
		ogImage: 'https://komma.so/og/vs/wispr-flow.png',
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
		relatedComparisons: ['superwhisper', 'macwhisper', 'apple-dictation'],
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
		ogImage: 'https://komma.so/og/vs/superwhisper.png',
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
		relatedComparisons: ['macwhisper', 'wispr-flow', 'apple-dictation'],
		relatedUseCases: ['engineers', 'journalists', 'doctors']
	},
	{
		slug: 'macwhisper',
		competitorName: 'MacWhisper',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: NEW_VERIFIED_DATE,
		headline: 'Komma vs MacWhisper',
		subtitle:
			'Compare cross-platform Windows & macOS offline voice typing and live local meeting notes for $39 one-time against MacWhisper’s macOS-only transcription utility.',
		cardSummary:
			'Native Windows and macOS support, live speaker diarization, and cited rough-note synthesis in one ~30 MB idle Rust app.',
		metaTitle: 'Komma vs MacWhisper: Windows & macOS Local Dictation + Notes | Komma',
		metaDescription:
			'Compare Komma vs MacWhisper on Windows & macOS support, live speaker diarization, bot-free meeting notes, local Parakeet & Cohere models, and $39 one-time pricing.',
		ogDescription:
			'Need local speech-to-text on both Windows and macOS plus live meeting notes with speaker diarization? Compare Komma vs MacWhisper.',
		ogImage: 'https://komma.so/og/vs/macwhisper.png',
		summaryPoints: [
			{
				title: 'Native Windows and macOS under one $39 license',
				description:
					'MacWhisper is built exclusively for macOS. Komma runs natively in Rust + GPUI on both Windows 10/11 (x64 & ARM64 with Vulkan) and macOS 13+ (Apple Silicon & Intel with Metal), covering up to 2 personal computers on one $39 license.'
			},
			{
				title: 'Complete local meeting notes workflow, not just file transcription',
				description:
					'Beyond offline voice typing, Komma captures system and microphone audio natively, separates speakers live with PyAnnote + WeSpeaker (32 MB) with saved voiceprints, and synthesizes rough notes with verbatim citations.'
			},
			{
				title: 'Curated modern ASR models with automatic memory unloading',
				description:
					'Komma ships Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), and Nano Lite (367 MB), idling around 30 MB of RAM and automatically unloading models once finished.'
			}
		],
		whenCompetitorFits:
			'MacWhisper is a strong macOS utility if your primary workflow is batch-transcribing pre-recorded audio/video files or podcasts on a Mac with Whisper variants and subtitle exports. Choose Komma if you want both Windows and macOS support, fast system-wide dictation, live speaker diarization, and cited local meeting notes.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free tier with smaller models; paid Pro license for larger models and pro features',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Free tier available; Pro features require license purchase',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Operating systems',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS only (no native Windows desktop app)',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Local on-device transcription by default; optional third-party cloud API integrations',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'macOS dictation mode alongside primary file/recording transcription workflow',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Local AI meeting notes',
				komma: 'Built-in: rough-note synthesis, verbatim transcript citations, read-only .ics calendar sync',
				competitor: 'Focused on transcription; AI summaries typically require external/BYO LLM configuration',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Live speaker diarization',
				komma: 'Included: PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, saved voiceprints)',
				competitor: 'Speaker separation available on Pro tiers without Komma’s integrated rough-note citation workflow',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Native macOS app',
				verifiedAt: NEW_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'macwhisper-windows',
				question: 'Does Komma work on Windows as well as macOS?',
				answer:
					'Yes. One $39 Komma license covers up to 2 personal computers across Windows 10/11 (x64 & ARM64 with Vulkan) and macOS 13+ (Apple Silicon & Intel with Metal).'
			},
			{
				id: 'macwhisper-llm',
				question: 'Do I need to bring my own OpenAI or Anthropic API key for meeting summaries?',
				answer:
					'No. Komma includes fine-tuned local note-enhancement models (Komma Brief 1.7B and Komma Jot 0.6B) that synthesize your rough notes and transcripts 100% locally with zero API keys and 0 KB uploaded.'
			},
			{
				id: 'macwhisper-models',
				question: 'Why does Komma use Parakeet and Cohere Transcribe locally?',
				answer:
					'Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), and Nano Lite (367 MB) deliver fast, compact local speech recognition with automatic GPU acceleration via Vulkan or Metal and CPU fallback.'
			}
		],
		relatedComparisons: ['superwhisper', 'wispr-flow', 'apple-dictation'],
		relatedUseCases: ['engineers', 'journalists', 'researchers']
	},
	{
		slug: 'krisp',
		competitorName: 'Krisp',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: NEW_VERIFIED_DATE,
		headline: 'Komma vs Krisp',
		subtitle:
			'Both apps capture meetings without bots. Compare Komma’s 100% on-device local AI and $39 one-time pricing against Krisp’s cloud AI meeting assistant subscription.',
		cardSummary:
			'Bot-free meeting capture with 0 KB cloud upload, system-wide voice typing, and $39 one-time ownership instead of monthly cloud seats.',
		metaTitle: 'Komma vs Krisp: 100% Local Bot-Free Meeting Notes | Komma',
		metaDescription:
			'Compare Komma vs Krisp: 0 KB cloud upload vs cloud transcription, $39 one-time vs monthly subscription, bot-free capture, offline mode, and system-wide voice typing.',
		ogDescription:
			'Want bot-free meeting notes without cloud transcription servers or recurring subscriptions? Compare Komma vs Krisp.',
		ogImage: 'https://komma.so/og/vs/krisp.png',
		summaryPoints: [
			{
				title: 'Bot-free AND 100% offline with 0 KB cloud upload',
				description:
					'Both Krisp and Komma avoid joining calls as a bot, but Krisp relies on cloud servers for meeting transcription and AI summaries. Komma runs speech recognition, speaker diarization, and note enhancement strictly on your computer.'
			},
			{
				title: 'No recurring monthly seats or daily free limits',
				description:
					'Pay $39 once after a 7-day free trial (no account or credit card required) for up to 2 personal computers, instead of managing recurring per-user subscriptions.'
			},
			{
				title: 'Includes system-wide offline voice typing',
				description:
					'Hold a global shortcut to dictate directly into email, Slack, docs, or IDEs in the same ~30 MB idle Rust app that captures your meetings.'
			}
		],
		whenCompetitorFits:
			'Krisp is a strong fit if your top priority is real-time bidirectional background noise and echo cancellation (or accent conversion) for noisy call environments alongside cloud team dashboards. Choose Komma if you want 100% local privacy, offline operation, system-wide dictation, and one-time $39 pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Recurring monthly or annual per-seat subscription after limited free daily/tier quotas',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup required for free plan or paid upgrade',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio & transcript upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Meeting transcripts and AI note summaries processed and stored via cloud services',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'No meeting bots (captures audio via virtual audio driver / desktop app)',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for cloud transcription, summaries, and account sync',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Focused on call audio processing and meeting notes rather than system-wide dictation',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Speaker diarization & memory',
				komma: 'Local PyAnnote + WeSpeaker (32 MB) with saved local voiceprint memory',
				competitor: 'Cloud-processed speaker attribution inside Krisp workspace',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Desktop client + virtual audio device connected to cloud account',
				verifiedAt: NEW_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'krisp-driver',
				question: 'Does Komma require installing a virtual microphone driver like Krisp?',
				answer:
					'No. Komma captures your microphone and system audio directly through native OS APIs (WASAPI on Windows and Core Audio on macOS) without altering your default call audio routing.'
			},
			{
				id: 'krisp-cloud',
				question: 'Does Komma sync meeting transcripts to a web dashboard?',
				answer:
					'No. Komma uploads 0 KB to the cloud. Every transcript, voiceprint, and enhanced note stays inside your local application data directory protected by FileVault or BitLocker.'
			},
			{
				id: 'krisp-pricing',
				question: 'Can I use Komma on both my work and personal computer?',
				answer:
					'Yes. One $39 license covers up to 2 personal computers across Windows 10/11 and macOS 13+.'
			}
		],
		relatedComparisons: ['granola', 'fathom', 'otter-ai'],
		relatedUseCases: ['lawyers', 'engineers', 'doctors']
	},
	{
		slug: 'fathom',
		competitorName: 'Fathom',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: NEW_VERIFIED_DATE,
		headline: 'Komma vs Fathom',
		subtitle:
			'Compare offline, bot-free local meeting notes and voice typing for $39 one-time against Fathom’s cloud recording bot and CRM-focused video summaries.',
		cardSummary:
			'Capture Zoom, Meet, Teams, and in-person meetings locally with zero bots, 0 KB cloud upload, and no monthly team seats.',
		metaTitle: 'Komma vs Fathom: Bot-Free, Offline Local Alternative | Komma',
		metaDescription:
			'Compare Komma vs Fathom on meeting bots, 0 KB cloud upload, offline operation, system-wide voice typing, Windows & macOS native performance, and $39 one-time pricing.',
		ogDescription:
			'Want private meeting notes without a Fathom bot joining every call or uploading recordings to the cloud? Compare Komma vs Fathom.',
		ogImage: 'https://komma.so/og/vs/fathom.png',
		summaryPoints: [
			{
				title: 'Zero recording bots in client or internal calls',
				description:
					'Fathom joins Zoom, Google Meet, and Microsoft Teams calls as a visible bot participant. Komma captures audio natively through Windows WASAPI and macOS Core Audio, working silently alongside any call app or in-person conversation.'
			},
			{
				title: '0 KB uploaded to external servers',
				description:
					'Fathom uploads call recordings and transcripts to the cloud for processing and link sharing. Komma runs every transcription, diarization, and note-enhancement model locally so sensitive discussions never leave your machine.'
			},
			{
				title: 'Works in person, offline, and for daily voice typing',
				description:
					'Because Komma does not depend on a video-call bot or internet connection, it works equally well for in-person interviews, flights, and system-wide offline dictation into any desktop app.'
			}
		],
		whenCompetitorFits:
			'Fathom is a strong choice for sales and customer-success teams that want shareable cloud video highlight clips, automated CRM field sync (HubSpot/Salesforce), and centralized team call libraries. Choose Komma if you want zero bots, 0 KB cloud upload, offline capability, voice typing, and one-time $39 pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free individual tier; recurring monthly/annual subscriptions for advanced AI summaries and team/CRM features',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup and calendar/video-platform connection required',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Joins Zoom, Google Meet, and Microsoft Teams calls as a visible Fathom bot',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio & video upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Uploads call recordings and transcripts to Fathom cloud servers',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Offline & in-person meetings',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires online video calls and cloud connectivity',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Calendar integration',
				komma: KOMMA_SPECS.calendarSync,
				competitor: 'OAuth calendar integration to schedule and dispatch the meeting bot',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not included',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Desktop architecture',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Desktop companion + cloud web workspace',
				verifiedAt: NEW_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'fathom-bot',
				question: 'Will Komma ever appear in the Zoom or Teams participant list like Fathom?',
				answer:
					'No. Komma never joins your call as a participant. It captures microphone and system audio locally through native Windows WASAPI and macOS Core Audio APIs.'
			},
			{
				id: 'fathom-inperson',
				question: 'Can Komma record in-person meetings and Discord calls too?',
				answer:
					'Yes. Because Komma captures local OS audio rather than relying on a Zoom/Meet/Teams bot, it works for Discord, Slack huddles, lectures, and in-person meetings—even with Wi-Fi turned off.'
			},
			{
				id: 'fathom-citations',
				question: 'Can I verify where each bullet in my meeting summary came from?',
				answer:
					'Yes. Komma Brief 1.7B and Komma Jot 0.6B link synthesized notes directly back to verbatim transcript citations locally.'
			}
		],
		relatedComparisons: ['otter-ai', 'fireflies-ai', 'krisp'],
		relatedUseCases: ['lawyers', 'journalists', 'researchers']
	},
	{
		slug: 'notion-ai',
		competitorName: 'Notion AI',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: NEW_VERIFIED_DATE,
		headline: 'Komma vs Notion AI',
		subtitle:
			'Compare Komma’s $39 one-time, 100% offline local meeting notes and system-wide voice typing against Notion AI’s cloud workspace subscription.',
		cardSummary:
			'Keep meeting audio off cloud workspaces with ~30 MB idle Rust speed, offline dictation into any app, and $39 one-time ownership.',
		metaTitle: 'Komma vs Notion AI: Offline Local Meeting Notes & Dictation | Komma',
		metaDescription:
			'Compare Komma vs Notion AI Meeting Notes: 0 KB cloud upload vs cloud workspace processing, $39 one-time vs monthly per-seat subscription, and system-wide offline voice typing.',
		ogDescription:
			'Compare Komma’s offline-first $39 desktop app against Notion AI on local privacy, RAM usage, system-wide dictation, and pricing.',
		ogImage: 'https://komma.so/og/vs/notion-ai.png',
		summaryPoints: [
			{
				title: 'Zero cloud upload vs. cloud workspace storage',
				description:
					'Notion AI Meeting Notes processes audio and generates summaries through cloud infrastructure inside your Notion workspace. Komma runs transcription, speaker diarization, and note synthesis 100% locally with 0 KB uploaded.'
			},
			{
				title: 'System-wide voice typing—even straight into Notion',
				description:
					'Komma is not locked to one editor. Hold your global shortcut to dictate directly into Notion, Obsidian, Word, Slack, email, or your IDE, while keeping your meeting notes in a fast local Rust app.'
			},
			{
				title: '$39 one-time instead of per-member monthly AI seats',
				description:
					'Instead of paying ongoing monthly workspace + AI seat fees, Komma is a $39 one-time purchase covering up to 2 personal computers across Windows and macOS.'
			}
		],
		whenCompetitorFits:
			'Notion AI is ideal if your company already runs its wiki, project trackers, and databases in Notion and wants AI meeting notes indexed directly across shared team pages in the cloud. Choose Komma if you want 100% offline privacy, ~30 MB idle native performance, system-wide voice typing, and one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Recurring per-member monthly/annual Notion plan with AI features',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Notion account required; limited trial responses before paid AI plan',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio & LLM upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Uploads meeting audio/transcripts to cloud services for transcription and AI summaries',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for AI transcription and note generation',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Operates inside Notion pages rather than system-wide desktop dictation',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Local speaker voiceprints',
				komma: 'Local PyAnnote + WeSpeaker (32 MB) with saved on-device voiceprint memory',
				competitor: 'Cloud meeting transcription without local on-device voiceprint storage',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Calendar integration',
				komma: KOMMA_SPECS.calendarSync,
				competitor: 'Cloud account calendar connection via Notion Calendar / workspace integrations',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Web and Electron-based desktop workspace client',
				verifiedAt: NEW_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'notion-dictate',
				question: 'Can I use Komma to voice-type directly into Notion?',
				answer:
					'Yes. Komma’s system-wide voice typing works in any focused desktop app—including Notion, Obsidian, Google Docs, Slack, and IDEs—completely offline.'
			},
			{
				id: 'notion-export',
				question: 'Can I move Komma’s local meeting notes into Notion or Markdown tools?',
				answer:
					'Yes. Your local enhanced notes and transcripts stay on your machine and can be copied or exported cleanly whenever you decide what to share.'
			},
			{
				id: 'notion-ram',
				question: 'How does Komma’s memory usage compare to Electron workspaces?',
				answer:
					'Komma is built in native Rust + GPUI rather than Electron. It sits around 30 MB of RAM at idle, stays under 200 MB while transcribing or enhancing, and unloads local models automatically.'
			}
		],
		relatedComparisons: ['granola', 'krisp', 'loom'],
		relatedUseCases: ['engineers', 'researchers', 'lawyers']
	},
	{
		slug: 'apple-dictation',
		competitorName: 'Apple Dictation & Voice Memos',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: NEW_VERIFIED_DATE,
		headline: 'Komma vs Apple Dictation & Voice Memos',
		subtitle:
			'Compare Komma’s cross-platform Windows & macOS voice typing and local AI meeting notes against macOS’s built-in Apple Dictation and Voice Memos.',
		cardSummary:
			'Upgrade from basic built-in dictation to multi-model local ASR, custom replacements, Windows + macOS support, and bot-free meeting notes.',
		metaTitle: 'Komma vs Apple Dictation & Voice Memos: Pro Offline Upgrade | Komma',
		metaDescription:
			'Compare Komma vs Apple Dictation & Voice Memos: Windows & macOS support, Parakeet & Cohere local models, custom replacements, bot-free system audio meeting notes, and speaker diarization.',
		ogDescription:
			'Outgrowing macOS Apple Dictation and Voice Memos? Compare Komma’s $39 cross-platform offline dictation and local meeting notes.',
		ogImage: 'https://komma.so/og/vs/apple-dictation.png',
		summaryPoints: [
			{
				title: 'Works identically on Windows and macOS',
				description:
					'Apple Dictation and Voice Memos are locked to Apple devices. Komma runs natively on both Windows 10/11 (Vulkan) and macOS 13+ (Metal) under a single $39 license for up to 2 personal computers.'
			},
			{
				title: 'Full meeting notes: system audio, diarization & cited summaries',
				description:
					'Voice Memos only captures microphone audio without remote call system audio, live speaker voiceprint memory, or cited rough-note synthesis. Komma captures mic + system audio natively, separates speakers with PyAnnote + WeSpeaker (32 MB), and synthesizes cited notes with Komma Brief or Jot.'
			},
			{
				title: 'Pro dictation workflow with selectable local models',
				description:
					'Choose between Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), and Nano Lite (367 MB), backed by searchable local dictation history, clipboard fallback, and custom text replacements.'
			}
		],
		whenCompetitorFits:
			'Apple Dictation and Voice Memos are already built into macOS and iOS at no extra cost and work well for occasional short phrases or quick solo voice reminders on Apple devices. Choose Komma if you dictate daily across Windows and macOS, need custom replacements and searchable history, or want bot-free local AI meeting notes.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Included free with macOS, iOS, and iPadOS devices',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Operating systems',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'Apple platforms only (macOS, iOS, iPadOS; no Windows support)',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Offline operation & privacy',
				komma: `${KOMMA_SPECS.cloudUpload}; ${KOMMA_SPECS.offline}`,
				competitor: 'On-device dictation supported on modern Apple Silicon Macs for supported languages; iCloud sync optional for Voice Memos',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Local speech models',
				komma: 'Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB) & Lite (367 MB)',
				competitor: 'Built-in OS speech recognizer (fixed model, not user-selectable)',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Dictation power features',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Basic text insertion; no searchable dictation history or built-in clipboard fallback',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'System audio meeting capture',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Voice Memos captures microphone input only (no native Zoom/Meet/Teams system audio capture)',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Live speaker diarization',
				komma: 'Included: PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, saved voiceprints)',
				competitor: 'Not included in Apple Dictation or standard Voice Memos',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Cited AI meeting summaries',
				komma: 'Local Komma Brief 1.7B / Komma Jot 0.6B rough-note synthesis with verbatim citations',
				competitor: 'Basic Apple Intelligence summaries on newer Macs only; no verbatim transcript citations or .ics workflow',
				verifiedAt: NEW_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'apple-why-upgrade',
				question: 'Why pay $39 for Komma when macOS already includes Apple Dictation?',
				answer:
					'Komma replaces both basic dictation and a separate meeting recorder: you get modern local ASR models (Parakeet TDT 0.6B v3 and Cohere Transcribe 2.0 Nano), custom text replacements, searchable dictation history, native system-audio meeting capture, live speaker diarization, cited local summaries, and Windows + macOS parity.'
			},
			{
				id: 'apple-intel',
				question: 'Does Komma work on older Intel Macs as well as Apple Silicon?',
				answer:
					'Yes. Komma supports macOS 13 Ventura or later on both Apple Silicon and Intel Macs, plus Windows 10/11 (x64 and ARM64), with automatic CPU fallback when needed.'
			},
			{
				id: 'apple-trial',
				question: 'Can I test Komma side by side with Apple Dictation before buying?',
				answer:
					'Yes. Download Komma for a 7-day free trial with no account and no credit card required.'
			}
		],
		relatedComparisons: ['macwhisper', 'superwhisper', 'wispr-flow'],
		relatedUseCases: ['doctors', 'engineers', 'journalists']
	},
	{
		slug: 'loom',
		competitorName: 'Loom',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: NEW_VERIFIED_DATE,
		headline: 'Komma vs Loom',
		subtitle:
			'Compare Komma’s $39 one-time, offline-first local meeting notes and voice typing against Loom’s cloud video messaging and AI meeting recorder subscription.',
		cardSummary:
			'Keep internal discussions off cloud video links with 0 KB cloud upload, bot-free local capture, offline dictation, and $39 one-time pricing.',
		metaTitle: 'Komma vs Loom: Private Offline Meeting Notes Alternative | Komma',
		metaDescription:
			'Compare Komma vs Loom on 0 KB cloud upload vs cloud video hosting, $39 one-time vs monthly creator subscription, bot-free capture, offline mode, and voice typing.',
		ogDescription:
			'Need private meeting notes and fast dictation without uploading recordings to cloud video links? Compare Komma vs Loom.',
		ogImage: 'https://komma.so/og/vs/loom.png',
		summaryPoints: [
			{
				title: 'Private local notes vs. cloud-hosted video links',
				description:
					'Loom is built to upload screen recordings and meeting videos to cloud links for async viewing. Komma keeps 100% of audio, transcripts, voiceprints, and notes strictly on your local disk with 0 KB uploaded.'
			},
			{
				title: 'No meeting bots and full offline support',
				description:
					'Komma captures microphone and system audio natively via Windows WASAPI and macOS Core Audio with zero call bots, and works completely offline on flights, in-person sessions, or air-gapped machines.'
			},
			{
				title: '$39 one-time + system-wide voice typing',
				description:
					'Avoid recurring monthly creator and AI add-on subscriptions. Komma includes both local meeting notes and system-wide offline voice typing into any desktop app for $39 once.'
			}
		],
		whenCompetitorFits:
			'Loom is the right tool when you want to record async screen-and-camera walkthroughs and share instant cloud video links with teammates or customers. Choose Komma when your goal is private, offline meeting notes, live speaker diarization, verbatim citations, and fast system-wide voice typing with 0 KB cloud upload.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free tier with recording/video limits; recurring monthly/annual per-creator plans for unlimited video and AI features',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup required for free tier or paid trial',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Cloud upload & hosting',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Uploads video, audio, and transcripts to cloud servers for link sharing and AI summaries',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Loom’s AI meeting recorder uses a call bot for scheduled meetings',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires cloud upload and internet connectivity for transcripts, AI summaries, and sharing',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not designed for system-wide desktop dictation',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Local speaker diarization',
				komma: 'Included: PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, saved voiceprints)',
				competitor: 'Cloud transcription tied to uploaded Loom videos',
				verifiedAt: NEW_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Desktop recorder, browser extension, and cloud web platform',
				verifiedAt: NEW_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'loom-video',
				question: 'Does Komma record and host shareable screen videos like Loom?',
				answer:
					'No. Komma is focused specifically on private local audio capture, meeting notes with verbatim transcript citations, speaker diarization, and system-wide offline voice typing—without uploading media to the cloud.'
			},
			{
				id: 'loom-privacy',
				question: 'Why use Komma instead of a cloud meeting recorder for sensitive calls?',
				answer:
					'With Komma, 0 KB of audio or transcript data leaves your computer, no recording bot joins your call, and all notes stay under your OS full-disk encryption (FileVault or BitLocker).'
			},
			{
				id: 'loom-devices',
				question: 'How many computers does one $39 Komma license cover?',
				answer:
					'One $39 one-time license covers up to 2 personal computers across Windows 10/11 and macOS 13+, with 1 year of updates included and perpetual use of your version.'
			}
		],
		relatedComparisons: ['fathom', 'notion-ai', 'otter-ai'],
		relatedUseCases: ['engineers', 'researchers', 'journalists']
	}
];

export function getComparisonBySlug(slug: string): ComparisonPage | undefined {
	return COMPARISONS.find((item) => item.slug === slug);
}

export function getComparisonCards(): ComparisonCard[] {
	return COMPARISONS.map(({ slug, category, headline, cardSummary }) => ({
		slug,
		category,
		headline,
		cardSummary
	}));
}

export function getRelatedComparisons(slugs: string[]): ComparisonLink[] {
	return slugs
		.map((slug) => getComparisonBySlug(slug))
		.filter((item): item is ComparisonPage => Boolean(item))
		.map(({ slug, headline }) => ({ slug, headline }));
}
