import type { FaqItem } from './seo.js';

export interface SupportStep {
	title: string;
	detail: string;
}

export interface SupportTopic {
	id: string;
	platform: string;
	title: string;
	summary: string;
	steps: SupportStep[];
	tip: string;
}

export const SUPPORT_TOPICS: SupportTopic[] = [
	{
		id: 'windows-wasapi',
		platform: 'Windows 10 / 11',
		title: 'Windows WASAPI loopback setup',
		summary:
			'Capture both your microphone and meeting audio natively without installing virtual audio cables or inviting call bots.',
		steps: [
			{
				title: 'Match your active Windows output device',
				detail:
					'Open Settings → System → Sound → Output and confirm the default playback device matches the headset or speakers used by Zoom, Google Meet, Microsoft Teams, or Discord.'
			},
			{
				title: 'Allow desktop microphone access',
				detail:
					'Open Settings → Privacy & security → Microphone and make sure both Microphone access and Let desktop apps access your microphone are turned on.'
			},
			{
				title: 'Select matching endpoints in Komma',
				detail:
					'In Komma audio settings, pick your active microphone and verify system audio loopback targets the same playback device. If you use Bluetooth headphones, avoid Hands-Free (HFP) mono profiles when another output is selected in your call app.'
			},
			{
				title: 'Re-select after switching audio hardware',
				detail:
					'If loopback audio goes silent after plugging in headphones, docking a laptop, or changing monitors, stop the recording, re-select your output device in Komma, and run a 5-second test.'
			}
		],
		tip: 'Komma uses native Windows WASAPI loopback directly—you do not need VB-Cable, Stereo Mix, or a meeting bot.'
	},
	{
		id: 'macos-core-audio',
		platform: 'macOS 13+',
		title: 'macOS Core Audio permissions',
		summary:
			'Grant Microphone, System Audio Recording, and Accessibility permissions so Komma can record calls locally and type into any app.',
		steps: [
			{
				title: 'Enable Microphone permission',
				detail:
					'Open System Settings → Privacy & Security → Microphone and toggle Komma on so Komma can capture your voice for dictation and meeting notes.'
			},
			{
				title: 'Enable System Audio Recording',
				detail:
					'Open System Settings → Privacy & Security → Screen & System Audio Recording (or System Audio Recording Only on newer macOS releases) and enable Komma for bot-free Core Audio capture.'
			},
			{
				title: 'Enable Accessibility for system-wide voice typing',
				detail:
					'Open System Settings → Privacy & Security → Accessibility and toggle Komma on so dictated text pastes directly into your focused window. Without Accessibility, Komma copies transcriptions to your clipboard as a fallback.'
			},
			{
				title: 'Quit and relaunch Komma after toggling',
				detail:
					'macOS only applies newly granted audio and accessibility permissions after a full restart. Press Cmd + Q to quit Komma completely, then reopen it.'
			}
		],
		tip: 'If Komma still cannot capture audio after an update, remove Komma from the permission list with the minus button, re-add it, and relaunch.'
	},
	{
		id: 'gpu-acceleration',
		platform: 'Vulkan & Metal',
		title: 'GPU acceleration configuration',
		summary:
			'Run local transcription and note enhancement fast using Vulkan on Windows or Metal on macOS, with automatic CPU fallback.',
		steps: [
			{
				title: 'Update GPU drivers on Windows (Vulkan)',
				detail:
					'On Windows 10/11 (x64 & ARM64), install the latest NVIDIA, AMD, or Intel graphics driver so the Vulkan runtime is current and Komma can offload local inference to your GPU.'
			},
			{
				title: 'Verify Metal acceleration on macOS',
				detail:
					'On macOS 13+ (Apple Silicon and Intel), Metal GPU acceleration is built into the OS and enabled automatically with no extra driver setup required.'
			},
			{
				title: 'Choose lighter models for 4–8 GB RAM laptops',
				detail:
					'If transcription feels slow or your system uses CPU fallback, switch to Cohere Transcribe 2.0 Nano Lite (367 MB) for transcription and Komma Jot 0.6B (400 MB) for note enhancement.'
			},
			{
				title: 'Confirm automatic memory unloading',
				detail:
					'Komma is built in native Rust + GPUI, sits around ~30 MB RAM at idle, stays under 200 MB while active, and unloads local models automatically once processing completes.'
			}
		],
		tip: 'No dedicated GPU is required—Komma automatically falls back to CPU execution on any supported machine with at least 4 GB RAM.'
	},
	{
		id: 'offline-model-verification',
		platform: 'Local Models',
		title: 'Offline model verification',
		summary:
			'Verify SHA-256 model integrity and confirm 100% air-gapped operation with 0 KB uploaded to the cloud.',
		steps: [
			{
				title: 'Check available local disk space',
				detail:
					'Keep at least 2 GB of free disk space before downloading models (for example: Parakeet TDT 0.6B v3 is 710 MB, PyAnnote + WeSpeaker diarization is 32 MB, and Komma Brief 1.7B is 1.85 GB).'
			},
			{
				title: 'Let SHA-256 verification complete',
				detail:
					'Komma automatically verifies the SHA-256 checksum of every downloaded model before marking it ready so corrupted or incomplete weights are never loaded.'
			},
			{
				title: 'Recover from interrupted downloads',
				detail:
					'If a VPN, corporate proxy, or Wi-Fi drop interrupts a download and triggers a checksum error, delete the partial entry in Komma’s model manager and download it again on a stable connection.'
			},
			{
				title: 'Test air-gapped offline operation',
				detail:
					'Disconnect from Wi-Fi or turn on Airplane Mode and test both voice typing and a short meeting note. Transcription, speaker separation, and note synthesis should complete locally with zero network requests.'
			}
		],
		tip: 'All models, transcripts, notes, and saved voiceprints remain inside your local application data directory under FileVault or BitLocker.'
	},
	{
		id: 'polar-license-activation',
		platform: 'Licensing',
		title: 'Polar license activation',
		summary:
			'Activate your $39 one-time Polar license key on up to 2 personal computers, manage activations, or locate your tax invoice.',
		steps: [
			{
				title: 'Locate your Polar license email',
				detail:
					'Right after checkout, Polar emails your license key along with a full receipt and tax invoice. Check your spam or promotions folder if it does not arrive within a minute.'
			},
			{
				title: 'Activate once while online',
				detail:
					'Open Komma, navigate to Settings → License, paste your full key without extra spaces, and click Activate while connected to the internet. After activation, Komma works completely offline.'
			},
			{
				title: 'Understand the 2-device allowance',
				detail:
					'One $39 license covers up to 2 personal computers across Windows and macOS, includes 1 year of updates, and lets you keep using your version forever.'
			},
			{
				title: 'Transfer or reset an activation',
				detail:
					'If you replace a laptop or reach the 2-device limit, deactivate the old machine inside Komma—or email support@komma.so from your Polar checkout email so we can reset an activation slot.'
			}
		],
		tip: 'Trying Komma first? The 7-day free trial requires no account, no license key, and no credit card.'
	}
];

