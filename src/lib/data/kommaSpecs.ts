export interface VerifiedModelSpec {
	id: string;
	name: string;
	category: 'transcription' | 'diarization' | 'enhancement';
	size: string;
	summary: string;
}

export const KOMMA_SPECS = {
	price: '$39 one-time',
	priceDetail: '$39 USD one-time purchase (no monthly subscription, no per-minute limits)',
	trial: '7-day free trial (no account, no credit card)',
	devices: 'Up to 2 personal computers (Windows & macOS)',
	updates: '1 year of updates included; keep using your version forever',
	checkout: 'Instant emailed license key via Polar; activate once, then work offline',
	cloudUpload: '0 KB uploaded to the cloud (100% on-device)',
	meetingBots: 'Never — native WASAPI (Windows) and Core Audio (macOS) capture',
	idleRam: '~30 MB idle RAM (<200 MB while transcribing or enhancing)',
	runtime: 'Native Rust + GPUI (no Electron), Vulkan on Windows & Metal on macOS',
	platforms: 'Windows 10/11 (x64 & ARM64) and macOS 13+ (Apple Silicon & Intel)',
	offline: 'Works 100% offline after one-time local model download',
	calendarSync: 'Read-only .ics calendar feeds (Google, Apple, Outlook) + .ics export',
	dictation: 'System-wide global shortcut into any app, clipboard fallback, searchable history & custom text replacements'
} as const;

export const VERIFIED_MODELS: VerifiedModelSpec[] = [
	{
		id: 'parakeet-tdt-0.6b-v3',
		name: 'Parakeet TDT 0.6B v3',
		category: 'transcription',
		size: '710 MB',
		summary: 'Fast multilingual speech recognition running locally on-device.'
	},
	{
		id: 'cohere-transcribe-2.0-nano',
		name: 'Cohere Transcribe 2.0 Nano',
		category: 'transcription',
		size: '504 MB',
		summary: 'High-accuracy 14-language local transcription.'
	},
	{
		id: 'cohere-transcribe-2.0-nano-lite',
		name: 'Cohere Transcribe 2.0 Nano Lite',
		category: 'transcription',
		size: '367 MB',
		summary: 'Lighter local transcription build for lower RAM usage.'
	},
	{
		id: 'pyannote-wespeaker',
		name: 'PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM',
		category: 'diarization',
		size: '32 MB',
		summary: 'Real-time local speaker separation and saved voiceprint memory via ONNX Runtime.'
	},
	{
		id: 'komma-brief-1.7b',
		name: 'Komma Brief 1.7B',
		category: 'enhancement',
		size: '1.85 GB',
		summary: 'Fine-tuned local model for long, structured meeting notes with verbatim citations.'
	},
	{
		id: 'komma-jot-0.6b',
		name: 'Komma Jot 0.6B',
		category: 'enhancement',
		size: '400 MB',
		summary: 'Fastest local note enhancement model for quick summaries and lower-memory hardware.'
	}
];
