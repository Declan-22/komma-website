export type ModelLogo = 'parakeet' | 'cohere' | 'pyannote' | 'komma';

export interface ModelSpec {
	id: string;
	name: string;
	desc: string;
	size: string;
	logo: ModelLogo;
}

export interface ModelGroup {
	id: string;
	title: string;
	models: readonly ModelSpec[];
}

export const MODEL_GROUPS: readonly ModelGroup[] = [
	{
		id: 'transcription',
		title: 'Transcription',
		models: [
			{
				id: 'parakeet-tdt-0.6b-v3',
				name: 'Parakeet TDT 0.6B v3',
				desc: 'Fast multilingual speech recognition.',
				size: '710 MB',
				logo: 'parakeet'
			},
			{
				id: 'cohere-transcribe-2.0-nano-q8',
				name: 'Cohere Transcribe 2.0 Nano',
				desc: 'High-accuracy 14-language transcription.',
				size: '504 MB',
				logo: 'cohere'
			},
			{
				id: 'cohere-transcribe-2.0-nano-q4',
				name: 'Cohere Transcribe 2.0 Nano Lite',
				desc: 'Lighter build for lower RAM usage.',
				size: '367 MB',
				logo: 'cohere'
			}
		]
	},
	{
		id: 'diarization',
		title: 'Speaker Diarization',
		models: [
			{
				id: 'wespeaker-resnet34-lm',
				name: 'PyAnnote + WeSpeaker',
				desc: 'Separates speakers and recognizes saved voices.',
				size: '32 MB',
				logo: 'pyannote'
			}
		]
	},
	{
		id: 'enhancement',
		title: 'Note Enhancement',
		models: [
			{
				id: 'komma-brief-1.7b-q8',
				name: 'Komma Brief 1.7B',
				desc: 'Fine-tuned for long meeting notes.',
				size: '1.85 GB',
				logo: 'komma'
			},
			{
				id: 'komma-jot-0.6b-q4',
				name: 'Komma Jot 0.6B',
				desc: 'Fastest local note enhancement.',
				size: '400 MB',
				logo: 'komma'
			}
		]
	}
];
