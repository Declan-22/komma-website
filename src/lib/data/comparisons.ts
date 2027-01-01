import type { FaqItem } from './seo';

export type ComparisonCategory = 'meeting-notes' | 'dictation';

export interface ComparisonRow {
	feature: string;
	komma: string;
	competitor: string;
	verifiedAt: string;
	note?: string;
}

export interface ComparisonSummaryPoint {
	title: string;
	description: string;
}

export interface ComparisonPage {
	slug: string;
	competitorName: string;
	category: ComparisonCategory;
	categoryLabel: string;
	verifiedAt: string;
	headline: string;
	subtitle: string;
	cardSummary: string;
	metaTitle: string;
	metaDescription: string;
	ogDescription: string;
	ogImage?: string;
	summaryPoints: ComparisonSummaryPoint[];
	whenCompetitorFits: string;
	rows: ComparisonRow[];
	faqs: FaqItem[];
	relatedComparisons: string[];
	relatedUseCases: string[];
}

export type ComparisonCard = Pick<ComparisonPage, 'slug' | 'category' | 'headline' | 'cardSummary'>;

export type ComparisonLink = Pick<ComparisonPage, 'slug' | 'headline'>;
