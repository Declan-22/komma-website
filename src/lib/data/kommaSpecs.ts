export interface VerifiedModelSpec {
	id: string;
	name: string;
	category: 'transcription' | 'diarization' | 'enhancement';
	size: string;
	summary: string;
}

export interface SystemRequirementRow {
	label: string;
	windows: string;
	macos: string;
	linux: string;
}

export const RELEASES_BASE_URL = 'https://releases.komma.so';
export const RELEASE_VERSION = '0.1.1';
export const RELEASE_TAG = `v${RELEASE_VERSION}`;

export const RELEASE_TARGETS = {
	'windows-x64': {
		os: 'windows',
		arch: 'x64',
		envKey: 'DOWNLOAD_URL_WINDOWS_X64',
		filename: 'Komma-Setup-windows-x64.exe',
		url: `${RELEASES_BASE_URL}/${RELEASE_TAG}/Komma-Setup-windows-x64.exe`
	},
	'windows-arm64': {
		os: 'windows',
		arch: 'arm64',
		envKey: 'DOWNLOAD_URL_WINDOWS_ARM64',
		filename: 'Komma-Setup-windows-arm64.exe',
		url: `${RELEASES_BASE_URL}/${RELEASE_TAG}/Komma-Setup-windows-arm64.exe`
	},
	'macos-arm64': {
		os: 'macos',
		arch: 'arm64',
		envKey: 'DOWNLOAD_URL_MACOS_ARM64',
		filename: 'Komma-macos-arm64.dmg',
		url: `${RELEASES_BASE_URL}/${RELEASE_TAG}/Komma-macos-arm64.dmg`
	},
	'linux-x64': {
		os: 'linux',
		arch: 'x64',
		envKey: 'DOWNLOAD_URL_LINUX_X64',
		filename: 'Komma-linux-x64.tar.gz',
		url: `${RELEASES_BASE_URL}/${RELEASE_TAG}/Komma-linux-x64.tar.gz`
	},
	'linux-arm64': {
		os: 'linux',
		arch: 'arm64',
		envKey: 'DOWNLOAD_URL_LINUX_ARM64',
		filename: 'Komma-linux-arm64.tar.gz',
		url: `${RELEASES_BASE_URL}/${RELEASE_TAG}/Komma-linux-arm64.tar.gz`
	}
} as const;

export type ShippingDownloadTarget = keyof typeof RELEASE_TARGETS;

export const PLATFORM_MANIFEST = {
	summary: 'Windows, macOS, and Linux',
	shortSummary: 'Windows, macOS & Linux',
	operatingSystemSchema: 'Windows 10, Windows 11, macOS 13+ (Apple Silicon), Linux',
	platforms:
		'Windows 10/11 (x64 & ARM64), macOS 13+ (Apple Silicon), and Linux (Ubuntu 22.04+, Fedora, Arch; x64 & ARM64)',
	devices: 'Up to 2 personal computers (Windows, macOS & Linux)',
	devicesSentence:
		'One license covers up to 2 personal computers across Windows, macOS, and Linux.',
	audioBackends: 'WASAPI on Windows, Core Audio on macOS, and ALSA / PipeWire on Linux',
	gpuBackends: 'Vulkan 1.2+ on Windows, Apple Metal on macOS, and Vulkan (UI) + CPU inference on Linux',
	windows: {
		name: 'Windows',
		os: 'Windows 10 or 11',
		architectures: '64-bit x64 or ARM64',
		memory: '4 GB RAM',
		gpu: 'Optional · Vulkan 1.2+',
		storage: '2 GB free',
		audio: 'WASAPI loopback & mic',
		network: 'Offline after setup',
		requirementLine:
			'Windows 10 or 11 (64-bit x64 or ARM64), 4 GB RAM, 2 GB free disk space, optional Vulkan 1.2+ GPU.'
	},
	macos: {
		name: 'macOS',
		os: 'macOS 13 or later',
		architectures: 'Apple Silicon (M1 or newer)',
		memory: '4 GB unified memory',
		gpu: 'Optional · Apple Metal',
		storage: '2 GB free',
		audio: 'Core Audio & mic',
		network: 'Offline after setup',
		requirementLine:
			'macOS 13 Ventura or later (Apple Silicon, M1 or newer), 4 GB unified memory, 2 GB free disk space, optional Apple Metal GPU.'
	},
	linux: {
		name: 'Linux',
		os: 'Ubuntu 22.04+, Fedora, Arch',
		architectures: '64-bit x64 or ARM64',
		memory: '4 GB RAM',
		gpu: 'Vulkan (UI) · CPU inference',
		storage: '2 GB free',
		audio: 'ALSA / PipeWire & mic',
		network: 'Offline after setup',
		requirementLine:
			'Ubuntu 22.04+, Fedora, or Arch (64-bit x64 or ARM64), 4 GB RAM, 2 GB free disk space, Vulkan (UI) with CPU inference, ALSA / PipeWire audio.'
	}
} as const;

export const SYSTEM_REQUIREMENTS: readonly SystemRequirementRow[] = [
	{
		label: 'Operating System',
		windows: PLATFORM_MANIFEST.windows.os,
		macos: PLATFORM_MANIFEST.macos.os,
		linux: PLATFORM_MANIFEST.linux.os
	},
	{
		label: 'Memory',
		windows: PLATFORM_MANIFEST.windows.memory,
		macos: PLATFORM_MANIFEST.macos.memory,
		linux: PLATFORM_MANIFEST.linux.memory
	},
	{
		label: 'GPU',
		windows: PLATFORM_MANIFEST.windows.gpu,
		macos: PLATFORM_MANIFEST.macos.gpu,
		linux: PLATFORM_MANIFEST.linux.gpu
	},
	{
		label: 'Storage',
		windows: PLATFORM_MANIFEST.windows.storage,
		macos: PLATFORM_MANIFEST.macos.storage,
		linux: PLATFORM_MANIFEST.linux.storage
	},
	{
		label: 'Audio Capture',
		windows: PLATFORM_MANIFEST.windows.audio,
		macos: PLATFORM_MANIFEST.macos.audio,
		linux: PLATFORM_MANIFEST.linux.audio
	},
	{
		label: 'Network',
		windows: PLATFORM_MANIFEST.windows.network,
		macos: PLATFORM_MANIFEST.macos.network,
		linux: PLATFORM_MANIFEST.linux.network
	}
];

export const KOMMA_SPECS = {
	version: RELEASE_VERSION,
	price: '$39 one-time',
	priceDetail: '$39 USD one-time purchase (no monthly subscription, no per-minute limits)',
	trial: '7-day free trial (no account, no credit card)',
	devices: PLATFORM_MANIFEST.devices,
	updates: '1 year of updates included; keep using your version forever',
	checkout: 'Instant emailed license key via Polar; activate once, then work offline',
	cloudUpload: '0 KB uploaded to the cloud (100% on-device)',
	meetingBots: `Never (native ${PLATFORM_MANIFEST.audioBackends})`,
	idleRam: '~30 MB idle RAM (<200 MB while transcribing or enhancing)',
	runtime: `Native Rust + GPUI (no Electron), ${PLATFORM_MANIFEST.gpuBackends}`,
	platforms: PLATFORM_MANIFEST.platforms,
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
