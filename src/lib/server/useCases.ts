import { KOMMA_SPECS, PLATFORM_MANIFEST } from '../data/kommaSpecs.ts';
import type { FaqItem } from '../data/seo.ts';
import type { UseCaseCard, UseCaseLink, UseCasePage } from '../data/useCases.ts';

const USE_CASE_VERIFIED_DATE = '2026-12-31';
const CATALOG_USE_CASE_VERIFIED_DATE = '2027-01-01';

export const USE_CASES_HUB_FAQS: FaqItem[] = [
	{
		id: 'uc-offline',
		question: 'Can Komma be used in confidential or air-gapped environments?',
		answer:
			'Yes. Once you download your preferred local models, Komma runs with zero internet access and uploads 0 KB of audio, transcripts, or notes to the cloud. All workspace files stay in your local user directory under OS full-disk encryption (FileVault, BitLocker, or Linux LUKS).'
	},
	{
		id: 'uc-bots',
		question: 'Will clients, patients, or interviewees see a recording bot?',
		answer: `Never. Komma captures microphone and system audio locally through ${PLATFORM_MANIFEST.audioBackends}, working quietly alongside Zoom, Google Meet, Microsoft Teams, Discord, or in-person conversations without joining calls as a bot.`
	},
	{
		id: 'uc-license',
		question: 'Can I expense Komma for work or install it on two computers?',
		answer: `Yes. Komma is a $39 one-time purchase covering up to 2 personal computers across ${PLATFORM_MANIFEST.summary}, and Polar automatically emails a full tax invoice and receipt right after checkout.`
	}
];

