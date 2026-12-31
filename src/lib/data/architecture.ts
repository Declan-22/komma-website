export type ArchitectureItemId = 'gpui' | 'pipeline' | 'speaker-memory' | 'note-models';

export interface ArchitectureItemData {
	id: ArchitectureItemId;
	title: string;
	description: string;
	alt: string;
}

export const ARCHITECTURE_ITEMS: readonly ArchitectureItemData[] = [
	{
		id: 'gpui',
		title: 'Native Rust & GPUI',
		description:
			'Built natively in Rust with GPUI instead of Electron. Komma sits around 30 MB of RAM at idle and stays under 200 MB while transcribing or enhancing, loading local models only when needed.',
		alt: 'Isometric diagram of Komma GPUI renderer, on-demand models, and 30 MB idle to under 200 MB active memory footprint'
	},
	{
		id: 'pipeline',
		title: 'Streaming Audio Pipeline',
		description:
			'Mic and system audio are sliced into rolling chunks, segmented by voice activity, separated by speaker, and transcribed locally in one continuous low-latency pass.',
		alt: 'Isometric stack showing Audio Chunking, Segmentation, Diarization, and Transcription stages'
	},
	{
		id: 'speaker-memory',
		title: 'Speaker Memory & Embeddings',
		description:
			'Each voice is distilled into a compact local voiceprint embedding stored on disk. Whenever someone speaks in a future note, Komma recognizes them automatically without re-labeling.',
		alt: 'Stacked circular diagram showing Voice Embeddings, Speaker Clusters, and Speaker Memory'
	},
	{
		id: 'note-models',
		title: 'Fine-Tuned Note Models',
		description:
			'Compact local models fine-tuned specifically for note synthesis. They blend your jotted headers and questions with the full transcript, keeping every point anchored to its verbatim quote.',
		alt: 'Diagram showing Jotted Notes and Verbatim Transcript feeding into Komma Fine-Tuned LLM to output Headings, Bullets, and Quote Links'
	}
];
