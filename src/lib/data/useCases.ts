import type { FaqItem } from './seo';

export interface PrivacyGuarantee {
	title: string;
	detail: string;
}

export interface WorkflowStep {
	step: string;
	title: string;
	description: string;
	kommaFeature: string;
}

export interface ModelRecommendation {
	name: string;
	role: string;
	size: string;
	whyItFits: string;
}

export interface UseCasePage {
	slug: string;
	role: string;
	badge: string;
	headline: string;
	subtitle: string;
	cardSummary: string;
	metaTitle: string;
	metaDescription: string;
	ogDescription: string;
	privacyGuarantees: PrivacyGuarantee[];
	workflowSteps: WorkflowStep[];
	localModelNotes: ModelRecommendation[];
	faqs: FaqItem[];
	relatedUseCases: string[];
	relatedComparisons: string[];
}

export const USE_CASES_HUB_FAQS: FaqItem[] = [
	{
		id: 'uc-offline',
		question: 'Can Komma be used in confidential or air-gapped environments?',
		answer:
			'Yes. Once you download your preferred local models, Komma runs with zero internet access and uploads 0 KB of audio, transcripts, or notes to the cloud. All workspace files stay in your local user directory under OS full-disk encryption (FileVault or BitLocker).'
	},
	{
		id: 'uc-bots',
		question: 'Will clients, patients, or interviewees see a recording bot?',
		answer:
			'Never. Komma captures microphone and system audio locally through Windows WASAPI and macOS Core Audio, working quietly alongside Zoom, Google Meet, Microsoft Teams, Discord, or in-person conversations without joining calls as a bot.'
	},
	{
		id: 'uc-license',
		question: 'Can I expense Komma for work or install it on two computers?',
		answer:
			'Yes. Komma is a $39 one-time purchase covering up to 2 personal computers across Windows and macOS, and Polar automatically emails a full tax invoice and receipt right after checkout.'
	}
];

export const USE_CASES: UseCasePage[] = [
	{
		slug: 'lawyers',
		role: 'Lawyers & Legal Teams',
		badge: 'Legal',
		headline: 'Offline meeting notes and voice dictation for lawyers',
		subtitle:
			'Protect attorney-client privilege with 0 KB cloud upload, bot-free call capture, verbatim transcript citations, and system-wide legal dictation on Windows and macOS.',
		cardSummary:
			'Preserve client confidentiality across intake calls, negotiations, and briefs with 100% local transcription and zero meeting bots.',
		metaTitle: 'Komma for Lawyers: Private Offline Legal Dictation & Meeting Notes',
		metaDescription:
			'Offline-first dictation and bot-free meeting notes for attorneys. 0 KB cloud upload, verbatim transcript citations, local speaker diarization, $39 one-time for Windows & macOS.',
		ogDescription:
			'Private, 100% local meeting notes and system-wide voice typing built for privileged legal conversations. $39 one-time.',
		privacyGuarantees: [
			{
				title: '0 KB cloud upload for privileged conversations',
				detail:
					'Audio, transcripts, and speaker voiceprints never leave your computer: no third-party transcription APIs, no cloud retention policies, and no model training on client matters.'
			},
			{
				title: 'Zero bots in client calls or opposing counsel meetings',
				detail:
					'Komma captures system and microphone audio natively via WASAPI (Windows) and Core Audio (macOS), so no third-party bot joins Zoom, Teams, or Meet calls.'
			},
			{
				title: 'OS-level encryption and air-gapped operation',
				detail:
					'All files live inside your local application data directory protected by macOS FileVault or Windows BitLocker, and Komma works fully offline once models are downloaded.'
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
		relatedUseCases: ['doctors', 'journalists', 'researchers'],
		relatedComparisons: ['otter-ai', 'fireflies-ai', 'granola']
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
		metaDescription:
			'100% on-device voice typing and local meeting notes for healthcare practitioners. 0 KB cloud upload, works offline, ~30 MB idle RAM, $39 one-time for Windows & macOS.',
		ogDescription:
			'Dictate notes directly into desktop apps and record conversations locally with 0 KB cloud upload. $39 one-time for Windows & macOS.',
		privacyGuarantees: [
			{
				title: 'Patient audio never leaves the workstation',
				detail:
					'Because transcription, speaker separation, and note enhancement execute locally on your hardware, 0 KB of audio is transmitted to cloud servers.'
			},
			{
				title: 'No cloud accounts or remote storage exposure',
				detail:
					'Komma requires no user account for its 7-day trial and activates offline with a license key. Notes remain inside your encrypted local disk (FileVault / BitLocker).'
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
				answer:
					'No. Komma accelerates local models via Vulkan on Windows and Metal on macOS when available, and supports CPU fallback on systems with 4 GB RAM and 2 GB free disk space.'
			},
			{
				id: 'doctors-two-devices',
				question: 'Can I use Komma on both my office Windows PC and my personal Mac?',
				answer:
					'Yes. One $39 license covers up to 2 personal computers across both Windows 10/11 and macOS 13+.'
			}
		],
		relatedUseCases: ['lawyers', 'researchers', 'engineers'],
		relatedComparisons: ['wispr-flow', 'superwhisper', 'otter-ai']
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
				detail:
					'Local transcription, diarization, and note models verify via SHA-256 and run through Vulkan on Windows or Metal on macOS.'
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
					'Capture Discord, Zoom, Meet, or Teams system audio natively via WASAPI or Core Audio while typing rough bullets. Komma separates engineers by speaker automatically.',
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
				question: 'Does Komma support ARM64 Windows and Apple Silicon Macs?',
				answer:
					'Yes. Komma runs natively on Windows 10/11 (both x64 and ARM64) with Vulkan acceleration and macOS 13+ (Apple Silicon and Intel) with Metal acceleration.'
			},
			{
				id: 'eng-replacements',
				question: 'Can I configure custom replacements for repo names and acronyms?',
				answer:
					'Yes. Custom text replacements let you map spoken phrases to exact casing, acronyms, or technical terms locally.'
			}
		],
		relatedUseCases: ['researchers', 'lawyers', 'journalists'],
		relatedComparisons: ['wispr-flow', 'superwhisper', 'granola']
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
		metaDescription:
			'Protect sources with 100% offline interview transcription, live speaker diarization, verbatim quote citations, and 0 KB cloud upload. $39 one-time for Windows & macOS.',
		ogDescription:
			'Air-gapped interview transcription, local speaker separation, and verbatim quote citations for journalists. $39 one-time.',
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
				detail:
					'Record remote calls natively through Windows WASAPI or macOS Core Audio without an awkward bot joining the interview.'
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
		relatedUseCases: ['researchers', 'lawyers', 'engineers'],
		relatedComparisons: ['otter-ai', 'fireflies-ai', 'superwhisper']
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
					'Everything is stored strictly on your computer inside your local application data directory, inheriting OS full-disk encryption (FileVault or BitLocker). Nothing is uploaded to Komma servers.'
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
		relatedUseCases: ['journalists', 'lawyers', 'doctors'],
		relatedComparisons: ['otter-ai', 'granola', 'fireflies-ai']
	}
];

export function getUseCaseBySlug(slug: string): UseCasePage | undefined {
	return USE_CASES.find((item) => item.slug === slug);
}

export function getRelatedUseCases(slugs: string[]): UseCasePage[] {
	return slugs
		.map((slug) => getUseCaseBySlug(slug))
		.filter((item): item is UseCasePage => Boolean(item));
}
