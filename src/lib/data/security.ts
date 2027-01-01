export interface SecurityControlItem {
	label: string;
	description: string;
	email?: string;
}

export interface SecuritySubsection {
	id: string;
	title: string;
	items: readonly SecurityControlItem[];
}

export interface SecuritySection {
	id: string;
	title: string;
	subsections: readonly SecuritySubsection[];
}

export const SECURITY_PAGE_INTRO =
	'Welcome to Komma! This Security overview explains how Komma ("we", "us", or "our") protects your audio, transcripts, and notes through an offline-first, native desktop architecture.';

export const SECURITY_SECTIONS: readonly SecuritySection[] = [
	{
		id: 'local-first-architecture',
		title: '1. Local-First Architecture',
		subsections: [
			{
				id: 'zero-upload-audio-processing',
				title: '1.1 Zero-Upload Audio Processing',
				items: [
					{
						label: 'On-Device Capture',
						description:
							'Microphone and system audio are captured directly through native operating system APIs and routed straight into local inference models.'
					},
					{
						label: 'No Cloud Servers',
						description:
							'Audio is never streamed to remote transcription endpoints, never stored in cloud buckets, and never routed through third-party meeting bots.'
					},
					{
						label: 'Air-Gapped Operation',
						description:
							'Once your chosen local models are downloaded, Komma runs with zero internet access required.'
					}
				]
			},
			{
				id: 'native-rust-execution',
				title: '1.2 Native Rust Execution',
				items: [
					{
						label: 'Reduced Attack Surface',
						description:
							'Komma is built natively in Rust with GPUI rather than an Electron browser wrapper, eliminating Chromium and Node.js runtime vulnerabilities.'
					},
					{
						label: 'Bounded Memory Footprint',
						description:
							'Komma idles around 30 MB of RAM and stays under 200 MB while transcribing or enhancing, unloading models when not in use.'
					}
				]
			}
		]
	},
	{
		id: 'device-storage-and-permissions',
		title: '2. Device Storage and Permissions',
		subsections: [
			{
				id: 'local-storage-protection',
				title: '2.1 Local Storage Protection',
				items: [
					{
						label: 'OS-Level Encryption',
						description:
							"Notes, transcripts, and speaker embeddings are stored only inside your local user profile directory and inherit your system's full-disk encryption (such as macOS FileVault, Windows BitLocker, or Linux LUKS)."
					},
					{
						label: 'User Access Controls',
						description:
							"Local workspace files are protected by your operating system's account permissions and can be erased at any time."
					}
				]
			},
			{
				id: 'minimal-permissions',
				title: '2.2 Minimal Permissions',
				items: [
					{
						label: 'Audio Access',
						description:
							'Microphone and system audio permissions are used strictly while you actively hold your voice typing shortcut or run a note transcription.'
					},
					{
						label: 'Input Simulation',
						description:
							'Accessibility permissions are used solely to paste transcribed voice typing text into your currently focused application.'
					}
				]
			}
		]
	},
	{
		id: 'reporting-security-issues',
		title: '3. Reporting Security Issues',
		subsections: [
			{
				id: 'responsible-disclosure',
				title: '3.1 Responsible Disclosure',
				items: [
					{
						label: 'Report a Vulnerability',
						description:
							'If you discover a security issue in the Komma application or website, please email us directly at',
						email: 'support@komma.so'
					},
					{
						label: 'Prompt Response',
						description:
							'We review every security report promptly and work to verify and resolve confirmed issues as quickly as possible.'
					}
				]
			}
		]
	}
];