export const USE_CASES: UseCasePage[] = [
	{
		slug: 'lawyers',
		role: 'Lawyers & Legal Teams',
		badge: 'Legal',
		headline: 'Offline meeting notes and voice dictation for lawyers',
		subtitle: `Protect attorney-client privilege with 0 KB cloud upload, bot-free call capture, verbatim transcript citations, and system-wide legal dictation on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Preserve client confidentiality across intake calls, negotiations, and briefs with 100% local transcription and zero meeting bots.',
		metaTitle: 'Komma for Lawyers: Private Offline Legal Dictation & Meeting Notes',
		metaDescription: `Offline-first dictation and bot-free meeting notes for attorneys. 0 KB cloud upload, verbatim transcript citations, local speaker diarization, $39 one-time for ${PLATFORM_MANIFEST.shortSummary}.`,
		ogDescription:
			'Private, 100% local meeting notes and system-wide voice typing built for privileged legal conversations. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/lawyers.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: '0 KB cloud upload for privileged conversations',
				detail:
					'Audio, transcripts, and speaker voiceprints never leave your computer: no third-party transcription APIs, no cloud retention policies, and no model training on client matters.'
			},
			{
				title: 'Zero bots in client calls or opposing counsel meetings',
				detail: `Komma captures system and microphone audio natively via ${PLATFORM_MANIFEST.audioBackends}, so no third-party bot joins Zoom, Teams, or Meet calls.`
			},
			{
				title: 'OS-level encryption and air-gapped operation',
				detail:
					'All files live inside your local application data directory protected by macOS FileVault, Windows BitLocker, or Linux LUKS, and Komma works fully offline once models are downloaded.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Capture client intake and strategy calls locally',
				description:
					'Start recording alongside Zoom, Teams, or in-person consultations without inviting a bot. Komma separates counsel and client voices in real time and remembers named speakers locally.',
				kommaFeature: 'Bot-free native capture + PyAnnote/WeSpeaker diarization'
			},
			{
				step: '02',
				title: 'Turn rough case notes into cited summaries',
				description:
					'Jot key dates, objections, and follow-ups during the call. Komma synthesizes your rough notes into structured matter notes linked directly to verbatim transcript citations.',
				kommaFeature: 'Local note enhancement with verbatim citations'
			},
			{
				step: '03',
				title: 'Dictate memos, emails, and briefs into any app',
				description:
					'Hold your global shortcut to dictate directly into Word, Outlook, case management tools, or email, with custom text replacements for citations and recurring legal phrases.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast, accurate local speech recognition for long client calls and dictation.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Distinguishes attorneys, witnesses, and clients locally without uploading voiceprints.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Fine-tuned for long meetings where structured summaries and verbatim citations matter.'
			}
		],
		faqs: [
			{
				id: 'lawyers-cloud',
				question: 'Does Komma send any client audio or transcripts to external servers?',
				answer:
					'No. Komma uploads 0 KB of audio, transcripts, or notes to the cloud. All speech recognition, speaker diarization, and note enhancement run locally on your machine.'
			},
			{
				id: 'lawyers-delete',
				question: 'Can I permanently delete recordings and transcripts after a matter closes?',
				answer:
					'Yes. Every audio file, transcript, and note is stored inside your local application data directory under your OS account permissions, and you can export or permanently delete any item at any time.'
			},
			{
				id: 'lawyers-receipt',
				question: 'Does Komma provide a tax invoice for firm reimbursement?',
				answer:
					'Yes. Checkout is processed via Polar, which emails a full receipt and tax invoice immediately for your $39 one-time license.'
			}
		],
		relatedUseCases: ['doctors', 'financial-advisors', 'therapists'],
		relatedComparisons: ['otter-ai', 'fireflies-ai', 'dragon-naturallyspeaking']
	},
	{
		slug: 'doctors',
		role: 'Doctors & Clinicians',
		badge: 'Healthcare',
		headline: 'Local voice typing and private session notes for clinicians',
		subtitle:
			'Dictate clinical documentation directly into desktop apps and summarize conversations locally with 0 KB cloud upload and zero third-party bots.',
		cardSummary:
			'Keep patient audio strictly on-device while speeding up charting with offline system-wide dictation and local structured notes.',
		metaTitle: 'Komma for Doctors & Clinicians: Offline Medical Dictation & Notes',
		metaDescription: `100% on-device voice typing and local meeting notes for healthcare practitioners. 0 KB cloud upload, works offline, ~30 MB idle RAM, $39 one-time for ${PLATFORM_MANIFEST.shortSummary}.`,
		ogDescription: `Dictate notes directly into desktop apps and record conversations locally with 0 KB cloud upload. $39 one-time for ${PLATFORM_MANIFEST.shortSummary}.`,
		ogImage: 'https://komma.so/og/use-cases/doctors.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Patient audio never leaves the workstation',
				detail:
					'Because transcription, speaker separation, and note enhancement execute locally on your hardware, 0 KB of audio is transmitted to cloud servers.'
			},
			{
				title: 'No cloud accounts or remote storage exposure',
				detail:
					'Komma requires no user account for its 7-day trial and activates offline with a license key. Notes remain inside your encrypted local disk (FileVault, BitLocker, or Linux LUKS).'
			},
			{
				title: 'Quiet, native performance on clinic hardware',
				detail:
					'Built in native Rust + GPUI, Komma sits around 30 MB of RAM at idle, runs on 4 GB RAM machines with CPU fallback or GPU acceleration, and unloads models when finished.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Dictate directly into EHRs, portals, and notes',
				description:
					'Hold a global keyboard shortcut to speak clinical observations straight into any focused desktop window, or copy automatically to your clipboard when no text field is active.',
				kommaFeature: 'System-wide offline voice typing + clipboard fallback'
			},
			{
				step: '02',
				title: 'Standardize terminology with custom replacements',
				description:
					'Configure local custom text replacements for recurring abbreviations, medication names, or charting templates so dictated text lands cleanly the first time.',
				kommaFeature: 'Custom text replacements + searchable dictation history'
			},
			{
				step: '03',
				title: 'Synthesize consultations and care-team huddles locally',
				description:
					'Capture telehealth calls or in-person multidisciplinary huddles without bots, separate speakers locally, and synthesize rough notes with verbatim transcript citations.',
				kommaFeature: 'Bot-free local recording + Komma Jot / Komma Brief'
			}
		],
		localModelNotes: [
			{
				name: 'Cohere Transcribe 2.0 Nano',
				role: 'Transcription',
				size: '504 MB',
				whyItFits: 'High-accuracy 14-language transcription for clear clinical dictation and multilingual patients.'
			},
			{
				name: 'Cohere Transcribe 2.0 Nano Lite',
				role: 'Lightweight Transcription',
				size: '367 MB',
				whyItFits: 'Lower-RAM footprint ideal for standard clinic laptops with 4–8 GB of memory.'
			},
			{
				name: 'Komma Jot 0.6B',
				role: 'Note Enhancement',
				size: '400 MB',
				whyItFits: 'Fastest local note enhancement between back-to-back appointments.'
			}
		],
		faqs: [
			{
				id: 'doctors-offline',
				question: 'Does Komma work in clinics with restricted or offline networks?',
				answer:
					'Yes. Once your chosen local models are downloaded and your license is activated, Komma works completely offline with zero outbound audio uploads.'
			},
			{
				id: 'doctors-hardware',
				question: 'Do I need a dedicated GPU on my clinic computer?',
				answer: `No. Komma runs via ${PLATFORM_MANIFEST.gpuBackends}, with automatic CPU fallback on systems with 4 GB RAM and 2 GB free disk space.`
			},
			{
				id: 'doctors-two-devices',
				question: 'Can I use Komma on both my office Windows PC and my personal Mac or Linux machine?',
				answer: `Yes. One $39 license covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms}.`
			}
		],
		relatedUseCases: ['therapists', 'lawyers', 'researchers'],
		relatedComparisons: ['dragon-naturallyspeaking', 'wispr-flow', 'otter-ai']
	},
	{
		slug: 'engineers',
		role: 'Software Engineers',
		badge: 'Engineering',
		headline: 'Lightweight Rust dictation and local meeting notes for engineers',
		subtitle:
			'Voice-type PR descriptions, prompts, and Slack replies at ~30 MB idle RAM, and capture architecture reviews locally without Electron bloat or call bots.',
		cardSummary:
			'Native Rust + GPUI speed (~30 MB idle RAM), zero Electron overhead, offline voice typing into IDEs, and local technical meeting notes.',
		metaTitle: 'Komma for Engineers: Native Rust Offline Dictation & Meeting Notes',
		metaDescription:
			'Offline voice typing and local AI meeting notes built in Rust + GPUI (~30 MB idle RAM). Dictate into IDEs, terminals, and PRs, and record standups with zero bots. $39 one-time.',
		ogDescription:
			'Native Rust + GPUI (~30 MB idle RAM) offline voice typing and bot-free meeting notes for software engineers. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/engineers.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Source code discussions stay off third-party clouds',
				detail:
					'Architecture reviews, incident postmortems, and proprietary system details are processed 100% locally with 0 KB uploaded to external transcription or LLM APIs.'
			},
			{
				title: 'Native Rust + GPUI, not another Electron app',
				detail:
					'Komma idles around 30 MB of RAM, stays under 200 MB while transcribing or enhancing, and unloads local models automatically so your compiler and containers keep their memory.'
			},
			{
				title: 'Verifiable local models with SHA-256 checks',
				detail: `Local transcription, diarization, and note models verify via SHA-256 and run through ${PLATFORM_MANIFEST.gpuBackends}.`
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Voice-type prompts, PR reviews, and docs in any window',
				description:
					'Hold your global shortcut to dictate directly into VS Code, Zed, Cursor, Slack, Linear, or your terminal, or fall back to clipboard when no input is focused.',
				kommaFeature: 'System-wide offline voice typing'
			},
			{
				step: '02',
				title: 'Record standups, design reviews, and incidents with zero bots',
				description:
					'Capture Discord, Zoom, Meet, or Teams system audio natively via WASAPI, Core Audio, or ALSA / PipeWire while typing rough bullets. Komma separates engineers by speaker automatically.',
				kommaFeature: 'Bot-free system audio capture + live diarization'
			},
			{
				step: '03',
				title: 'Synthesize decisions with verbatim transcript citations',
				description:
					'Turn rough notes into structured action items and trade-offs linked to exact quotes, and sync read-only .ics calendar feeds without granting OAuth write access.',
				kommaFeature: 'Komma Brief 1.7B + read-only .ics calendar sync'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Low-latency local transcription for fast voice typing and technical discussions.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Remembers teammate voiceprints locally across recurring standups and reviews.'
			},
			{
				name: 'Komma Jot 0.6B',
				role: 'Fast Note Enhancement',
				size: '400 MB',
				whyItFits: 'Lightweight local synthesis when you want minimal GPU/RAM footprint alongside Docker and builds.'
			}
		],
		faqs: [
			{
				id: 'eng-ram',
				question: 'Will Komma compete with my IDE, Docker, or local LLMs for RAM?',
				answer:
					'No. Komma is built in native Rust + GPUI, sits around 30 MB of RAM at idle, stays under 200 MB while active, and unloads local models automatically as soon as transcription or note enhancement finishes.'
			},
			{
				id: 'eng-platforms',
				question: 'Does Komma support Linux, ARM64 Windows, and Apple Silicon Macs?',
				answer: `Yes. Komma runs natively on ${KOMMA_SPECS.platforms} (${PLATFORM_MANIFEST.gpuBackends}).`
			},
			{
				id: 'eng-replacements',
				question: 'Can I configure custom replacements for repo names and acronyms?',
				answer:
					'Yes. Custom text replacements let you map spoken phrases to exact casing, acronyms, or technical terms locally.'
			}
		],
		relatedUseCases: ['founders', 'researchers', 'writers'],
		relatedComparisons: ['wispr-flow', 'windows-voice-access', 'granola']
	},
	{
		slug: 'journalists',
		role: 'Journalists & Reporters',
		badge: 'Journalism',
		headline: 'Air-gapped interview transcription and source protection for journalists',
		subtitle:
			'Transcribe interviews offline, separate speakers locally, and verify every quote with verbatim transcript citations without uploading sensitive recordings to the cloud.',
		cardSummary:
			'Protect confidential sources with 0 KB cloud upload, offline multi-speaker transcription, and quote-linked notes.',
		metaTitle: 'Komma for Journalists: Offline Interview Transcription & Notes',
		metaDescription: `Protect sources with 100% offline interview transcription, live speaker diarization, verbatim quote citations, and 0 KB cloud upload. $39 one-time for ${PLATFORM_MANIFEST.shortSummary}.`,
		ogDescription:
			'Air-gapped interview transcription, local speaker separation, and verbatim quote citations for journalists. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/journalists.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Source protection with 0 KB cloud upload',
				detail:
					'Off-the-record briefings and investigative interviews never touch third-party servers, eliminating cloud subpoena surface and account leaks.'
			},
			{
				title: 'Works completely offline in the field',
				detail:
					'Transcribe in-person interviews on flights, trains, or remote assignments with zero internet connection once your local models are downloaded.'
			},
			{
				title: 'No bots disrupting sensitive interviews',
				detail: `Record remote calls natively through ${PLATFORM_MANIFEST.audioBackends} without an awkward bot joining the interview.`
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Record remote or in-person interviews locally',
				description:
					'Capture microphone and system audio natively on your laptop. PyAnnote + WeSpeaker separates interviewer and source voices in real time.',
				kommaFeature: 'Native audio capture + live speaker diarization'
			},
			{
				step: '02',
				title: 'Trace every summary line back to verbatim quotes',
				description:
					'Take rough reporting notes during the conversation and let Komma synthesize an outline linked directly to verbatim transcript citations for fast fact-checking.',
				kommaFeature: 'Rough-note synthesis with verbatim citations'
			},
			{
				step: '03',
				title: 'Draft articles faster with offline voice typing',
				description:
					'Hold your global shortcut to dictate rough drafts, ledes, and emails directly into your editor, even when completely offline.',
				kommaFeature: 'System-wide offline voice typing'
			}
		],
		localModelNotes: [
			{
				name: 'Cohere Transcribe 2.0 Nano',
				role: 'Multilingual Transcription',
				size: '504 MB',
				whyItFits: 'High-accuracy 14-language transcription for international reporting and interviews.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Keeps interviewer and source quotes cleanly separated locally.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Ideal for synthesizing long-form interviews while preserving verbatim citations.'
			}
		],
		faqs: [
			{
				id: 'journ-offline',
				question: 'Can I transcribe interviews on a plane or without Wi-Fi?',
				answer:
					'Yes. After downloading your local models once, Komma transcribes, separates speakers, and enhances notes with zero internet connection.'
			},
			{
				id: 'journ-languages',
				question: 'Does Komma support interviews in multiple languages?',
				answer:
					'Yes. Komma includes Parakeet TDT 0.6B v3 (fast multilingual speech recognition) and Cohere Transcribe 2.0 Nano (high-accuracy 14-language transcription), both running locally.'
			},
			{
				id: 'journ-pricing',
				question: 'Is there a per-hour transcription fee for long investigative interviews?',
				answer:
					'No. Komma is a $39 one-time purchase with unlimited local transcription on your own hardware and a 7-day free trial.'
			}
		],
		relatedUseCases: ['writers', 'researchers', 'lawyers'],
		relatedComparisons: ['otter-ai', 'tldv', 'superwhisper']
	},
	{
		slug: 'researchers',
		role: 'Academic & UX Researchers',
		badge: 'Research',
		headline: 'Local interview transcription and speaker memory for researchers',
		subtitle:
			'Honor participant consent and IRB data-handling rules with 0 KB cloud upload, real-time speaker diarization, and verbatim citations for $39 one-time.',
		cardSummary:
			'Keep qualitative interviews and participant voiceprints strictly on-device with unlimited local transcription and cited synthesis.',
		metaTitle: 'Komma for Researchers: Offline Qualitative Transcription & Notes',
		metaDescription:
			'Offline-first interview transcription and local AI notes for academic and UX researchers. 0 KB cloud upload, live speaker diarization, verbatim citations, $39 one-time.',
		ogDescription:
			'Keep participant recordings strictly local with on-device transcription, speaker diarization, and verbatim citations. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/researchers.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Aligned with strict participant data handling',
				detail:
					'0 KB of participant audio or transcript data is uploaded to third-party cloud servers, keeping raw recordings inside your local encrypted workspace.'
			},
			{
				title: 'Unlimited transcription without per-minute lab fees',
				detail:
					'Transcribe dozens of hours of qualitative interviews or usability sessions locally on your own hardware for a single $39 license.'
			},
			{
				title: 'Verbatim citations for traceable synthesis',
				detail:
					'Synthesized session notes link back to exact transcript passages so themes and findings stay verifiable.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Run user interviews or field sessions without bots',
				description:
					'Record remote usability calls (Zoom, Meet, Teams) or in-person interviews locally via native OS audio capture so participants feel comfortable and unmonitored by third-party bots.',
				kommaFeature: 'Bot-free native capture'
			},
			{
				step: '02',
				title: 'Separate moderator and participant voices automatically',
				description:
					'PyAnnote + WeSpeaker separates speakers in real time and remembers named voiceprints locally across multi-session longitudinal studies.',
				kommaFeature: 'Live speaker diarization + local speaker memory'
			},
			{
				step: '03',
				title: 'Synthesize field notes and export clean summaries',
				description:
					'Combine your live observation bullets with the verbatim transcript using Komma Brief 1.7B, and dictate research memos directly into Notion, Obsidian, or LaTeX editors.',
				kommaFeature: 'Komma Brief 1.7B + system-wide voice typing'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast local transcription for multi-hour qualitative studies and focus groups.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Tracks moderator and participant turns locally with saved voiceprint memory.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Built for synthesizing long transcripts into structured notes with verbatim citations.'
			}
		],
		faqs: [
			{
				id: 'res-irb',
				question: 'Where are participant recordings and voiceprints stored?',
				answer:
					'Everything is stored strictly on your computer inside your local application data directory, inheriting OS full-disk encryption (FileVault, BitLocker, or Linux LUKS). Nothing is uploaded to Komma servers.'
			},
			{
				id: 'res-unlimited',
				question: 'Are there limits on how many hours of interviews I can transcribe?',
				answer:
					'No. Because all models run locally on your machine, there are no monthly quotas, credit packs, or per-minute transcription charges.'
			},
			{
				id: 'res-grant',
				question: 'Can I get a receipt for university or grant reimbursement?',
				answer:
					'Yes. Polar automatically emails a full tax invoice and receipt immediately after purchasing the $39 one-time license.'
			}
		],
		relatedUseCases: ['journalists', 'therapists', 'writers'],
		relatedComparisons: ['otter-ai', 'tactiq', 'granola']
	},
	{
		slug: 'therapists',
		role: 'Therapists & Counselors',
		badge: 'Mental Health',
		headline: 'Private offline session notes and voice typing for therapists',
		subtitle: `Keep client sessions strictly on-device with 0 KB cloud upload, bot-free telehealth capture, and OS full-disk encryption on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Document therapy sessions and intake notes 100% locally with zero cloud upload, zero call bots, and offline voice typing.',
		metaTitle: 'Komma for Therapists: Private Offline Session Notes & Dictation',
		metaDescription: `100% local voice typing and bot-free session notes for therapists and counselors. 0 KB cloud upload, offline operation, FileVault/BitLocker/Linux LUKS storage, $39 one-time.`,
		ogDescription:
			'Private, 100% local session documentation and voice typing for therapists with 0 KB cloud upload and zero meeting bots.',
		ogImage: 'https://komma.so/og/use-cases/therapists.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: '0 KB cloud upload for sensitive sessions',
				detail:
					'Audio, transcripts, and voiceprints stay strictly on your own computer with zero cloud transcription endpoints and zero third-party AI training.'
			},
			{
				title: 'No intrusive bots in telehealth calls',
				detail: `Komma captures microphone and system audio locally via ${PLATFORM_MANIFEST.audioBackends}, so no recording bot ever joins a client session.`
			},
			{
				title: 'Offline operation & OS full-disk encryption',
				detail:
					'Works completely offline after model download, storing local workspace files inside your user profile under FileVault, BitLocker, or Linux LUKS.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Dictate progress notes between sessions',
				description:
					'Hold your global shortcut to dictate directly into your practice management app or local note editor, with custom text replacements for recurring clinical phrasing.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			},
			{
				step: '02',
				title: 'Capture consented telehealth or supervision calls locally',
				description:
					'Record audio natively without bots, separate voices locally with PyAnnote + WeSpeaker, and keep every recording strictly on your own disk.',
				kommaFeature: 'Bot-free native capture + local diarization'
			},
			{
				step: '03',
				title: 'Review structured rough notes with verbatim citations',
				description:
					'Combine brief session jottings with the local transcript using Komma Jot 0.6B or Komma Brief 1.7B, with every point linked to exact wording.',
				kommaFeature: 'Local note synthesis with verbatim citations'
			}
		],
		localModelNotes: [
			{
				name: 'Cohere Transcribe 2.0 Nano',
				role: 'Transcription',
				size: '504 MB',
				whyItFits: 'Accurate 14-language on-device speech recognition for clear dictation and nuanced sessions.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Separates clinician and client voices locally without sending voiceprints to remote servers.'
			},
			{
				name: 'Komma Jot 0.6B',
				role: 'Note Enhancement',
				size: '400 MB',
				whyItFits: 'Fast local note synthesis between back-to-back client appointments.'
			}
		],
		faqs: [
			{
				id: 'therapists-cloud',
				question: 'Does Komma upload any client audio or session notes to the cloud?',
				answer:
					'No. Komma operates 100% locally with 0 KB cloud upload. Once local models are downloaded, it works completely offline and stores files under your OS full-disk encryption (FileVault, BitLocker, or Linux LUKS).'
			},
			{
				id: 'therapists-delete',
				question: 'Can I delete transcripts and audio immediately after finalizing notes?',
				answer:
					'Yes. All recordings, transcripts, and notes live in your local user directory under your OS account permissions, so you control retention and permanent deletion directly.'
			},
			{
				id: 'therapists-platforms',
				question: 'Which operating systems does one $39 license cover?',
				answer: `One $39 license covers up to 2 personal computers across ${PLATFORM_MANIFEST.platforms}.`
			}
		],
		relatedUseCases: ['doctors', 'lawyers', 'researchers'],
		relatedComparisons: ['dragon-naturallyspeaking', 'otter-ai', 'read-ai']
	},
	{
		slug: 'founders',
		role: 'Founders & Executives',
		badge: 'Leadership',
		headline: 'Bot-free meeting notes and fast voice typing for founders',
		subtitle: `Capture investor updates, board calls, and hiring loops locally with zero bots, 0 KB cloud upload, and system-wide voice typing on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Keep board discussions, fundraising, and strategy calls off cloud servers with bot-free local notes and rapid offline dictation.',
		metaTitle: 'Komma for Founders & Executives: Private Local Meeting Notes',
		metaDescription: `Bot-free local AI meeting notes and offline voice typing for founders and executives. 0 KB cloud upload, verbatim citations, read-only .ics calendar sync, $39 one-time.`,
		ogDescription:
			'Private, bot-free meeting notes and offline voice typing for investor calls, hiring, and strategy. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/founders.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Confidential strategy and board calls stay local',
				detail:
					'Fundraising terms, M&A talks, and personnel reviews never leave your laptop—0 KB uploaded to cloud transcription or LLM servers.'
			},
			{
				title: 'Zero awkward bots in investor or customer calls',
				detail: `Native audio capture via ${PLATFORM_MANIFEST.audioBackends} records Zoom, Meet, Teams, and in-person meetings without a visible bot participant.`
			},
			{
				title: 'Lightweight native app across two devices',
				detail: `Built in Rust + GPUI (~30 MB idle RAM) for ${PLATFORM_MANIFEST.summary}, with local storage protected by FileVault, BitLocker, or Linux LUKS.`
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Capture back-to-back calls with read-only .ics context',
				description:
					'Subscribe to read-only .ics calendar feeds without granting OAuth write access, and record every call locally with automatic speaker separation.',
				kommaFeature: 'Read-only .ics sync + bot-free native capture'
			},
			{
				step: '02',
				title: 'Turn rough bullet points into cited action items',
				description:
					'Jot decisions and follow-ups during meetings; Komma Brief 1.7B synthesizes structured summaries linked directly to verbatim quotes.',
				kommaFeature: 'Komma Brief 1.7B + verbatim transcript citations'
			},
			{
				step: '03',
				title: 'Voice-type memos, emails, and Slack updates offline',
				description:
					'Hold your global shortcut to dictate investor updates, product specs, and replies directly into any app—even on flights with zero Wi-Fi.',
				kommaFeature: 'System-wide offline voice typing'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast local transcription for rapid voice typing and long back-to-back leadership calls.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Recognizes co-founders, board members, and team leads locally via saved voiceprints.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Synthesizes dense executive discussions into structured notes anchored to verbatim quotes.'
			}
		],
		faqs: [
			{
				id: 'founders-bots',
				question: 'Will investors or candidates see a recording bot join the call?',
				answer: `No. Komma never joins calls as a bot. It captures microphone and system audio locally through ${PLATFORM_MANIFEST.audioBackends}.`
			},
			{
				id: 'founders-flights',
				question: 'Can I dictate memos and review meeting transcripts offline on a flight?',
				answer:
					'Yes. After downloading local models once, Komma runs 100% offline with zero internet connection required.'
			},
			{
				id: 'founders-seats',
				question: 'Does Komma charge recurring monthly per-seat subscriptions?',
				answer: `No. Komma is a $39 one-time purchase covering up to 2 personal computers across ${PLATFORM_MANIFEST.summary}, with a 7-day free trial.`
			}
		],
		relatedUseCases: ['engineers', 'financial-advisors', 'lawyers'],
		relatedComparisons: ['granola', 'read-ai', 'tldv']
	},
	{
		slug: 'writers',
		role: 'Writers & Authors',
		badge: 'Writing',
		headline: 'Offline voice typing and interview notes for writers and authors',
		subtitle: `Draft chapters, essays, and articles at speaking speed with 0 KB cloud upload, custom replacements, and distraction-free local models on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Dictate manuscripts and transcribe research interviews 100% offline into any editor with custom replacements and one-time pricing.',
		metaTitle: 'Komma for Writers & Authors: Offline Dictation & Research Notes',
		metaDescription: `Offline voice typing and local interview transcription for writers and authors. Dictate into Scrivener, Obsidian, Word, or Docs with 0 KB cloud upload for $39 one-time.`,
		ogDescription:
			'Draft at speaking speed and transcribe interviews 100% offline with zero cloud uploads or monthly subscriptions.',
		ogImage: 'https://komma.so/og/use-cases/writers.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Unpublished manuscripts never touch cloud servers',
				detail:
					'Every dictated draft and research interview stays strictly on your computer with 0 KB cloud upload and zero AI model training on your work.'
			},
			{
				title: 'Write anywhere—completely offline',
				detail:
					'Dictate in cabins, libraries, trains, or flights with zero internet connection after your one-time local model download.'
			},
			{
				title: 'Protected by your OS full-disk encryption',
				detail:
					'Dictation history, custom replacement dictionaries, and interview transcripts stay in your local profile under FileVault, BitLocker, or Linux LUKS.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Dictate directly into your preferred writing app',
				description:
					'Hold your global shortcut to voice-type into Word, Google Docs, Obsidian, Scrivener, iA Writer, or any Markdown editor, with automatic clipboard fallback.',
				kommaFeature: 'System-wide offline voice typing + clipboard fallback'
			},
			{
				step: '02',
				title: 'Keep character names and terminology consistent',
				description:
					'Add custom text replacements for proper nouns, fictional names, or domain terms so dictated passages land cleanly without repetitive find-and-replace.',
				kommaFeature: 'Custom text replacements + searchable history'
			},
			{
				step: '03',
				title: 'Transcribe subject-matter interviews with verbatim citations',
				description:
					'Record remote or in-person research interviews locally, separate speakers automatically, and trace synthesized notes straight back to exact quotes.',
				kommaFeature: 'Bot-free local capture + verbatim citations'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Responsive local speech recognition for long-form dictation sessions.'
			},
			{
				name: 'Cohere Transcribe 2.0 Nano',
				role: 'Multilingual Transcription',
				size: '504 MB',
				whyItFits: 'High-accuracy 14-language transcription for multilingual research and writing.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Synthesizes long research interviews into structured outlines with verbatim quote citations.'
			}
		],
		faqs: [
			{
				id: 'writers-apps',
				question: 'Does Komma work inside Scrivener, Word, Obsidian, and Google Docs?',
				answer:
					'Yes. Komma uses system-wide push-to-talk dictation that inserts transcribed text into whichever desktop application is currently focused, with clipboard fallback if no input is active.'
			},
			{
				id: 'writers-words',
				question: 'Are there weekly word limits like cloud dictation subscriptions?',
				answer:
					'No. Because speech recognition runs locally on your own computer, you can dictate unlimited words for a single $39 one-time license.'
			},
			{
				id: 'writers-os',
				question: 'Can I use Komma on Windows, macOS, and Linux?',
				answer: `Yes. Komma runs natively on ${PLATFORM_MANIFEST.platforms}, and one license covers up to 2 personal computers.`
			}
		],
		relatedUseCases: ['journalists', 'researchers', 'engineers'],
		relatedComparisons: ['dragon-naturallyspeaking', 'wispr-flow', 'windows-voice-access']
	},
	{
		slug: 'financial-advisors',
		role: 'Financial Advisors & Analysts',
		badge: 'Finance',
		headline: 'Local client meeting notes and offline dictation for financial advisors',
		subtitle: `Keep portfolio reviews, wealth planning calls, and diligence notes strictly on-device with 0 KB cloud upload, bot-free capture, and verbatim citations on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Capture client reviews and analyst calls locally without cloud bots, preserving verbatim quotes and OS-encrypted storage.',
		metaTitle: 'Komma for Financial Advisors: Offline Meeting Notes & Dictation',
		metaDescription: `Offline-first meeting notes and system-wide voice typing for financial advisors and analysts. 0 KB cloud upload, zero call bots, verbatim citations, $39 one-time.`,
		ogDescription:
			'Private, 100% local meeting notes and dictation for wealth management and financial analysis. 0 KB cloud upload.',
		ogImage: 'https://komma.so/og/use-cases/financial-advisors.png',
		verifiedAt: USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: '0 KB cloud upload for confidential client discussions',
				detail:
					'Client financial details, portfolio strategies, and diligence calls never leave your workstation—eliminating third-party cloud storage and external AI APIs.'
			},
			{
				title: 'Bot-free capture across client and committee calls',
				detail: `Records Zoom, Teams, Meet, and in-person meetings natively via ${PLATFORM_MANIFEST.audioBackends} without adding an external bot to client calls.`
			},
			{
				title: 'Air-gapped operation and OS full-disk encryption',
				detail:
					'Runs completely offline after model setup, keeping all transcripts and notes in your local user directory under FileVault, BitLocker, or Linux LUKS.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Record client reviews and diligence calls without bots',
				description:
					'Capture both sides of remote or in-person conversations locally while PyAnnote + WeSpeaker separates advisor and client voices in real time.',
				kommaFeature: 'Bot-free native capture + local diarization'
			},
			{
				step: '02',
				title: 'Anchor meeting summaries to verbatim transcript citations',
				description:
					'Turn your rough meeting bullets into structured review notes linked back to exact client statements for accurate recordkeeping.',
				kommaFeature: 'Komma Brief 1.7B + verbatim citations'
			},
			{
				step: '03',
				title: 'Dictate follow-up emails and CRM updates locally',
				description:
					'Use system-wide offline voice typing with custom replacements for tickers, fund names, and recurring terminology.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast local transcription for client meetings, analyst briefings, and daily email dictation.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Tracks advisor, client, and committee speakers locally with saved voiceprint memory.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Synthesizes detailed portfolio and diligence discussions with verbatim transcript citations.'
			}
		],
		faqs: [
			{
				id: 'finance-cloud',
				question: 'Does Komma transmit client financial discussions to external servers?',
				answer:
					'No. Komma executes transcription, diarization, and note enhancement 100% locally with 0 KB cloud upload, storing files inside your local user directory under FileVault, BitLocker, or Linux LUKS.'
			},
			{
				id: 'finance-offline',
				question: 'Can Komma run on restricted corporate or air-gapped workstations?',
				answer: `Yes. Once local models are downloaded and your license is activated, Komma operates completely offline on ${PLATFORM_MANIFEST.platforms}.`
			},
			{
				id: 'finance-invoice',
				question: 'Do I receive a tax invoice for firm reimbursement?',
				answer:
					'Yes. Polar emails a full tax invoice and receipt immediately for your $39 one-time license covering up to 2 personal computers.'
			}
		],
		relatedUseCases: ['lawyers', 'founders', 'therapists'],
		relatedComparisons: ['tactiq', 'read-ai', 'fireflies-ai']
	},
	{
		slug: 'accessibility-rsi',
		role: 'Accessibility & RSI',
		badge: 'Accessibility',
		headline: 'Hands-free offline voice typing for RSI and accessibility',
		subtitle: `Reduce keyboard strain and write comfortably at speaking speed across ${PLATFORM_MANIFEST.summary} with 100% local dictation, 0 KB cloud upload, and zero monthly subscriptions.`,
		cardSummary:
			'Write emails, code, and documents without keyboard fatigue using fast local speech recognition, clipboard fallback, and custom text replacements.',
		metaTitle: 'Komma for Accessibility & RSI: Offline Hands-Free Voice Typing',
		metaDescription: `Offline-first voice typing for RSI relief and hands-free accessibility on ${PLATFORM_MANIFEST.shortSummary}. 0 KB cloud upload, custom replacements, ~30 MB idle RAM, $39 one-time.`,
		ogDescription:
			'Fast, 100% offline system-wide dictation built to reduce hand and wrist strain across Windows, macOS, and Linux. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/accessibility-rsi.png',
		verifiedAt: CATALOG_USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Private assistive dictation with 0 KB cloud upload',
				detail:
					'Every word you dictate—personal emails, medical messages, journals, or work documents—is transcribed locally on your own hardware without streaming audio to third-party servers.'
			},
			{
				title: 'Reliable offline access without network stalls',
				detail:
					'Once local models are downloaded, assistive dictation works identically on flights, spotty Wi-Fi, or air-gapped workstations with zero cloud outages.'
			},
			{
				title: 'One-time $39 license instead of an ongoing accessibility tax',
				detail: `Pay $39 once for up to 2 personal computers across ${PLATFORM_MANIFEST.summary} with no monthly word limits or recurring subscription fees.`
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Dictate directly into any focused desktop app',
				description:
					'Use your global dictation shortcut to speak naturally into browsers, documents, email clients, chat apps, or terminals—with automatic clipboard fallback if no input field is focused.',
				kommaFeature: 'System-wide offline voice typing + clipboard fallback'
			},
			{
				step: '02',
				title: 'Eliminate repetitive corrections with custom replacements',
				description:
					'Save names, technical terms, email addresses, and recurring phrases once so Komma expands and formats them automatically before pasting.',
				kommaFeature: 'Local custom text replacements & searchable history'
			},
			{
				step: '03',
				title: 'Capture meetings without frantic note-taking',
				description:
					'Let Komma record and transcribe calls locally without bots so you can stay present instead of typing furiously through back-to-back sessions.',
				kommaFeature: 'Bot-free native capture + local note enhancement'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Responsive local speech recognition for all-day natural prose and technical dictation.'
			},
			{
				name: 'Cohere Transcribe 2.0 Nano Lite',
				role: 'Transcription',
				size: '367 MB',
				whyItFits: 'Compact 4-bit model that keeps memory usage light on 4–8 GB RAM laptops.'
			},
			{
				name: 'Komma Jot 0.6B',
				role: 'Note Enhancement',
				size: '400 MB',
				whyItFits: 'Quickly cleans up rough bullets and meeting notes locally without heavy keyboard editing.'
			}
		],
		faqs: [
			{
				id: 'rsi-setup',
				question: 'Do I need to train my voice or write command scripts like older dictation tools?',
				answer:
					'No. Komma uses modern neural speech recognition (Parakeet TDT 0.6B v3 and Cohere Transcribe 2.0 Nano) that works accurately out of the box with no voice training or scripting required.'
			},
			{
				id: 'rsi-apps',
				question: 'Which desktop applications can I dictate into?',
				answer:
					'Komma pastes directly into whichever desktop application currently has focus—browsers, Word, Obsidian, Slack, VS Code, email, or terminals—and copies to your clipboard if no text field is active.'
			},
			{
				id: 'rsi-limits',
				question: 'Are there daily or monthly word limits for all-day dictation?',
				answer:
					'No. Everything runs locally on your own hardware with unlimited dictation and zero recurring subscription charges.'
			}
		],
		relatedUseCases: ['writers', 'engineers', 'students'],
		relatedComparisons: ['talon-voice', 'dragon-naturallyspeaking', 'windows-voice-access']
	},
	{
		slug: 'students',
		role: 'Students & Academics',
		badge: 'Education',
		headline: 'Offline lecture transcription and paper dictation for students',
		subtitle: `Record seminars, study groups, and office hours without cloud bots or monthly fees, and dictate essays offline across ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Capture lectures and study sessions locally on 4 GB RAM+ laptops, trace study notes to verbatim quotes, and pay $39 once instead of monthly student subscriptions.',
		metaTitle: 'Komma for Students & Academics: Offline Lecture Notes & Dictation',
		metaDescription: `Offline lecture transcription, cited study notes, and system-wide paper dictation for students and academics. Runs on 4 GB RAM+, 0 KB cloud upload, $39 one-time.`,
		ogDescription:
			'Private, offline lecture notes with verbatim citations and fast essay dictation for students. $39 one-time, no subscription.',
		ogImage: 'https://komma.so/og/use-cases/students.png',
		verifiedAt: CATALOG_USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Works offline in lecture halls and libraries',
				detail:
					'Campus Wi-Fi dropouts never interrupt recordings or dictation. After one-time model setup, Komma transcribes lectures and drafts papers with zero internet connection.'
			},
			{
				title: 'Respects classroom privacy with 0 KB cloud upload',
				detail:
					'Seminar discussions, professor office hours, and study group recordings stay strictly on your own laptop rather than being uploaded to third-party cloud platforms.'
			},
			{
				title: 'Runs smoothly on everyday student laptops',
				detail:
					'Built in native Rust + GPUI (~30 MB idle RAM), Komma runs on laptops with as little as 4 GB RAM and 2 GB free disk space, unloading models automatically to protect battery life.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Capture lectures, seminars, and online classes locally',
				description:
					'Record in-person seminars via your microphone or remote Zoom/Teams lectures via native system audio capture without inviting a bot to class.',
				kommaFeature: 'Bot-free native capture + PyAnnote/WeSpeaker diarization'
			},
			{
				step: '02',
				title: 'Turn rough class bullets into cited study guides',
				description:
					'Jot key formulas, reading references, and exam hints during class. Komma synthesizes your rough notes into structured outlines linked to verbatim transcript citations.',
				kommaFeature: 'Local note enhancement with verbatim citations'
			},
			{
				step: '03',
				title: 'Draft essays and thesis sections by voice',
				description:
					'Hold your global shortcut to dictate outlines and first drafts directly into Google Docs, Word, Obsidian, or LaTeX editors with custom replacements for academic terminology.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Cohere Transcribe 2.0 Nano Lite',
				role: 'Transcription',
				size: '367 MB',
				whyItFits: 'Lightest transcription model for thin student laptops and long battery-powered lecture days.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Separates professor explanations from student Q&A and seminar discussions locally.'
			},
			{
				name: 'Komma Jot 0.6B',
				role: 'Note Enhancement',
				size: '400 MB',
				whyItFits: 'Fast local study-note synthesis that keeps total disk usage well under 2 GB.'
			}
		],
		faqs: [
			{
				id: 'students-subscription',
				question: 'Does Komma require a recurring monthly subscription during the semester?',
				answer:
					'No. Komma is a $39 one-time purchase covering up to 2 personal computers, with a 7-day free trial (no credit card required) so you can test it on your own lectures first.'
			},
			{
				id: 'students-laptop',
				question: 'Will Komma run on an older or 8 GB RAM student laptop?',
				answer:
					'Yes. Komma requires 4 GB RAM and 2 GB free disk space, idles around 30 MB of RAM, and supports CPU fallback alongside Vulkan (Windows) and Metal (macOS).'
			},
			{
				id: 'students-offline',
				question: 'Can I transcribe in-person lectures without Wi-Fi?',
				answer:
					'Yes. Once your local models are downloaded, Komma records, transcribes, diarizes, and enhances notes 100% offline.'
			}
		],
		relatedUseCases: ['researchers', 'writers', 'accessibility-rsi'],
		relatedComparisons: ['otter-ai', 'voiceink', 'spokenly']
	},
	{
		slug: 'consultants',
		role: 'Consultants',
		badge: 'Consulting',
		headline: 'Bot-free client discovery notes and local dictation for consultants',
		subtitle: `Protect client NDAs across every Zoom, Teams, Meet, and on-site workshop with 0 KB cloud upload, verbatim citations, and $39 one-time pricing on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Capture client interviews and steering committee calls without bots or cloud uploads, keeping NDA material strictly on-device.',
		metaTitle: 'Komma for Consultants: NDA-Safe Bot-Free Meeting Notes & Dictation',
		metaDescription: `NDA-safe offline meeting notes and voice typing for management and independent consultants. 0 KB cloud upload, zero bots, verbatim citations, $39 one-time.`,
		ogDescription:
			'Keep client NDA conversations off third-party clouds with bot-free local meeting capture and cited deliverables. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/consultants.png',
		verifiedAt: CATALOG_USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Zero third-party cloud exposure under strict client NDAs',
				detail:
					'Client strategy sessions, financial figures, and stakeholder interviews never touch external transcription APIs or third-party cloud buckets.'
			},
			{
				title: 'No awkward call bots across client video platforms',
				detail: `Whether a client uses Zoom, Microsoft Teams, Google Meet, or an in-person boardroom, Komma captures audio locally via ${PLATFORM_MANIFEST.audioBackends} with zero bot participants.`
			},
			{
				title: 'Clean engagement offboarding on local encrypted disks',
				detail:
					'Every recording, transcript, and voiceprint sits inside your local user directory under FileVault, BitLocker, or Linux LUKS, so you can archive or delete client files cleanly when an engagement ends.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Record stakeholder interviews without triggering IT blocks',
				description:
					'Capture multi-speaker discovery calls natively without requesting third-party app approvals or calendar OAuth permissions from client IT teams.',
				kommaFeature: 'Bot-free native capture + read-only .ics calendar sync'
			},
			{
				step: '02',
				title: 'Synthesize executive readouts with verbatim quotes',
				description:
					'Combine your live consulting notes with the local diarized transcript to produce structured findings backed by exact stakeholder citations.',
				kommaFeature: 'Komma Brief 1.7B + verbatim transcript citations'
			},
			{
				step: '03',
				title: 'Dictate proposals, memos, and follow-up emails on the road',
				description:
					'Draft client deliverables offline on flights or between meetings using system-wide voice typing with custom replacements for client acronyms.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast, accurate transcription for multi-hour stakeholder workshops and rapid email dictation.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Remembers recurring client executives and project leads locally across weekly steering calls.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Produces structured consulting summaries grounded in verbatim transcript quotes.'
			}
		],
		faqs: [
			{
				id: 'consultants-platforms',
				question: 'Does Komma work when different clients use Zoom, Teams, and Google Meet?',
				answer: `Yes. Komma captures audio at the OS level (${PLATFORM_MANIFEST.audioBackends}), so it works uniformly across every video platform and in-person workshops without bots.`
			},
			{
				id: 'consultants-nda',
				question: 'Can I use Komma on confidential client engagements with strict NDA clauses?',
				answer:
					'Yes. Komma uploads 0 KB to the cloud, works completely offline after setup, and stores all files locally under OS full-disk encryption.'
			},
			{
				id: 'consultants-invoice',
				question: 'Can I expense Komma or get a business tax invoice?',
				answer:
					'Yes. Polar emails a full receipt and tax invoice immediately for your $39 one-time license covering up to 2 personal computers.'
			}
		],
		relatedUseCases: ['founders', 'lawyers', 'product-managers'],
		relatedComparisons: ['jamie', 'krisp', 'granola']
	},
	{
		slug: 'product-managers',
		role: 'Product Managers',
		badge: 'Product',
		headline: 'Local user-interview notes and fast spec dictation for product managers',
		subtitle: `Synthesize customer discovery calls, sprint reviews, and PRDs locally across ${PLATFORM_MANIFEST.summary} with zero bots, verbatim customer quotes, and $39 one-time pricing.`,
		cardSummary:
			'Turn customer interviews and cross-functional syncs into cited product insights while dictating PRDs and tickets offline.',
		metaTitle: 'Komma for Product Managers: Bot-Free Discovery Notes & PRD Dictation',
		metaDescription: `Bot-free local meeting notes, verbatim customer citations, and offline PRD dictation for product managers. 0 KB cloud upload, $39 one-time for ${PLATFORM_MANIFEST.shortSummary}.`,
		ogDescription:
			'Capture candid customer interviews without recording bots and dictate PRDs faster—100% locally for $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/product-managers.png',
		verifiedAt: CATALOG_USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Candid user interviews without intrusive call bots',
				detail: `Customers speak more openly when a recording bot is not sitting in the call. Komma captures audio natively via ${PLATFORM_MANIFEST.audioBackends} with zero bots.`
			},
			{
				title: 'Keep unreleased roadmap discussions off third-party clouds',
				detail:
					'Pricing debates, unreleased product specs, and customer feedback stay strictly on your local machine with 0 KB cloud upload.'
			},
			{
				title: 'Read-only calendar organization without workspace sprawl',
				detail:
					'Subscribe to read-only .ics feeds from Google Calendar, Apple Calendar, or Outlook to keep meeting notes organized without granting write OAuth tokens.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Capture customer interviews and sprint reviews locally',
				description:
					'Record Zoom, Meet, Teams, or Discord sessions silently while PyAnnote + WeSpeaker separates PM, engineer, and customer voices in real time.',
				kommaFeature: 'Bot-free native capture + local speaker diarization'
			},
			{
				step: '02',
				title: 'Trace roadmap decisions to verbatim customer quotes',
				description:
					'Jot rough takeaways during the interview and let Komma Brief synthesize structured insights linked directly to exact customer wording.',
				kommaFeature: 'Komma Brief 1.7B + verbatim transcript citations'
			},
			{
				step: '03',
				title: 'Dictate PRDs, Linear/Jira tickets, and Slack updates',
				description:
					'Hold your global shortcut to speak specs and release notes straight into Notion, Linear, Jira, or Slack with custom replacements for feature codenames.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast local transcription for back-to-back customer calls and rapid spec dictation.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Separates multi-stakeholder engineering, design, and customer voices automatically.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Turns rough discovery bullets into structured product notes with verbatim quote links.'
			}
		],
		faqs: [
			{
				id: 'pm-quotes',
				question: 'Can I verify exact customer quotes before sharing them with engineering?',
				answer:
					'Yes. Every enhanced note links back to verbatim transcript citations so you can copy exact customer statements in seconds.'
			},
			{
				id: 'pm-tools',
				question: 'Does Komma work with Notion, Linear, Jira, and Slack?',
				answer:
					'Yes. Komma’s system-wide voice typing pastes directly into any focused desktop or browser app, and you can export clean Markdown notes anytime.'
			},
			{
				id: 'pm-loom',
				question: 'How does Komma differ from Loom or Granola for product teams?',
				answer:
					'Unlike cloud video links or cloud-summarized notetakers, Komma runs 100% locally with 0 KB cloud upload, includes system-wide offline dictation, and costs $39 one-time.'
			}
		],
		relatedUseCases: ['founders', 'engineers', 'researchers'],
		relatedComparisons: ['granola', 'loom', 'zoom-ai-companion']
	},
	{
		slug: 'sales',
		role: 'Sales',
		badge: 'Sales',
		headline: 'Bot-free discovery call notes and fast CRM dictation for sales',
		subtitle: `Run candid prospect calls without awkward recording bots, trace objections to verbatim quotes, and dictate CRM updates offline across ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Keep prospect calls natural with zero bots, capture accurate multi-speaker transcripts locally, and dictate follow-ups faster for $39 one-time.',
		metaTitle: 'Komma for Sales: Bot-Free Discovery Call Notes & CRM Dictation',
		metaDescription: `Bot-free local meeting notes and offline voice typing for account executives and sales teams. 0 KB cloud upload, verbatim citations, $39 one-time for ${PLATFORM_MANIFEST.shortSummary}.`,
		ogDescription:
			'Eliminate awkward recording bots on prospect calls and dictate CRM notes faster—100% locally for $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/sales.png',
		verifiedAt: CATALOG_USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Zero call bots stalling enterprise security reviews',
				detail: `Prospects frequently block third-party bots from joining Zoom or Teams calls. Komma captures audio natively via ${PLATFORM_MANIFEST.audioBackends} with no bot participant.`
			},
			{
				title: '0 KB cloud upload for confidential deal pricing and procurement',
				detail:
					'Negotiation details, pricing concessions, and buyer requirements stay strictly on your own device rather than sitting on third-party AI servers.'
			},
			{
				title: 'Own your workflow for $39 one-time',
				detail:
					'Avoid expensive per-seat monthly revenue-intelligence subscriptions while covering up to 2 personal computers on Windows, macOS, or Linux.'
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Capture discovery and demo calls without breaking rapport',
				description:
					'Record Zoom, Google Meet, Microsoft Teams, or phone/in-person conversations locally while PyAnnote + WeSpeaker separates rep and buyer voices in real time.',
				kommaFeature: 'Bot-free native capture + local speaker diarization'
			},
			{
				step: '02',
				title: 'Pull exact buyer pain points and next steps with citations',
				description:
					'Turn your rough MEDDIC/BANT bullets into structured call recaps anchored to verbatim prospect quotes for accurate follow-ups.',
				kommaFeature: 'Komma Brief 1.7B + verbatim transcript citations'
			},
			{
				step: '03',
				title: 'Dictate CRM logs and follow-up emails right after hanging up',
				description:
					'Hold your global shortcut to dictate directly into Salesforce, HubSpot, Gmail, or Outlook—using custom replacements for product SKUs and prospect names.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast local transcription for back-to-back prospect calls and quick post-call email dictation.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Distinguishes account executives, solutions engineers, and buying-committee stakeholders locally.'
			},
			{
				name: 'Komma Brief 1.7B',
				role: 'Note Enhancement',
				size: '1.85 GB',
				whyItFits: 'Synthesizes discovery notes, objections, and action items with verbatim buyer citations.'
			}
		],
		faqs: [
			{
				id: 'sales-bots',
				question: 'Will prospects see a Komma bot in the Zoom or Teams participant list?',
				answer: `Never. Komma captures audio locally via ${PLATFORM_MANIFEST.audioBackends} without joining calls as a bot.`
			},
			{
				id: 'sales-crm',
				question: 'Can I dictate directly into Salesforce, HubSpot, or email?',
				answer:
					'Yes. Hold your global shortcut to dictate straight into any focused browser field or desktop app, completely offline.'
			},
			{
				id: 'sales-compliance',
				question: 'How does Komma handle recording consent and privacy?',
				answer:
					'You remain responsible for following local recording consent laws and informing participants when appropriate; technically, Komma guarantees 0 KB of audio or transcript data is uploaded to any cloud server.'
			}
		],
		relatedUseCases: ['founders', 'consultants', 'product-managers'],
		relatedComparisons: ['krisp', 'fathom', 'jamie']
	},
	{
		slug: 'multilingual',
		role: 'Multilingual Teams',
		badge: 'Multilingual',
		headline: 'Offline multilingual transcription and voice typing across 25+ languages',
		subtitle: `Switch effortlessly between languages with local Parakeet TDT 0.6B v3 (25 European languages) and Cohere Transcribe 2.0 Nano (14 global languages)—with 0 KB cloud upload on ${PLATFORM_MANIFEST.summary}.`,
		cardSummary:
			'Transcribe international calls and dictate across European, APAC, and MENA languages locally without cloud latency or per-minute fees.',
		metaTitle: 'Komma for Multilingual Teams: Offline Multilingual ASR & Meeting Notes',
		metaDescription: `Offline multilingual voice typing and bot-free meeting notes powered by Parakeet TDT 0.6B v3 and Cohere Transcribe 2.0 Nano. 0 KB cloud upload, $39 one-time.`,
		ogDescription:
			'Run accurate local multilingual dictation and bot-free meeting notes with Parakeet TDT 0.6B v3 and Cohere Transcribe 2.0 Nano. $39 one-time.',
		ogImage: 'https://komma.so/og/use-cases/multilingual.png',
		verifiedAt: CATALOG_USE_CASE_VERIFIED_DATE,
		privacyGuarantees: [
			{
				title: 'Cross-border data stays strictly on your own device',
				detail:
					'International teams face strict data-residency rules (GDPR and regional privacy laws). With 0 KB cloud upload, audio never crosses borders to third-party transcription servers.'
			},
			{
				title: 'Choose the best local multilingual model for your languages',
				detail:
					'Pick Parakeet TDT 0.6B v3 (710 MB, 25 European languages) or Cohere Transcribe 2.0 Nano (504 MB) / Nano Lite (367 MB, 14 languages including Mandarin, Japanese, Korean, Vietnamese, and Arabic)—all SHA-256 verified.'
			},
			{
				title: 'Zero bots in international client or partner calls',
				detail: `Captures Zoom, Teams, Meet, Discord, and in-person meetings natively via ${PLATFORM_MANIFEST.audioBackends} with full offline capability.`
			}
		],
		workflowSteps: [
			{
				step: '01',
				title: 'Pick your local multilingual ASR model once',
				description:
					'Download Parakeet TDT 0.6B v3 for 25 European languages or Cohere Transcribe 2.0 Nano / Nano Lite for 14 global languages—verified locally with SHA-256.',
				kommaFeature: 'Parakeet TDT 0.6B v3 & Cohere Transcribe 2.0 Nano'
			},
			{
				step: '02',
				title: 'Capture cross-border meetings with local speaker labels',
				description:
					'Record remote calls without bots while PyAnnote + WeSpeaker separates regional teammates and saves named voiceprints strictly on disk.',
				kommaFeature: 'Bot-free native capture + local diarization'
			},
			{
				step: '03',
				title: 'Dictate messages and notes in your working language',
				description:
					'Use system-wide offline voice typing into Slack, email, docs, and editors, with custom text replacements for bilingual acronyms and proper nouns.',
				kommaFeature: 'System-wide offline voice typing + custom replacements'
			}
		],
		localModelNotes: [
			{
				name: 'Cohere Transcribe 2.0 Nano',
				role: 'Transcription',
				size: '504 MB',
				whyItFits: 'High-accuracy 14-language local ASR covering major European, APAC, and Arabic languages.'
			},
			{
				name: 'Parakeet TDT 0.6B v3',
				role: 'Transcription',
				size: '710 MB',
				whyItFits: 'Fast local speech recognition across 25 European languages for dictation and long calls.'
			},
			{
				name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
				role: 'Speaker Diarization',
				size: '32 MB',
				whyItFits: 'Language-agnostic local speaker embedding and separation via ONNX Runtime.'
			}
		],
		faqs: [
			{
				id: 'multilingual-models',
				question: 'Which local multilingual models does Komma include?',
				answer:
					'Komma ships Parakeet TDT 0.6B v3 (710 MB, 25 European languages), Cohere Transcribe 2.0 Nano (504 MB, 14 languages), and Cohere Transcribe 2.0 Nano Lite (367 MB, 14 languages)—all running 100% locally.'
			},
			{
				id: 'multilingual-gdpr',
				question: 'Does Komma simplify GDPR and data-residency compliance for international teams?',
				answer:
					'Yes. Because 0 KB of audio, transcripts, or speaker voiceprints are uploaded to external servers, there are no cross-border cloud audio transfers to manage.'
			},
			{
				id: 'multilingual-switch',
				question: 'Can I switch between Parakeet and Cohere Transcribe inside Komma?',
				answer:
					'Yes. You can download both models once inside Komma and switch between them locally whenever your workflow or language needs change.'
			}
		],
		relatedUseCases: ['consultants', 'researchers', 'engineers'],
		relatedComparisons: ['spokenly', 'jamie', 'krisp']
	}
];

export function getUseCaseBySlug(slug: string): UseCasePage | undefined {
	return USE_CASES.find((item) => item.slug === slug);
}

export function getUseCaseCards(): UseCaseCard[] {
	return USE_CASES.map(({ slug, role, cardSummary }) => ({
		slug,
		role,
		cardSummary
	}));
}

export function getRelatedUseCases(slugs: string[]): UseCaseLink[] {
	return slugs
		.map((slug) => getUseCaseBySlug(slug))
		.filter((item): item is UseCasePage => Boolean(item))
		.map(({ slug, role }) => ({ slug, role }));
}
