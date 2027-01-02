import { KOMMA_SPECS, PLATFORM_MANIFEST } from '../data/kommaSpecs.ts';
import type {
	ComparisonCard,
	ComparisonLink,
	ComparisonPage
} from '../data/comparisons.ts';
import type { FaqItem } from '../data/seo.ts';

const VERIFIED_DATE = '2026-12-30';
const NEW_VERIFIED_DATE = '2026-12-31';
const CATALOG_VERIFIED_DATE = '2027-01-01';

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
		answer: `Komma captures your microphone and system audio directly through native OS audio APIs (${PLATFORM_MANIFEST.audioBackends}). It works silently alongside Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person meetings without adding a bot participant.`
	},
	{
		id: 'trial-and-devices',
		question: 'Can I test Komma before switching from my current tool?',
		answer: `Yes. Komma includes a 7-day free trial with no account and no credit card required. When you buy a $39 license, it covers up to 2 personal computers across ${PLATFORM_MANIFEST.summary} and includes 1 year of updates, with perpetual use of your version.`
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
		metaDescription: `Compare Komma vs Otter.ai on pricing ($39 one-time vs subscription), privacy (0 KB cloud upload), bot-free capture, offline mode, and ${PLATFORM_MANIFEST.shortSummary} support.`,
		ogDescription:
			'See how Komma’s $39 one-time offline desktop app compares to Otter.ai on privacy, meeting bots, pricing, and system-wide voice typing.',
		ogImage: 'https://komma.so/og/vs/otter-ai.png',
		summaryPoints: [
			{
				title: 'Zero bots in your calls',
				description: `OtterPilot joins calls as a visible participant. Komma captures microphone and system audio natively through ${PLATFORM_MANIFEST.audioBackends}, so no bot ever joins Zoom, Meet, Teams, or Discord.`
			},
			{
				title: '0 KB uploaded to the cloud',
				description:
					'Every recording, transcript, speaker voiceprint, and enhanced note stays inside your local application data directory. Once local models are downloaded, Komma works completely offline.'
			},
			{
				title: '$39 one-time vs monthly seat fees',
				description: `Instead of paying per user every month with monthly minute caps, Komma is a $39 one-time purchase covering up to 2 personal computers across ${PLATFORM_MANIFEST.summary} with a 7-day free trial.`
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
				answer: `No. Komma never joins your calls as a bot. It records microphone and system audio locally through ${PLATFORM_MANIFEST.audioBackends}, so other participants are never interrupted by a recording bot.`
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
				answer: `Download Komma for ${PLATFORM_MANIFEST.summary} to start the 7-day free trial with no account or credit card required. You can test both local meeting notes and system-wide voice typing immediately.`
			}
		],
		relatedComparisons: ['fireflies-ai', 'tactiq', 'read-ai'],
		relatedUseCases: ['lawyers', 'therapists', 'researchers']
	},
	{
		slug: 'fireflies-ai',
		competitorName: 'Fireflies.ai',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Fireflies.ai',
		subtitle: `An offline-first, bot-free desktop app for ${PLATFORM_MANIFEST.summary} compared against Fireflies.ai’s cloud bot and subscription storage model.`,
		cardSummary:
			'Skip the Fred bot and recurring cloud seats with native local capture, on-device diarization, and $39 one-time ownership.',
		metaTitle: 'Komma vs Fireflies.ai: No-Bot Local Meeting Notes | Komma',
		metaDescription: `Compare Komma vs Fireflies.ai: $39 one-time vs monthly subscription, 0 KB cloud upload vs cloud storage, no Fred meeting bot, and local ${PLATFORM_MANIFEST.shortSummary} models.`,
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
					'Komma uploads 0 KB of audio to the cloud and stores transcripts, notes, and voiceprints strictly on your disk under your OS full-disk encryption (FileVault, BitLocker, or Linux LUKS).'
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
				question: 'Can I use one Komma license across Windows, macOS, and Linux?',
				answer: `Yes. One $39 license covers up to 2 personal computers across ${KOMMA_SPECS.platforms}.`
			}
		],
		relatedComparisons: ['otter-ai', 'tldv', 'read-ai'],
		relatedUseCases: ['lawyers', 'financial-advisors', 'founders']
	},
	{
		slug: 'granola',
		competitorName: 'Granola',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Granola',
		subtitle: `Both tools skip meeting bots and turn rough notes into structured summaries. Here is how Komma’s 100% local, $39 one-time ${PLATFORM_MANIFEST.shortSummary} app compares to Granola’s cloud AI notepad.`,
		cardSummary: `Keep the bot-free rough-notes workflow while moving transcription and note synthesis 100% on-device for $39 one-time on ${PLATFORM_MANIFEST.summary}.`,
		metaTitle: 'Komma vs Granola: Local Offline AI Meeting Notes | Komma',
		metaDescription: `Compare Komma vs Granola: 100% local on-device AI vs cloud LLM processing, $39 one-time vs monthly subscription, ${PLATFORM_MANIFEST.shortSummary} native Rust app, plus voice typing.`,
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
				title: `Native ${PLATFORM_MANIFEST.summary} from day one`,
				description: `Komma is built in Rust + GPUI for ${KOMMA_SPECS.platforms} (${PLATFORM_MANIFEST.audioBackends}), idling around 30 MB of RAM instead of running Electron.`
			},
			{
				title: 'Includes system-wide voice typing + $39 one-time pricing',
				description:
					'Hold a shortcut to dictate into any desktop app, separate speakers locally with PyAnnote + WeSpeaker, and pay $39 once instead of an ongoing monthly subscription.'
			}
		],
		whenCompetitorFits: `Granola can suit teams that prefer cloud-hosted frontier LLM templates and collaborative cloud note sharing across an organization. Choose Komma if you need 0 KB cloud upload, offline operation, native ${PLATFORM_MANIFEST.shortSummary} support, system-wide dictation, and a one-time $39 license.`,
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
				answer: `Komma is written in native Rust + GPUI, idles around 30 MB of RAM, stays under 200 MB while active, runs via ${PLATFORM_MANIFEST.gpuBackends}, and unloads local models automatically when finished.`
			}
		],
		relatedComparisons: ['notion-ai', 'tactiq', 'otter-ai'],
		relatedUseCases: ['founders', 'engineers', 'lawyers']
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
		cardSummary: `Dictate into any ${PLATFORM_MANIFEST.summary} app with 0 KB cloud upload, ~30 MB idle RAM, and full local meeting notes for $39 once.`,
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
		relatedComparisons: ['dragon-naturallyspeaking', 'windows-voice-access', 'superwhisper'],
		relatedUseCases: ['engineers', 'writers', 'doctors']
	},
	{
		slug: 'superwhisper',
		competitorName: 'Superwhisper',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: VERIFIED_DATE,
		headline: 'Komma vs Superwhisper',
		subtitle: `Compare cross-platform ${PLATFORM_MANIFEST.shortSummary} offline dictation and local AI meeting notes for $39 one-time against Superwhisper’s macOS-first dictation tool.`,
		cardSummary: `Native ${PLATFORM_MANIFEST.summary} support, local meeting notes with speaker diarization, and $39 one-time pricing for up to 2 computers.`,
		metaTitle: `Komma vs Superwhisper: ${PLATFORM_MANIFEST.shortSummary} Offline Dictation + Notes | Komma`,
		metaDescription: `Compare Komma vs Superwhisper: $39 one-time for 2 computers across ${PLATFORM_MANIFEST.shortSummary}, built-in local AI meeting notes, live speaker diarization, and ~30 MB idle Rust app.`,
		ogDescription: `Compare Komma vs Superwhisper on ${PLATFORM_MANIFEST.shortSummary} support, local AI meeting notes, speaker diarization, and $39 one-time pricing.`,
		ogImage: 'https://komma.so/og/vs/superwhisper.png',
		summaryPoints: [
			{
				title: `Native ${PLATFORM_MANIFEST.summary} under one $39 license`,
				description: `Komma runs natively in Rust + GPUI on ${KOMMA_SPECS.platforms}. ${PLATFORM_MANIFEST.devicesSentence}`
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
		whenCompetitorFits: `Superwhisper is a strong choice for Apple-only users who want deep macOS/iOS custom prompt modes and bring-your-own cloud API keys. Choose Komma if you want ${PLATFORM_MANIFEST.summary} support, built-in local meeting notes with speaker diarization, and straightforward $39 one-time pricing.`,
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
				question: 'Does Komma run natively on Windows, macOS, and Linux?',
				answer: `Yes. Komma runs natively on ${KOMMA_SPECS.platforms}, with ${PLATFORM_MANIFEST.audioBackends} and ${PLATFORM_MANIFEST.gpuBackends}.`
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
		subtitle: `Compare cross-platform ${PLATFORM_MANIFEST.shortSummary} offline voice typing and live local meeting notes for $39 one-time against MacWhisper’s macOS-only transcription utility.`,
		cardSummary: `Native ${PLATFORM_MANIFEST.summary} support, live speaker diarization, and cited rough-note synthesis in one ~30 MB idle Rust app.`,
		metaTitle: `Komma vs MacWhisper: ${PLATFORM_MANIFEST.shortSummary} Local Dictation + Notes | Komma`,
		metaDescription: `Compare Komma vs MacWhisper on ${PLATFORM_MANIFEST.shortSummary} support, live speaker diarization, bot-free meeting notes, local Parakeet & Cohere models, and $39 one-time pricing.`,
		ogDescription: `Need local speech-to-text across ${PLATFORM_MANIFEST.summary} plus live meeting notes with speaker diarization? Compare Komma vs MacWhisper.`,
		ogImage: 'https://komma.so/og/vs/macwhisper.png',
		summaryPoints: [
			{
				title: `Native ${PLATFORM_MANIFEST.summary} under one $39 license`,
				description: `MacWhisper is built exclusively for macOS. Komma runs natively in Rust + GPUI on ${KOMMA_SPECS.platforms}, covering up to 2 personal computers on one $39 license.`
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
		whenCompetitorFits: `MacWhisper is a strong macOS utility if your primary workflow is batch-transcribing pre-recorded audio/video files or podcasts on a Mac with Whisper variants and subtitle exports. Choose Komma if you want ${PLATFORM_MANIFEST.summary} support, fast system-wide dictation, live speaker diarization, and cited local meeting notes.`,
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
				question: 'Does Komma work on Windows and Linux as well as macOS?',
				answer: `Yes. One $39 Komma license covers up to 2 personal computers across ${KOMMA_SPECS.platforms}.`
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
				answer: `Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), and Nano Lite (367 MB) deliver fast, compact local speech recognition via ${PLATFORM_MANIFEST.gpuBackends}, with automatic CPU fallback.`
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
				answer: `No. Komma captures your microphone and system audio directly through native OS APIs (${PLATFORM_MANIFEST.audioBackends}) without altering your default call audio routing.`
			},
			{
				id: 'krisp-cloud',
				question: 'Does Komma sync meeting transcripts to a web dashboard?',
				answer:
					'No. Komma uploads 0 KB to the cloud. Every transcript, voiceprint, and enhanced note stays inside your local application data directory protected by FileVault, BitLocker, or Linux LUKS.'
			},
			{
				id: 'krisp-pricing',
				question: 'Can I use Komma on both my work and personal computer?',
				answer: `Yes. One $39 license covers up to 2 personal computers across ${PLATFORM_MANIFEST.summary}.`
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
		metaDescription: `Compare Komma vs Fathom on meeting bots, 0 KB cloud upload, offline operation, system-wide voice typing, ${PLATFORM_MANIFEST.shortSummary} native performance, and $39 one-time pricing.`,
		ogDescription:
			'Want private meeting notes without a Fathom bot joining every call or uploading recordings to the cloud? Compare Komma vs Fathom.',
		ogImage: 'https://komma.so/og/vs/fathom.png',
		summaryPoints: [
			{
				title: 'Zero recording bots in client or internal calls',
				description: `Fathom joins Zoom, Google Meet, and Microsoft Teams calls as a visible bot participant. Komma captures audio natively through ${PLATFORM_MANIFEST.audioBackends}, working silently alongside any call app or in-person conversation.`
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
				answer: `No. Komma never joins your call as a participant. It captures microphone and system audio locally through native ${PLATFORM_MANIFEST.audioBackends}.`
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
		relatedComparisons: ['tldv', 'read-ai', 'otter-ai'],
		relatedUseCases: ['founders', 'lawyers', 'financial-advisors']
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
				description: `Instead of paying ongoing monthly workspace + AI seat fees, Komma is a $39 one-time purchase covering up to 2 personal computers across ${PLATFORM_MANIFEST.summary}.`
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
		subtitle: `Compare Komma’s cross-platform ${PLATFORM_MANIFEST.shortSummary} voice typing and local AI meeting notes against macOS’s built-in Apple Dictation and Voice Memos.`,
		cardSummary: `Upgrade from basic built-in dictation to multi-model local ASR, custom replacements, ${PLATFORM_MANIFEST.shortSummary} support, and bot-free meeting notes.`,
		metaTitle: 'Komma vs Apple Dictation & Voice Memos: Pro Offline Upgrade | Komma',
		metaDescription: `Compare Komma vs Apple Dictation & Voice Memos: ${PLATFORM_MANIFEST.shortSummary} support, Parakeet & Cohere local models, custom replacements, bot-free system audio meeting notes, and speaker diarization.`,
		ogDescription:
			'Outgrowing macOS Apple Dictation and Voice Memos? Compare Komma’s $39 cross-platform offline dictation and local meeting notes.',
		ogImage: 'https://komma.so/og/vs/apple-dictation.png',
		summaryPoints: [
			{
				title: `Works identically on ${PLATFORM_MANIFEST.summary}`,
				description: `Apple Dictation and Voice Memos are locked to Apple devices. Komma runs natively on ${KOMMA_SPECS.platforms} under a single $39 license for up to 2 personal computers.`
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
		whenCompetitorFits: `Apple Dictation and Voice Memos are already built into macOS and iOS at no extra cost and work well for occasional short phrases or quick solo voice reminders on Apple devices. Choose Komma if you dictate daily across ${PLATFORM_MANIFEST.summary}, need custom replacements and searchable history, or want bot-free local AI meeting notes.`,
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
				answer: `Komma replaces both basic dictation and a separate meeting recorder: you get modern local ASR models (Parakeet TDT 0.6B v3 and Cohere Transcribe 2.0 Nano), custom text replacements, searchable dictation history, native system-audio meeting capture, live speaker diarization, cited local summaries, and ${PLATFORM_MANIFEST.shortSummary} parity.`
			},
			{
				id: 'apple-platforms',
				question: 'Which Macs and desktop operating systems does Komma support?',
				answer: `Komma runs natively on ${KOMMA_SPECS.platforms}. On macOS, Komma requires Apple Silicon (M1 or newer) running macOS 13 Ventura or later.`
			},
			{
				id: 'apple-trial',
				question: 'Can I test Komma side by side with Apple Dictation before buying?',
				answer:
					'Yes. Download Komma for a 7-day free trial with no account and no credit card required.'
			}
		],
		relatedComparisons: ['windows-voice-access', 'dragon-naturallyspeaking', 'macwhisper'],
		relatedUseCases: ['writers', 'doctors', 'engineers']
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
				description: `Komma captures microphone and system audio natively via ${PLATFORM_MANIFEST.audioBackends} with zero call bots, and works completely offline on flights, in-person sessions, or air-gapped machines.`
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
					'With Komma, 0 KB of audio or transcript data leaves your computer, no recording bot joins your call, and all notes stay under your OS full-disk encryption (FileVault, BitLocker, or Linux LUKS).'
			},
			{
				id: 'loom-devices',
				question: 'How many computers does one $39 Komma license cover?',
				answer: `One $39 one-time license covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms}, with 1 year of updates included and perpetual use of your version.`
			}
		],
		relatedComparisons: ['tldv', 'fathom', 'notion-ai'],
		relatedUseCases: ['founders', 'engineers', 'researchers']
	},
	{
		slug: 'dragon-naturallyspeaking',
		competitorName: 'Dragon NaturallySpeaking',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Dragon NaturallySpeaking',
		subtitle: `Compare Komma’s $39 one-time offline voice typing and local meeting notes across ${PLATFORM_MANIFEST.summary} against Dragon’s Windows-only enterprise pricing.`,
		cardSummary: `Modern offline neural ASR on ${PLATFORM_MANIFEST.summary} plus bot-free meeting notes for $39 once instead of multi-hundred-dollar Dragon licenses.`,
		metaTitle: 'Komma vs Dragon NaturallySpeaking: Modern Offline Dictation | Komma',
		metaDescription: `Compare Komma vs Dragon NaturallySpeaking: $39 one-time vs high-cost Dragon licensing, ${PLATFORM_MANIFEST.shortSummary} support, modern local ASR models, and built-in meeting notes.`,
		ogDescription:
			'Compare Komma’s $39 cross-platform offline dictation and local meeting notes against Dragon NaturallySpeaking.',
		ogImage: 'https://komma.so/og/vs/dragon-naturallyspeaking.png',
		summaryPoints: [
			{
				title: '$39 one-time vs. enterprise-tier pricing',
				description: `Komma costs $39 once for up to 2 personal computers across ${PLATFORM_MANIFEST.summary} with a 7-day free trial, rather than hundreds of dollars per seat or annual subscriptions.`
			},
			{
				title: 'Cross-platform neural ASR with zero voice training',
				description:
					'Dragon Desktop is Windows-only. Komma runs Parakeet TDT 0.6B v3 (710 MB) and Cohere Transcribe 2.0 Nano (504 MB) natively across Windows, macOS, and Linux out of the box.'
			},
			{
				title: 'Dictation + bot-free local meeting notes',
				description:
					'Includes system-wide voice typing, custom text replacements, native system-audio capture, local speaker diarization (32 MB), and cited rough-note synthesis.'
			}
		],
		whenCompetitorFits:
			'Dragon fits Windows-only specialists who rely on legacy voice-command macros, deep EHR/legal command scripting, or specialized medical/legal enterprise deployments. Choose Komma for modern cross-platform offline dictation, local meeting notes, ~30 MB idle RAM, and $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'High upfront license fee (Dragon Professional) or recurring enterprise/cloud subscriptions',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'No self-serve free desktop trial without sales or purchase',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Operating systems',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'Windows desktop (macOS Dragon was discontinued; no Linux support)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Local on-device processing on Desktop editions; cloud tiers stream audio to Nuance/Microsoft servers',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Local speech models',
				komma: 'Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB) & Lite (367 MB)',
				competitor: 'Proprietary Dragon acoustic/language profile requiring profile setup',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Bot-free meeting notes',
				komma: 'Included: native mic + system audio capture, live diarization, verbatim citations',
				competitor: 'Focused on solo dictation rather than multi-speaker meeting notes & synthesis',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Heavyweight Windows desktop suite',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'dragon-training',
				question: 'Does Komma require reading voice-training scripts like older Dragon versions?',
				answer:
					'No. Parakeet TDT 0.6B v3 and Cohere Transcribe 2.0 Nano work accurately out of the box, and you can add custom text replacements for specialized terminology or proper nouns locally.'
			},
			{
				id: 'dragon-offline',
				question: 'Does Komma work completely offline like Dragon Desktop?',
				answer:
					'Yes. After one-time local model download and license activation, Komma runs 100% offline with 0 KB cloud upload and stores files under FileVault, BitLocker, or Linux LUKS.'
			},
			{
				id: 'dragon-os',
				question: 'Can I use Komma on macOS and Linux as well as Windows?',
				answer: `Yes. One $39 license covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms}.`
			}
		],
		relatedComparisons: ['windows-voice-access', 'wispr-flow', 'apple-dictation'],
		relatedUseCases: ['lawyers', 'doctors', 'writers']
	},
	{
		slug: 'windows-voice-access',
		competitorName: 'Windows Voice Access',
		category: 'dictation',
		categoryLabel: 'Voice Dictation',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Windows Voice Access',
		subtitle: `Compare Komma’s multi-model offline dictation and local meeting notes across ${PLATFORM_MANIFEST.summary} against Windows 11’s built-in Voice Access.`,
		cardSummary: `Upgrade from Windows-only built-in dictation to Parakeet & Cohere local models, custom replacements, ${PLATFORM_MANIFEST.shortSummary} parity, and bot-free meeting notes.`,
		metaTitle: 'Komma vs Windows Voice Access: Pro Offline Dictation & Notes | Komma',
		metaDescription: `Compare Komma vs Windows Voice Access on local ASR models (Parakeet & Cohere), custom replacements, searchable history, bot-free meeting notes, and ${PLATFORM_MANIFEST.shortSummary} support.`,
		ogDescription:
			'Outgrowing Windows 11 Voice Access? Compare Komma’s $39 cross-platform offline dictation and local meeting notes.',
		ogImage: 'https://komma.so/og/vs/windows-voice-access.png',
		summaryPoints: [
			{
				title: 'Selectable modern local ASR models + custom replacements',
				description:
					'Switch between Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), and Nano Lite (367 MB) with searchable local history, clipboard fallback, and custom replacements.'
			},
			{
				title: 'Full bot-free meeting notes & speaker diarization',
				description:
					'Windows Voice Access does not record system audio or summarize calls. Komma captures mic + system audio natively, separates speakers locally, and synthesizes cited notes.'
			},
			{
				title: `Consistent workflow across ${PLATFORM_MANIFEST.summary}`,
				description: `Runs natively on Windows 10 & 11 (not just Windows 11), macOS 13+ (Apple Silicon), and Linux under one $39 license for up to 2 computers.`
			}
		],
		whenCompetitorFits:
			'Windows Voice Access is built into Windows 11 at no cost and excels at hands-free OS navigation (clicking menus, scrolling, and mouse-grid accessibility control). Choose Komma for faster daily dictation with modern ASR models, custom replacements, Windows 10/macOS/Linux parity, and local AI meeting notes.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Included free with Windows 11',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Operating systems',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'Windows 11 only (not available on Windows 10, macOS, or Linux)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation & privacy',
				komma: `${KOMMA_SPECS.cloudUpload}; ${KOMMA_SPECS.offline}`,
				competitor: 'On-device speech pack downloaded locally on Windows 11',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Local speech models',
				komma: 'Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB) & Lite (367 MB)',
				competitor: 'Fixed built-in Windows speech model',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Dictation power features',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Hands-free OS UI control and basic dictation; no searchable dictation history or clipboard fallback',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Local AI meeting notes',
				komma: 'Built-in: WASAPI/Core Audio/PipeWire capture, live diarization, verbatim citations',
				competitor: 'Not included',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Built-in Windows 11 accessibility service',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'wva-win10',
				question: 'Does Komma work on Windows 10 as well as Windows 11?',
				answer: `Yes. Komma runs natively on ${PLATFORM_MANIFEST.platforms}, including Windows 10 and 11 (x64 & ARM64) with Vulkan 1.2+ acceleration or CPU fallback.`
			},
			{
				id: 'wva-meetings',
				question: 'Can Komma transcribe Zoom, Teams, or Meet calls in addition to dictation?',
				answer: `Yes. Komma captures both your microphone and system audio natively via ${PLATFORM_MANIFEST.audioBackends} with live speaker diarization and cited local summaries.`
			},
			{
				id: 'wva-trial',
				question: 'Can I compare Komma alongside Windows Voice Access before buying?',
				answer:
					'Yes. Download Komma to start a 7-day free trial with no account and no credit card required.'
			}
		],
		relatedComparisons: ['dragon-naturallyspeaking', 'apple-dictation', 'wispr-flow'],
		relatedUseCases: ['engineers', 'writers', 'doctors']
	},
	{
		slug: 'tactiq',
		competitorName: 'Tactiq',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Tactiq',
		subtitle: `Compare Komma’s 100% local desktop capture and $39 one-time pricing against Tactiq’s Chrome extension and cloud AI meeting subscription.`,
		cardSummary:
			'Capture any desktop call or in-person meeting with 0 KB cloud upload and no browser-caption dependency for $39 one-time.',
		metaTitle: 'Komma vs Tactiq: Offline Desktop Meeting Notes Alternative | Komma',
		metaDescription: `Compare Komma vs Tactiq: native desktop audio capture vs Chrome extension captions, 0 KB cloud upload vs cloud AI summaries, offline mode, and $39 one-time pricing.`,
		ogDescription:
			'Want bot-free meeting notes that work beyond Chrome tabs with 0 KB cloud upload? Compare Komma vs Tactiq.',
		ogImage: 'https://komma.so/og/vs/tactiq.png',
		summaryPoints: [
			{
				title: 'Works everywhere, not just inside Chrome captions',
				description: `Tactiq relies on a browser extension capturing web captions. Komma captures native audio via ${PLATFORM_MANIFEST.audioBackends} across desktop Zoom, Teams, Discord, and in-person meetings.`
			},
			{
				title: '0 KB cloud upload & 100% offline processing',
				description:
					'Komma runs local ASR, speaker diarization, and note synthesis on your own hardware, keeping transcripts inside FileVault, BitLocker, or Linux LUKS encrypted storage.'
			},
			{
				title: '$39 one-time + system-wide voice typing',
				description:
					'Avoid monthly per-user subscriptions and free-tier transcript caps, and get offline push-to-talk dictation into any desktop app included.'
			}
		],
		whenCompetitorFits:
			'Tactiq fits browser-first teams that live in Google Meet/Zoom web tabs and want lightweight Chrome-extension caption capture with cloud integrations (Notion, HubSpot, Slack). Choose Komma for native desktop + in-person capture, 0 KB cloud upload, offline operation, voice typing, and $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free tier with monthly transcript/AI credit caps; recurring monthly/annual per-user plans',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup and browser extension install required',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Capture method',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Bot-free Chrome extension capturing live web-meeting captions',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud upload & AI',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Transcripts and AI summaries processed and stored in Tactiq cloud workspace',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline & in-person meetings',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires online browser session and cloud connectivity',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not included',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Chrome browser extension + cloud web dashboard',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'tactiq-desktop',
				question: 'Does Komma work with native Zoom, Microsoft Teams, and Discord desktop apps?',
				answer: `Yes. Komma captures audio directly at the OS level via ${PLATFORM_MANIFEST.audioBackends}, so it works with native desktop apps, browsers, and in-person meetings without needing Chrome captions.`
			},
			{
				id: 'tactiq-privacy',
				question: 'Are my transcripts stored on Komma servers?',
				answer:
					'No. Komma uploads 0 KB to the cloud. Every transcript, voiceprint, and note stays on your own disk under FileVault, BitLocker, or Linux LUKS.'
			},
			{
				id: 'tactiq-pricing',
				question: 'Are there monthly transcript or AI credit limits in Komma?',
				answer:
					'No. All transcription and note-enhancement models run locally on your hardware under a $39 one-time license.'
			}
		],
		relatedComparisons: ['granola', 'read-ai', 'otter-ai'],
		relatedUseCases: ['financial-advisors', 'researchers', 'founders']
	},
	{
		slug: 'tldv',
		competitorName: 'tl;dv',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs tl;dv',
		subtitle: `Compare Komma’s bot-free, 100% local meeting notes and voice typing for $39 one-time against tl;dv’s cloud recording bot and team video library.`,
		cardSummary:
			'Skip the tl;dv call bot and recurring cloud seats with native OS capture, 0 KB cloud upload, and $39 one-time ownership.',
		metaTitle: 'Komma vs tl;dv: Bot-Free, Offline Local Meeting Notes | Komma',
		metaDescription: `Compare Komma vs tl;dv on meeting bots, 0 KB cloud upload, offline operation, system-wide voice typing, ${PLATFORM_MANIFEST.shortSummary} native app, and $39 one-time pricing.`,
		ogDescription:
			'Want private meeting notes without a tl;dv bot joining calls or uploading recordings to cloud libraries? Compare Komma vs tl;dv.',
		ogImage: 'https://komma.so/og/vs/tldv.png',
		summaryPoints: [
			{
				title: 'Zero bots in Zoom, Meet, or Teams calls',
				description: `tl;dv dispatches a recording bot into scheduled video calls. Komma captures audio natively via ${PLATFORM_MANIFEST.audioBackends} so calls stay bot-free and private.`
			},
			{
				title: '0 KB cloud upload vs. cloud video hosting',
				description:
					'All audio, transcripts, voiceprints, and cited notes stay on your local disk under FileVault, BitLocker, or Linux LUKS—with full offline support.'
			},
			{
				title: '$39 one-time + built-in offline voice typing',
				description:
					'No recurring per-seat plans or cloud AI caps. One $39 license covers up to 2 personal computers and includes system-wide push-to-talk dictation.'
			}
		],
		whenCompetitorFits:
			'tl;dv fits sales, product, and CS teams that want shareable cloud video reels, multi-meeting AI coaching reports, and CRM automation across a team library. Choose Komma for zero call bots, 0 KB cloud upload, offline + in-person capture, voice typing, and $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free tier with AI/integration limits; recurring monthly/annual per-seat plans for full AI & CRM features',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup and calendar/platform connection required',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Joins Zoom, Google Meet, and Microsoft Teams calls as a visible tl;dv bot',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud video & audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Uploads call video, audio, and transcripts to tl;dv cloud servers',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline & in-person meetings',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires online video calls and cloud connectivity',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not included',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cloud web workspace + desktop/browser integrations',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'tldv-bot',
				question: 'Does Komma join Zoom or Google Meet calls as a bot like tl;dv?',
				answer: `No. Komma captures microphone and system audio locally through ${PLATFORM_MANIFEST.audioBackends} without joining any call as a participant.`
			},
			{
				id: 'tldv-citations',
				question: 'How does Komma let me verify quotes without cloud video clips?',
				answer:
					'Komma Brief 1.7B and Komma Jot 0.6B synthesize your rough notes locally and link structured points directly back to verbatim transcript citations on your machine.'
			},
			{
				id: 'tldv-platforms',
				question: 'Which operating systems does Komma support?',
				answer: `Komma runs natively on ${PLATFORM_MANIFEST.platforms}, covering up to 2 personal computers on one $39 license.`
			}
		],
		relatedComparisons: ['fathom', 'loom', 'fireflies-ai'],
		relatedUseCases: ['founders', 'journalists', 'researchers']
	},
	{
		slug: 'read-ai',
		competitorName: 'Read.ai',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Read.ai',
		subtitle: `Compare Komma’s zero-bot, 100% local meeting notes and offline dictation for $39 one-time against Read.ai’s cloud meeting bot and engagement analytics.`,
		cardSummary:
			'Replace intrusive meeting bots and cloud analytics with 0 KB cloud upload, native local capture, and $39 one-time ownership.',
		metaTitle: 'Komma vs Read.ai: Private, No-Bot Local Meeting Notes | Komma',
		metaDescription: `Compare Komma vs Read.ai: zero meeting bots vs Read Assistant bot, 0 KB cloud upload vs cloud analytics, offline mode, voice typing, and $39 one-time pricing.`,
		ogDescription:
			'Want meeting notes without a Read.ai bot joining your calls or uploading audio to the cloud? Compare Komma vs Read.ai.',
		ogImage: 'https://komma.so/og/vs/read-ai.png',
		summaryPoints: [
			{
				title: 'No auto-joining bot in client or internal calls',
				description: `Read.ai joins calls as a visible Read Assistant bot. Komma captures audio locally through ${PLATFORM_MANIFEST.audioBackends} with zero bots and zero calendar write OAuth.`
			},
			{
				title: '0 KB cloud upload—no cloud engagement profiling',
				description:
					'Every recording, transcript, speaker voiceprint, and note stays strictly on your computer under FileVault, BitLocker, or Linux LUKS encryption.'
			},
			{
				title: '$39 one-time + offline system-wide voice typing',
				description:
					'Replace monthly per-user seats with a single $39 license covering 2 computers, including offline push-to-talk dictation into any desktop app.'
			}
		],
		whenCompetitorFits:
			'Read.ai fits organizations that want cloud-wide meeting search, automated attendee engagement/sentiment scoring, and cross-workspace email/chat recaps. Choose Komma for zero call bots, 0 KB cloud upload, read-only .ics calendar sync, offline dictation, and $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free tier with monthly report limits; recurring monthly/annual per-user plans',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Account signup and calendar OAuth connection required',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'Dispatches Read Assistant bot to join Zoom, Meet, and Teams calls',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud upload & analytics',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Uploads meeting audio/video and transcripts to Read.ai cloud servers for summaries and metrics',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Calendar permissions',
				komma: KOMMA_SPECS.calendarSync,
				competitor: 'OAuth calendar integration to auto-join scheduled meetings',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection and cloud processing',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not included',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cloud web platform + meeting bot service',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'readai-autojoin',
				question: 'Will Komma ever auto-join my calendar meetings as a bot like Read.ai?',
				answer:
					'Never. Komma only reads optional read-only .ics calendar feeds locally to help organize note titles, and never dispatches a bot into any call.'
			},
			{
				id: 'readai-privacy',
				question: 'Does Komma analyze or upload participant audio to cloud servers?',
				answer:
					'No. Komma runs speech recognition, speaker diarization, and note enhancement 100% locally with 0 KB cloud upload.'
			},
			{
				id: 'readai-devices',
				question: 'How many computers does a $39 Komma license cover?',
				answer: `One $39 license covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms}, with 1 year of updates included.`
			}
		],
		relatedComparisons: ['otter-ai', 'fireflies-ai', 'tactiq'],
		relatedUseCases: ['founders', 'therapists', 'financial-advisors']
	},
	{
		slug: 'aqua-voice',
		competitorName: 'Aqua Voice',
		category: 'dictation',
		categoryLabel: 'Voice Typing',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Aqua Voice',
		subtitle: `Compare Komma’s 100% offline local speech models and $39 one-time license on ${PLATFORM_MANIFEST.summary} against Aqua Voice’s cloud dictation and meeting notes subscription.`,
		cardSummary:
			'0 KB cloud upload, Linux support, and $39 one-time ownership instead of recurring monthly dictation subscriptions.',
		metaTitle: 'Komma vs Aqua Voice: Offline Local Dictation Alternative | Komma',
		metaDescription: `Compare Komma vs Aqua Voice on pricing ($39 one-time vs $10–$24/mo plans), 0 KB cloud upload, offline mode, Linux support, and bot-free local meeting notes.`,
		ogDescription:
			'Want fast system-wide dictation and bot-free meeting notes without cloud audio uploads or monthly plans? Compare Komma vs Aqua Voice.',
		ogImage: 'https://komma.so/og/vs/aqua-voice.png',
		summaryPoints: [
			{
				title: '0 KB cloud upload and true offline execution',
				description:
					'Aqua Voice processes speech through cloud models (Avalon). Komma runs Parakeet TDT 0.6B v3, Cohere Transcribe 2.0 Nano, and local note enhancement entirely on your own hardware with zero internet required after setup.'
			},
			{
				title: '$39 one-time instead of $120–$228/year plans',
				description: `Aqua Voice caps free usage at 2,000 words and charges $10–$19/month billed annually ($12–$24 monthly) for unlimited dictation and meetings. Komma is a $39 one-time license for up to 2 computers with unlimited local usage.`
			},
			{
				title: 'Native Windows, macOS, and Linux support',
				description: `Built natively in Rust + GPUI (~30 MB idle RAM), Komma supports ${PLATFORM_MANIFEST.platforms} with Vulkan, Metal, and CPU fallback.`
			}
		],
		whenCompetitorFits:
			'Aqua Voice can fit users who want cloud-synced dictation across desktop and mobile (iPhone and Android) with cloud context features and do not mind a recurring subscription. Choose Komma if you want 100% offline local models, 0 KB cloud upload, Linux support, and $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor:
					'Free tier (2,000 words, first 3 meetings); Pro $10/mo annual ($12 monthly); Max $19/mo annual ($24 monthly)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Free tier with 2,000-word and 3-meeting cap; account required',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Cloud-processed speech recognition and meeting notes; zero data retention limited to Business tier',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for cloud dictation and meeting transcription',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting notes & bots',
				komma: `${KOMMA_SPECS.meetingBots}; local PyAnnote + WeSpeaker diarization & cited notes`,
				competitor: 'Bot-free Notetaker included (3 meetings/mo on Pro, unlimited on Max) via cloud processing',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS, Windows, iPhone, and Android (no Linux desktop client)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'System-wide dictation with custom instructions and personal dictionary',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cloud-backed desktop & mobile clients',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'aqua-offline',
				question: 'Does Komma require an internet connection like Aqua Voice?',
				answer:
					'No. After a one-time local model download and license activation, Komma runs speech recognition, speaker diarization, and meeting note enhancement 100% offline with 0 KB cloud upload.'
			},
			{
				id: 'aqua-limits',
				question: 'Does Komma limit monthly words or meetings?',
				answer:
					'No. Because inference runs locally on your own computer, Komma has no word quotas, no monthly meeting caps, and no tiered Pro vs. Max upgrade walls.'
			},
			{
				id: 'aqua-linux',
				question: 'Does Komma support Linux in addition to Windows and macOS?',
				answer: `Yes. One $39 license covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms}.`
			}
		],
		relatedComparisons: ['wispr-flow', 'willow-voice', 'spokenly'],
		relatedUseCases: ['engineers', 'writers', 'accessibility-rsi']
	},
	{
		slug: 'voiceink',
		competitorName: 'VoiceInk',
		category: 'dictation',
		categoryLabel: 'Voice Typing',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs VoiceInk',
		subtitle: `Both tools offer local, one-time-purchase dictation. Compare Komma’s cross-platform ${PLATFORM_MANIFEST.shortSummary} Rust app and bot-free meeting notes against macOS-only VoiceInk.`,
		cardSummary:
			'Cross-platform Windows, macOS & Linux support plus bot-free meeting notes and local speaker diarization for $39 one-time.',
		metaTitle: 'Komma vs VoiceInk: Cross-Platform Local Dictation & Meeting Notes | Komma',
		metaDescription: `Compare Komma vs VoiceInk: Windows, macOS & Linux vs macOS-only, integrated bot-free meeting notes + diarization, ~30 MB idle Rust app, and $39 one-time pricing for 2 devices.`,
		ogDescription:
			'Like VoiceInk’s local privacy and one-time pricing, but need Windows/Linux support and bot-free meeting notes? Compare Komma vs VoiceInk.',
		ogImage: 'https://komma.so/og/vs/voiceink.png',
		summaryPoints: [
			{
				title: 'Windows, macOS, and Linux on one license',
				description: `VoiceInk is built for macOS (with a companion iOS app). Komma covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms} for the same $39 one-time price.`
			},
			{
				title: 'Built-in bot-free meeting notes & speaker diarization',
				description:
					'Beyond hold-to-talk dictation, Komma captures system + mic audio natively, runs local PyAnnote + WeSpeaker speaker diarization (32 MB), and synthesizes rough notes with verbatim transcript citations.'
			},
			{
				title: 'Native Rust + GPUI (~30 MB idle RAM)',
				description:
					'Komma unloads local models automatically after transcription or enhancement so background memory returns to ~30 MB on 4 GB RAM+ machines.'
			}
		],
		whenCompetitorFits:
			'VoiceInk is a strong choice if you are exclusively on macOS and iOS, want an open-source Swift dictation utility, and only need a single-Mac ($25) dictation license. Choose Komma if you work across Windows, macOS, or Linux, or want integrated bot-free meeting notes, local speaker diarization, and cited summaries alongside voice typing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor:
					'One-time purchase: $25 Solo (1 Mac), $39 Personal (2 Macs), $49 Extended (3 Macs) with lifetime updates',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: '7-day free trial and 14-day money-back guarantee',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS desktop app and iOS companion (no Windows or Linux)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Local on-device transcription on Mac (optional external AI cleanup providers)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Bot-free meeting notes',
				komma: `${KOMMA_SPECS.meetingBots}; local Komma Brief/Jot synthesis with verbatim citations`,
				competitor: 'Focused on voice-to-text dictation rather than multi-speaker meeting note synthesis',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Local speaker diarization',
				komma: 'Included: PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, saved voiceprints)',
				competitor: 'Not a dedicated real-time meeting diarization workspace',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Works offline on macOS once local models are downloaded',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Native macOS Swift application (open-source)',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'voiceink-platforms',
				question: 'Can I use one Komma license on both a MacBook and a Windows or Linux PC?',
				answer: `Yes. Komma’s $39 one-time license covers up to 2 personal computers across ${PLATFORM_MANIFEST.summary}, whereas VoiceInk is macOS-only on desktop.`
			},
			{
				id: 'voiceink-meetings',
				question: 'Does Komma handle full meetings in addition to voice typing?',
				answer:
					'Yes. Komma captures both microphone and system audio locally without bots, separates speakers with PyAnnote + WeSpeaker (32 MB), and synthesizes rough notes with verbatim transcript citations.'
			},
			{
				id: 'voiceink-privacy',
				question: 'Does Komma keep all audio and transcripts offline like VoiceInk?',
				answer:
					'Yes. Komma uploads 0 KB of audio, transcripts, or speaker voiceprints to the cloud and runs completely offline after one-time model setup.'
			}
		],
		relatedComparisons: ['superwhisper', 'macwhisper', 'spokenly'],
		relatedUseCases: ['engineers', 'writers', 'students']
	},
	{
		slug: 'willow-voice',
		competitorName: 'Willow Voice',
		category: 'dictation',
		categoryLabel: 'Voice Typing',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Willow Voice',
		subtitle: `Compare Komma’s 100% offline local AI and $39 one-time license against Willow Voice’s cloud dictation and bot-free notetaker subscription.`,
		cardSummary:
			'Replace $12–$35/month cloud dictation subscriptions with 0 KB cloud upload, offline local models, and $39 one-time ownership.',
		metaTitle: 'Komma vs Willow Voice: Offline Dictation & Meeting Notes | Komma',
		metaDescription: `Compare Komma vs Willow Voice: $39 one-time vs $12–$35/mo plans, 0 KB cloud upload vs cloud speech models, offline operation, Linux support, and local diarization.`,
		ogDescription:
			'Compare Komma’s $39 one-time offline desktop app against Willow Voice’s cloud speech-to-text subscription.',
		ogImage: 'https://komma.so/og/vs/willow-voice.png',
		summaryPoints: [
			{
				title: 'Zero cloud audio streaming or paid privacy tiers',
				description:
					'Willow Voice reserves enforced zero-data-retention privacy mode for its Business plan ($28–$35/mo). Komma enforces 0 KB cloud upload by default on every $39 license because every model runs locally.'
			},
			{
				title: 'One $39 payment vs. recurring monthly billing',
				description:
					'Willow Pro costs $12/month billed annually ($15 monthly) and Business costs $28/month billed annually ($35 monthly). Komma is $39 once for up to 2 computers with unlimited offline dictation and meeting notes.'
			},
			{
				title: 'Works offline across Windows, macOS, and Linux',
				description: `Komma runs locally with zero network dependency across ${PLATFORM_MANIFEST.platforms}, including Linux desktops.`
			}
		],
		whenCompetitorFits:
			'Willow Voice can fit users who want cloud-hosted AI rewriting (Willow Scribe) synced across Mac, Windows, iPhone, and Android and prefer a managed cloud subscription. Choose Komma if you want default 0 KB cloud upload, true offline execution, Linux support, and $39 one-time pricing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor:
					'Basic Free (Frontier Mini, limited notes); Pro $12/mo annual ($15 monthly); Business $28/mo annual ($35 monthly)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Free Basic tier (no credit card required); account required for paid tiers',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload & privacy',
				komma: KOMMA_SPECS.cloudUpload,
				competitor:
					'Cloud speech-to-text models (Frontier Mini / Pro); enforced zero data retention and HIPAA mode require Business plan',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for cloud speech models and AI Scribe',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting notes & bots',
				komma: `${KOMMA_SPECS.meetingBots}; local PyAnnote + WeSpeaker diarization & cited notes`,
				competitor: 'Bot-free Willow Notetaker (limited on Basic, unlimited on Pro and above) via cloud processing',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS, Windows, iPhone, and Android (no Linux desktop client)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'System-wide dictation with style memory and AI Scribe formatting',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cloud-connected desktop & mobile apps',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'willow-privacy-tier',
				question: 'Do I have to pay extra for zero data retention in Komma?',
				answer:
					'No. Every $39 Komma license processes audio, speaker voiceprints, and meeting notes 100% locally with 0 KB uploaded to the cloud—there is no separate Business tier required for privacy.'
			},
			{
				id: 'willow-tco',
				question: 'How does Komma’s 3-year cost compare to Willow Voice Pro?',
				answer:
					'Willow Pro billed annually ($12/mo) totals $432 over 3 years ($540 billed monthly). Komma is a $39 one-time purchase covering up to 2 personal computers, with perpetual use of your version.'
			},
			{
				id: 'willow-offline',
				question: 'Does Komma work on flights or restricted networks?',
				answer:
					'Yes. Once you download your chosen local models, Komma dictates and transcribes meetings completely offline.'
			}
		],
		relatedComparisons: ['wispr-flow', 'aqua-voice', 'krisp'],
		relatedUseCases: ['founders', 'sales', 'lawyers']
	},
	{
		slug: 'talon-voice',
		competitorName: 'Talon Voice',
		category: 'dictation',
		categoryLabel: 'Voice Typing',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Talon Voice',
		subtitle: `Compare Komma’s zero-config offline neural dictation and bot-free meeting notes against Talon Voice’s scriptable hands-free computer control system.`,
		cardSummary:
			'Ready-to-use local neural dictation and bot-free meeting notes in minutes without authoring Python or .talon command grammars.',
		metaTitle: 'Komma vs Talon Voice: Fast Local Dictation vs Hands-Free Control | Komma',
		metaDescription: `Compare Komma vs Talon Voice on setup speed, natural prose dictation, local meeting notes & diarization, eye-tracking/command scripting, and cross-platform ${PLATFORM_MANIFEST.shortSummary} support.`,
		ogDescription:
			'Comparing Komma and Talon Voice for RSI relief, hands-free writing, and local privacy on Windows, macOS, and Linux.',
		ogImage: 'https://komma.so/og/vs/talon-voice.png',
		summaryPoints: [
			{
				title: 'Zero scripting required for natural prose & notes',
				description:
					'Talon excels at programmable keyboard/mouse replacement via `.talon` files and Python scripts. Komma works out of the box for natural-speech dictation with modern neural ASR (Parakeet TDT 0.6B v3 & Cohere Transcribe 2.0 Nano).'
			},
			{
				title: 'Combines dictation with bot-free meeting notes',
				description: `Komma captures both mic and system audio natively (${PLATFORM_MANIFEST.audioBackends}), separates speakers locally, and synthesizes rough notes with verbatim citations—capabilities outside Talon’s command-control scope.`
			},
			{
				title: 'Both respect local privacy across desktop OSes',
				description: `Like Talon, Komma supports Windows, macOS, and Linux locally—adding Wayland/PipeWire audio compatibility and a ~30 MB idle Rust + GPUI interface for $39 one-time.`
			}
		],
		whenCompetitorFits:
			'Talon Voice is unmatched if you need full hands-free OS control—eye tracking, pop-to-click noises, phonetic alphabet coding, and custom Python/.talon command automation for severe RSI or motor accessibility. Choose Komma (or pair it alongside Talon) when you want fast, natural-language offline dictation and bot-free local meeting notes with zero configuration.',
		rows: [
			{
				feature: 'Primary focus',
				komma: 'Natural-language offline voice typing + bot-free local meeting notes & diarization',
				competitor: 'Programmable hands-free computer control, voice coding, noise triggers, and eye tracking',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor: 'Free public build; optional Patreon subscription for beta releases and early features',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Setup & learning curve',
				komma: 'Ready in minutes: download local model, set global shortcut, and speak naturally',
				competitor: 'Requires installing community command sets (e.g. knausj_talon) and learning/customizing grammars',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Runs locally on-device with local speech engines (Conformer/Wav2Letter)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Bot-free meeting notes & diarization',
				komma: `${KOMMA_SPECS.meetingBots}; local PyAnnote + WeSpeaker diarization & cited note enhancement`,
				competitor: 'Not designed for meeting recording, speaker diarization, or structured note synthesis',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS, Windows, and Linux (X11)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Full OS & mouse automation',
				komma: 'Focused on text insertion, clipboard fallback, and custom text replacements',
				competitor: 'Deep OS command automation, eye-tracker mouse control, and custom Python scripting',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Native desktop runtime + embedded Python scripting environment',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'talon-rsi',
				question: 'Can Komma help with RSI and hand strain without learning Talon command syntax?',
				answer:
					'Yes. Komma lets you dictate emails, documents, messages, and notes naturally into any desktop app using a single hold-to-talk shortcut—with zero scripting or grammar memorization.'
			},
			{
				id: 'talon-together',
				question: 'Can I use Komma alongside Talon Voice?',
				answer:
					'Yes. Many accessibility-focused users rely on Talon for hands-free navigation and window commands while using Komma for high-accuracy natural prose dictation and bot-free local meeting notes.'
			},
			{
				id: 'talon-linux',
				question: 'How does Komma run on Linux compared to Talon?',
				answer:
					'Komma ships natively for Ubuntu 22.04+, Fedora, and Arch (x64 & ARM64) with ALSA / PipeWire audio capture, Vulkan UI rendering, and local CPU inference.'
			}
		],
		relatedComparisons: ['dragon-naturallyspeaking', 'windows-voice-access', 'apple-dictation'],
		relatedUseCases: ['accessibility-rsi', 'engineers', 'writers']
	},
	{
		slug: 'spokenly',
		competitorName: 'Spokenly',
		category: 'dictation',
		categoryLabel: 'Voice Typing',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Spokenly',
		subtitle: `Compare Komma’s unified offline voice typing and bot-free local meeting notes workspace against Spokenly’s dictation-focused desktop and mobile app.`,
		cardSummary:
			'Adds bot-free local meeting capture, real-time speaker diarization, and cited rough-note synthesis alongside offline voice typing for $39 one-time.',
		metaTitle: 'Komma vs Spokenly: Local Dictation + Bot-Free Meeting Notes | Komma',
		metaDescription: `Compare Komma vs Spokenly on local offline models, $39 one-time pricing vs $12/mo Pro cloud tier, bot-free meeting notes, local speaker diarization, and ${PLATFORM_MANIFEST.shortSummary} support.`,
		ogDescription:
			'Both support local offline models on Windows, macOS, and Linux. Compare Komma’s integrated bot-free meeting notes and diarization against Spokenly.',
		ogImage: 'https://komma.so/og/vs/spokenly.png',
		summaryPoints: [
			{
				title: 'Full bot-free meeting notes + speaker diarization built in',
				description:
					'Spokenly focuses on voice dictation and prompt typing. Komma combines system-wide offline dictation with native meeting capture, local PyAnnote + WeSpeaker diarization (32 MB), and cited note enhancement.'
			},
			{
				title: 'All local AI models included for $39 one-time',
				description:
					'Spokenly’s Pro tier ($12/mo billed annually) relies on cloud models for AI cleanup and polish, while Local+ is $39 lifetime for dictation extras. Komma includes local transcription, diarization, and local LLM note synthesis (Komma Brief & Jot) in one $39 license.'
			},
			{
				title: 'Lightweight Rust + GPUI (~30 MB idle RAM)',
				description:
					'Komma keeps active memory under 200 MB with GPU acceleration and unloads weights automatically when idle.'
			}
		],
		whenCompetitorFits:
			'Spokenly is a compelling option if you only need free local dictation (or bring-your-own API keys) plus phone-to-computer dictation sync across iOS and Android. Choose Komma if you want both offline system-wide voice typing and a complete bot-free local meeting notes workflow with speaker diarization and verbatim transcript citations.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor:
					'Free ($0 local Whisper/Parakeet or BYO API keys); Local+ $39 lifetime (UI & sync extras); Pro $12/mo billed yearly (cloud models & AI polish)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Free forever local dictation tier (no account needed); 14-day refund on paid plans',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Local-only mode keeps audio on device; Pro cloud models and BYO cloud keys send audio to remote APIs',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Bot-free meeting notes',
				komma: `${KOMMA_SPECS.meetingBots}; local Komma Brief 1.7B / Jot 0.6B synthesis with verbatim citations`,
				competitor: 'Primarily a voice-typing and prompt-dictation app rather than a structured meeting notes workspace',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Local speaker diarization',
				komma: 'Included: PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, saved voiceprints)',
				competitor: 'Not built for multi-speaker meeting diarization and persistent speaker voiceprints',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Works offline with local Whisper/Parakeet models; Pro cloud polish requires internet',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & devices',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.devices}`,
				competitor: 'macOS, Windows, Linux, iOS, and Android',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Architecture & idle RAM',
				komma: `${KOMMA_SPECS.idleRam}; ${KOMMA_SPECS.runtime}`,
				competitor: 'Cross-platform desktop & mobile dictation clients',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'spokenly-meetings',
				question: 'What does Komma include that Spokenly does not?',
				answer:
					'Alongside system-wide offline voice typing, Komma captures system + mic audio natively for meetings without bots, runs local PyAnnote + WeSpeaker speaker diarization, and synthesizes rough notes with verbatim transcript citations using local models.'
			},
			{
				id: 'spokenly-cloud',
				question: 'Does Komma need cloud API keys for note formatting or enhancement?',
				answer:
					'No. Komma ships fine-tuned local note enhancement models (Komma Brief 1.7B and Komma Jot 0.6B) so you never need to pay for cloud API keys or send transcripts to external LLMs.'
			},
			{
				id: 'spokenly-devices',
				question: 'How many computers does Komma’s $39 license cover?',
				answer: `One $39 one-time license covers up to 2 personal computers across ${PLATFORM_MANIFEST.summary}.`
			}
		],
		relatedComparisons: ['voiceink', 'aqua-voice', 'superwhisper'],
		relatedUseCases: ['engineers', 'multilingual', 'students']
	},
	{
		slug: 'jamie',
		competitorName: 'Jamie',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Jamie',
		subtitle: `Both apps capture meetings without call bots. Compare Komma’s 100% offline on-device processing and $39 one-time license against Jamie’s EU-hosted cloud subscription.`,
		cardSummary:
			'True 0 KB cloud upload, offline operation, system-wide voice typing, and $39 one-time pricing instead of $24–$55/month subscriptions.',
		metaTitle: 'Komma vs Jamie: Offline Local Bot-Free Meeting Notes | Komma',
		metaDescription: `Compare Komma vs Jamie: 0 KB cloud upload vs EU cloud servers, $39 one-time vs $24–$55/mo plans, unlimited meeting duration, Linux support, and offline voice typing.`,
		ogDescription:
			'Want bot-free meeting notes that never upload audio to any cloud server and cost $39 once? Compare Komma vs Jamie.',
		ogImage: 'https://komma.so/og/vs/jamie.png',
		summaryPoints: [
			{
				title: 'On-device processing vs. cloud servers',
				description:
					'Jamie avoids meeting bots and hosts data in Europe, but still uploads audio and transcripts to cloud servers for AI processing. Komma uploads 0 KB to any server—everything runs locally on your machine.'
			},
			{
				title: '$39 one-time vs. $24–$55/month subscriptions',
				description:
					'Jamie Plus starts at $24/month billed annually ($29 monthly) with a 20-meeting/month cap, and Pro is $46/month annual ($55 monthly). Komma is $39 once with unlimited local meetings and no duration caps.'
			},
			{
				title: 'Includes offline system-wide voice typing',
				description:
					'Komma pairs bot-free meeting notes with hold-to-talk offline dictation into any desktop app across Windows, macOS, and Linux.'
			}
		],
		whenCompetitorFits:
			'Jamie is a strong choice for European teams that want a managed cloud workspace with shared team templates, Salesforce/HubSpot CRM sync, and ISO 27001 / SOC 2 cloud compliance. Choose Komma if you want 0 KB cloud upload, full offline operation, unlimited meeting length, system-wide voice typing, and $39 one-time ownership.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor:
					'Free (10 notes/mo, 30-min cap); Plus $24/mo annual ($29 monthly, 20 notes); Pro $46/mo annual ($55 monthly); Team $37/seat/mo annual',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Free trial',
				komma: KOMMA_SPECS.trial,
				competitor: 'Free tier with 10 AI notes/month and 30-minute meeting cap; account required',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio & transcript upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Audio transcribed and summarized on EU-hosted cloud infrastructure',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots',
				komma: KOMMA_SPECS.meetingBots,
				competitor: 'No meeting bots (captures desktop audio directly)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline operation',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection for cloud transcription, summaries, and Ask Jamie chat',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting limits & duration',
				komma: 'Unlimited meetings and unlimited duration (bounded only by local disk space)',
				competitor: '30-min cap on Free, 2h cap / 20 notes on Plus, 5h cap on Pro',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Focused on meeting notes rather than system-wide desktop dictation',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & idle RAM',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.idleRam}`,
				competitor: 'macOS, Windows, and iOS clients connected to cloud workspace (no Linux)',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'jamie-eu-cloud',
				question: 'How does Komma’s privacy differ from Jamie’s EU-hosted cloud?',
				answer:
					'Jamie processes meetings on European cloud servers. Komma eliminates cloud transmission altogether—0 KB of audio, transcripts, or speaker voiceprints ever leave your computer.'
			},
			{
				id: 'jamie-pricing',
				question: 'How much can I save switching from Jamie to Komma?',
				answer:
					'Jamie Plus costs $288/year ($864 over 3 years) and Pro costs $552/year ($1,656 over 3 years) billed annually. Komma is a $39 one-time purchase covering up to 2 personal computers.'
			},
			{
				id: 'jamie-bots',
				question: 'Does Komma work across Zoom, Teams, Meet, and in-person meetings without bots?',
				answer: `Yes. Komma captures audio natively via ${PLATFORM_MANIFEST.audioBackends} without joining calls as a bot, and works completely offline for in-person meetings too.`
			}
		],
		relatedComparisons: ['granola', 'krisp', 'loom'],
		relatedUseCases: ['consultants', 'lawyers', 'sales']
	},
	{
		slug: 'zoom-ai-companion',
		competitorName: 'Zoom AI Companion',
		category: 'meeting-notes',
		categoryLabel: 'Meeting Notes',
		verifiedAt: CATALOG_VERIFIED_DATE,
		headline: 'Komma vs Zoom AI Companion',
		subtitle: `Compare Komma’s cross-platform, 100% local meeting notes and voice typing against Zoom AI Companion’s cloud-hosted, Zoom-centric assistant.`,
		cardSummary:
			'Works across Zoom, Meet, Teams, Discord, and in-person meetings with 0 KB cloud upload and zero host-permission roadblocks.',
		metaTitle: 'Komma vs Zoom AI Companion: Offline Cross-Platform Alternative | Komma',
		metaDescription: `Compare Komma vs Zoom AI Companion: 0 KB cloud upload vs Zoom cloud processing, works on Meet/Teams/Discord/in-person, offline mode, voice typing, and $39 one-time pricing.`,
		ogDescription:
			'Need private local meeting notes that work on Zoom, Google Meet, Microsoft Teams, Discord, and in-person calls? Compare Komma vs Zoom AI Companion.',
		ogImage: 'https://komma.so/og/vs/zoom-ai-companion.png',
		summaryPoints: [
			{
				title: 'Works on every call platform—not just Zoom',
				description: `Zoom AI Companion is built around paid Zoom Workplace accounts and host controls. Komma captures audio natively via ${PLATFORM_MANIFEST.audioBackends} across Zoom, Google Meet, Microsoft Teams, Discord, lectures, and in-person sessions.`
			},
			{
				title: '0 KB cloud upload and no host toggle required',
				description:
					'Zoom AI Companion processes summaries in Zoom’s cloud and requires the meeting host to enable it. Komma transcribes, diarizes, and summarizes locally on your own device with zero cloud upload.'
			},
			{
				title: 'Adds offline system-wide voice typing',
				description:
					'Hold a global shortcut to dictate directly into email, Slack, docs, or code editors—completely offline—in the same $39 one-time native Rust app.'
			}
		],
		whenCompetitorFits:
			'Zoom AI Companion fits organizations already standardized on paid Zoom Workplace accounts where every meeting happens inside Zoom and cloud-generated recaps are approved by IT. Choose Komma if you meet across multiple platforms (Zoom, Meet, Teams, Discord, in-person), require 0 KB cloud upload, or also want offline system-wide voice typing.',
		rows: [
			{
				feature: 'Pricing & billing',
				komma: KOMMA_SPECS.priceDetail,
				competitor:
					'Included at no additional cost with eligible paid Zoom Workplace subscriptions (requires paid Zoom plan)',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting platform coverage',
				komma: 'Zoom, Google Meet, Microsoft Teams, Discord, Slack, lectures, and in-person conversations',
				competitor: 'Centered on Zoom Workplace meetings and Zoom ecosystem products',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Cloud audio & transcript upload',
				komma: KOMMA_SPECS.cloudUpload,
				competitor: 'Cloud-processed within Zoom’s infrastructure and AI services',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Meeting bots & host controls',
				komma: `${KOMMA_SPECS.meetingBots}; no third-party bot or Zoom host feature toggle needed`,
				competitor: 'Native to Zoom (no third-party bot), but controlled by meeting host / account admin settings',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Offline & in-person support',
				komma: KOMMA_SPECS.offline,
				competitor: 'Requires internet connection and Zoom cloud services',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Verbatim transcript citations',
				komma: 'Local Komma Brief/Jot notes linked directly to verbatim transcript citations on disk',
				competitor: 'Cloud meeting summaries inside Zoom Workplace',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'System-wide voice typing',
				komma: KOMMA_SPECS.dictation,
				competitor: 'Not a system-wide desktop dictation tool',
				verifiedAt: CATALOG_VERIFIED_DATE
			},
			{
				feature: 'Platforms & idle RAM',
				komma: `${KOMMA_SPECS.platforms}; ${KOMMA_SPECS.idleRam}`,
				competitor: 'Bundled inside Zoom Workplace desktop/web/mobile apps',
				verifiedAt: CATALOG_VERIFIED_DATE
			}
		],
		faqs: [
			{
				id: 'zoom-other-apps',
				question: 'Does Komma work when clients invite me to Google Meet or Microsoft Teams?',
				answer: `Yes. Because Komma captures audio at the OS level (${PLATFORM_MANIFEST.audioBackends}), it works identically on Zoom, Google Meet, Microsoft Teams, Discord, Slack huddles, and in-person conversations.`
			},
			{
				id: 'zoom-privacy',
				question: 'Does Komma send Zoom call audio to any cloud server?',
				answer:
					'No. Komma runs speech recognition, speaker diarization, and note enhancement 100% locally with 0 KB cloud upload, keeping every transcript under your OS full-disk encryption.'
			},
			{
				id: 'zoom-free-account',
				question: 'Do I need a paid Zoom plan to use Komma on Zoom calls?',
				answer:
					'No. Komma works independently of your Zoom subscription tier and costs $39 one-time for up to 2 personal computers.'
			}
		],
		relatedComparisons: ['krisp', 'loom', 'jamie'],
		relatedUseCases: ['product-managers', 'consultants', 'sales']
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
