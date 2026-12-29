export type SpeakerAccentKey = 'slate' | 'olive' | 'apricot' | 'unknown';

export interface MockSpeaker {
	id: string;
	name: string;
	accent: SpeakerAccentKey;
	avatar: 'smile' | 'spark' | 'wave' | 'unknown';
}

export interface MockSpace {
	id: string;
	name: string;
	icon: 'cloud' | 'flask' | 'users' | 'globe' | 'mic';
	color: string;
	darkColor: string;
}

export interface MockTranscriptGroup {
	id: string;
	speakerId: string;
	startSec: number;
	timestamp: string;
	messages: string[];
}

export interface MockNoteBlock {
	id: string;
	kind: 'heading' | 'paragraph' | 'bullet';
	text: string;
}

export interface VerbatimCitation {
	speaker: string;
	timestamp: string;
	quote: string;
}

export const MOCK_SPACES: MockSpace[] = [
	{
		id: 'personal',
		name: "Elena's Space",
		icon: 'cloud',
		color: '#8894B7',
		darkColor: '#A2AECF'
	},
	{
		id: 'cryo',
		name: 'Cryogenics Lab',
		icon: 'flask',
		color: '#DD88C1',
		darkColor: '#E89DCF'
	},
	{
		id: 'colloquium',
		name: 'Colloquium',
		icon: 'users',
		color: '#A682C4',
		darkColor: '#BA9AD6'
	},
	{
		id: 'error-codes',
		name: 'Error Codes',
		icon: 'globe',
		color: '#98C5E2',
		darkColor: '#A9D2EC'
	},
	{
		id: 'quantum-notes',
		name: 'Quantum Notes',
		icon: 'mic',
		color: '#B0BC68',
		darkColor: '#C2CE7E'
	}
];

export const MOCK_SPEAKERS: MockSpeaker[] = [
	{ id: 'elena', name: 'Dr. Elena Vance', accent: 'slate', avatar: 'smile' },
	{ id: 'marcus', name: 'Marcus Bell', accent: 'olive', avatar: 'spark' },
	{ id: 'kenji', name: 'Dr. Kenji Sato', accent: 'apricot', avatar: 'wave' },
	{ id: 'unknown', name: 'Unknown speaker', accent: 'unknown', avatar: 'unknown' }
];

// Jotted-down rough notes: headers the user wants in the enhanced note + questions to answer
export const INITIAL_NOTES_BLOCKS: MockNoteBlock[] = [
	{
		id: 'b1',
		kind: 'heading',
		text: 'First real-world problems solvable at 100 logical qubits'
	},
	{
		id: 'b2',
		kind: 'paragraph',
		text: 'Why do raw physical qubit counts mislead people?'
	},
	{
		id: 'b3',
		kind: 'bullet',
		text: 'Ask about 15 millikelvin dilution fridges and cosmic rays'
	},
	{
		id: 'b4',
		kind: 'bullet',
		text: 'What is the latency limit for real-time syndrome decoding?'
	}
];

export const ENHANCED_CITATIONS: Record<string, VerbatimCitation> = {
	rawCounts: {
		speaker: 'Dr. Elena Vance',
		timestamp: '09:12',
		quote: 'In reality, a single noisy physical qubit loses its quantum state in a few hundred microseconds.'
	},
	dilutionFridge: {
		speaker: 'Marcus Bell',
		timestamp: '09:34',
		quote: 'That is why we bury the chip at the bottom of a dilution refrigerator running at 15 millikelvin.'
	},
	surfaceCodes: {
		speaker: 'Dr. Kenji Sato',
		timestamp: '09:50',
		quote: 'When you weave dozens of physical qubits into a surface code below threshold, scaling the grid up suppresses errors exponentially.'
	},
	chemistry: {
		speaker: 'Dr. Elena Vance',
		timestamp: '10:26',
		quote: 'Quantum chemistry, specifically simulating strongly correlated electrons in catalysts and battery electrolytes.'
	},
	decoding: {
		speaker: 'Marcus Bell',
		timestamp: '11:04',
		quote: 'Once the classical decoder keeps pace in under a microsecond per round, the whole machine stops feeling like a fragile physics experiment.'
	}
};

export const MOCK_TRANSCRIPT: MockTranscriptGroup[] = [
	{
		id: 'g1',
		speakerId: 'elena',
		startSec: 552,
		timestamp: '09:12',
		messages: [
			'People always focus on raw qubit count, like a thousand qubits automatically means you can break RSA tomorrow.',
			'In reality, a single noisy physical qubit loses its quantum state in a few hundred microseconds.'
		]
	},
	{
		id: 'g2',
		speakerId: 'marcus',
		startSec: 574,
		timestamp: '09:34',
		messages: [
			'Right, even stray infrared photons or a cosmic ray hitting the silicon substrate can flip an entire patch of transmons at once.',
			'That is why we bury the chip at the bottom of a dilution refrigerator running at 15 millikelvin.'
		]
	},
	{
		id: 'g3',
		speakerId: 'kenji',
		startSec: 590,
		timestamp: '09:50',
		messages: [
			'The real breakthrough is logical qubits. When you weave dozens of physical qubits into a surface code below threshold, scaling the grid up suppresses errors exponentially.'
		]
	},
	{
		id: 'g4',
		speakerId: 'unknown',
		startSec: 608,
		timestamp: '10:08',
		messages: ['And what is the first problem that actually becomes solvable once we hit a hundred logical qubits?']
	},
	{
		id: 'g5',
		speakerId: 'elena',
		startSec: 626,
		timestamp: '10:26',
		messages: [
			'Quantum chemistry, specifically simulating strongly correlated electrons in catalysts and battery electrolytes.',
			'Classical supercomputers hit an exponential wall there, whereas a fault-tolerant quantum processor maps the Hamiltonian natively.'
		]
	},
	{
		id: 'g6',
		speakerId: 'marcus',
		startSec: 664,
		timestamp: '11:04',
		messages: [
			'Once the classical decoder keeps pace in under a microsecond per round, the whole machine stops feeling like a fragile physics experiment.',
			'It starts behaving like an actual computer.'
		]
	}
];