export const SUPPORT_FAQS: FaqItem[] = [
	{
		id: 'wasapi-silent',
		question: 'Why is Windows WASAPI loopback not capturing my meeting audio?',
		answer:
			'Confirm that the active playback device in Windows Settings → System → Sound → Output matches the headset or speakers used by your call app, and verify the same output is selected in Komma. If you switched headphones or monitors mid-session, stop recording, re-select the device in Komma, and start a new test.'
	},
	{
		id: 'macos-permissions',
		question: 'Which macOS permissions does Komma need for Core Audio and voice typing?',
		answer:
			'Komma needs Microphone permission for your voice, Screen & System Audio Recording (or System Audio Recording Only) for bot-free Core Audio meeting capture, and Accessibility permission to paste dictated text directly into other apps. Quit and relaunch Komma with Cmd + Q after enabling any permission.'
	},
	{
		id: 'gpu-vulkan-metal',
		question: 'Do I need a dedicated GPU to run Komma locally?',
		answer:
			'No. Komma accelerates local models via Vulkan on Windows and Metal on macOS when available, and automatically falls back to CPU on systems with at least 4 GB RAM. On lower-memory laptops, choose Cohere Transcribe 2.0 Nano Lite (367 MB) and Komma Jot 0.6B (400 MB) for the fastest local performance.'
	},
	{
		id: 'offline-sha256',
		question: 'How does Komma verify offline models and work without internet?',
		answer:
			'Each local model is downloaded once and verified automatically with a SHA-256 checksum before Komma loads it. Once verified, transcription, speaker diarization, and note enhancement run 100% offline with 0 KB uploaded to the cloud. If a download fails verification due to a dropped connection, remove it in the model manager and re-download.'
	},
	{
		id: 'polar-activation',
		question: 'How do I activate my Polar license key or move it to a new computer?',
		answer:
			'Paste the license key from your Polar receipt email into Settings → License while online to activate; after that, Komma works completely offline. Each $39 one-time license covers up to 2 personal computers across Windows and macOS. To free up a slot for a new machine, deactivate the old computer in Komma or email support@komma.so with your Polar order email.'
	},
	{
		id: 'contact-support',
		question: 'What should I include if I still need to email support@komma.so?',
		answer:
			'Email support@komma.so with your operating system version (for example Windows 11 24H2 or macOS 15), your Komma app version, the audio device or local model involved, and what you already tried. You can also ask quick questions in our Discord server.'
	}
];
