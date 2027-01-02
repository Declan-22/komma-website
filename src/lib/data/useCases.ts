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
	ogImage?: string;
	verifiedAt: string;
	privacyGuarantees: PrivacyGuarantee[];
	workflowSteps: WorkflowStep[];
	localModelNotes: ModelRecommendation[];
	faqs: FaqItem[];
	relatedUseCases: string[];
	relatedComparisons: string[];
}

export type UseCaseCard = Pick<UseCasePage, 'slug' | 'role' | 'cardSummary'>;

export type UseCaseLink = Pick<UseCasePage, 'slug' | 'role'>;
