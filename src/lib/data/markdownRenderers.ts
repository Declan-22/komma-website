import type { BlogPost } from './blogFormat.ts';
import type { ComparisonPage } from './comparisons.ts';
import { SITE_ORIGIN } from './llmsTxt.ts';
import type { UseCasePage } from './useCases.ts';

export interface MarkdownRenderOptions {
	headingOffset?: number;
}

function heading(level: number, text: string, headingOffset = 0): string {
	const clamped = Math.min(6, Math.max(1, level + headingOffset));
	return `${'#'.repeat(clamped)} ${text}`;
}

export function normalizeMarkdownHeadingLevels(markdown: string, offset: number): string {
	const trimmed = markdown.trim();
	if (!trimmed || offset === 0) {
		return trimmed;
	}

	const lines = trimmed.split(/\r?\n/);
	let activeFenceChar: '`' | '~' | null = null;
	let activeFenceLength = 0;

	const normalized = lines.map((line) => {
		const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
		if (fenceMatch) {
			const marker = fenceMatch[1];
			const char = marker[0] as '`' | '~';
			if (activeFenceChar === null) {
				activeFenceChar = char;
				activeFenceLength = marker.length;
			} else if (char === activeFenceChar && marker.length >= activeFenceLength) {
				activeFenceChar = null;
				activeFenceLength = 0;
			}
			return line;
		}

		if (activeFenceChar !== null) {
			return line;
		}

		const headingMatch = line.match(/^(#{1,6})([ \t]+.*)$/);
		if (!headingMatch) {
			return line;
		}

		const newLevel = Math.min(6, Math.max(1, headingMatch[1].length + offset));
		return `${'#'.repeat(newLevel)}${headingMatch[2]}`;
	});

	return normalized.join('\n');
}

export function escapeMarkdownTableCell(value: string): string {
	return value.replace(/\r?\n+/g, ' ').replace(/\|/g, '\\|').trim();
}

export function renderBlogPostMarkdown(
	post: BlogPost,
	options: MarkdownRenderOptions = {}
): string {
	const offset = options.headingOffset ?? 0;
	const lines: string[] = [
		heading(1, post.title, offset),
		'',
		`- **URL:** ${SITE_ORIGIN}/blog/${post.slug}`,
		`- **Author:** ${post.author}`,
		`- **Published:** ${post.publishedAt} | **Updated:** ${post.updatedAt} | **Reading Time:** ${post.readingTimeLabel}`,
		`- **Tags:** ${post.tags.join(', ')}`,
		`- **Summary:** ${post.description}`
	];

	const normalizedBody = normalizeMarkdownHeadingLevels(post.markdown, offset);
	if (normalizedBody) {
		lines.push('', normalizedBody);
	}

	return lines.join('\n');
}

export function renderComparisonMarkdown(
	comparison: ComparisonPage,
	options: MarkdownRenderOptions = {}
): string {
	const offset = options.headingOffset ?? 0;
	const lines: string[] = [
		heading(1, comparison.headline, offset),
		'',
		`> ${comparison.subtitle}`,
		'',
		`- **URL:** ${SITE_ORIGIN}/vs/${comparison.slug}`,
		`- **Category:** ${comparison.categoryLabel} (verified ${comparison.verifiedAt})`
	];

	for (const point of comparison.summaryPoints) {
		lines.push(`- **${point.title}:** ${point.description}`);
	}

	lines.push(`- **When ${comparison.competitorName} fits:** ${comparison.whenCompetitorFits}`);

	if (comparison.rows.length > 0) {
		lines.push(
			'',
			heading(2, 'Feature Comparison', offset),
			'',
			`| Feature | Komma | ${escapeMarkdownTableCell(comparison.competitorName)} | Verified |`,
			'| --- | --- | --- | --- |'
		);

		for (const row of comparison.rows) {
			const competitorValue = row.note ? `${row.competitor} (${row.note})` : row.competitor;
			lines.push(
				`| ${escapeMarkdownTableCell(row.feature)} | ${escapeMarkdownTableCell(row.komma)} | ${escapeMarkdownTableCell(competitorValue)} | ${escapeMarkdownTableCell(row.verifiedAt)} |`
			);
		}
	}

	if (comparison.faqs.length > 0) {
		lines.push('', heading(2, 'Frequently Asked Questions', offset), '');
		for (let i = 0; i < comparison.faqs.length; i++) {
			const faq = comparison.faqs[i];
			lines.push(heading(3, faq.question, offset), '', faq.answer);
			if (i < comparison.faqs.length - 1) {
				lines.push('');
			}
		}
	}

	return lines.join('\n');
}

export function renderUseCaseMarkdown(
	useCase: UseCasePage,
	options: MarkdownRenderOptions = {}
): string {
	const offset = options.headingOffset ?? 0;
	const modelStack = useCase.localModelNotes
		.map((model) => `${model.name} (${model.role}, ${model.size})`)
		.join('; ');

	const lines: string[] = [
		heading(1, `Komma for ${useCase.role}`, offset),
		'',
		`> ${useCase.subtitle}`,
		'',
		`- **URL:** ${SITE_ORIGIN}/use-cases/${useCase.slug}`,
		`- **Summary:** ${useCase.cardSummary}`,
		`- **Local Model Stack:** ${modelStack}`
	];

	if (useCase.privacyGuarantees.length > 0) {
		lines.push('', heading(2, 'Privacy Guarantees', offset), '');
		for (const guarantee of useCase.privacyGuarantees) {
			lines.push(`- **${guarantee.title}:** ${guarantee.detail}`);
		}
	}

	if (useCase.workflowSteps.length > 0) {
		lines.push('', heading(2, 'Workflow', offset), '');
		for (const step of useCase.workflowSteps) {
			lines.push(
				`- **Step ${step.step} — ${step.title}** (${step.kommaFeature}): ${step.description}`
			);
		}
	}

	if (useCase.localModelNotes.length > 0) {
		lines.push('', heading(2, 'Recommended Local Models', offset), '');
		for (const model of useCase.localModelNotes) {
			lines.push(`- **${model.name}** (${model.role}, ${model.size}): ${model.whyItFits}`);
		}
	}

	if (useCase.faqs.length > 0) {
		lines.push('', heading(2, 'Frequently Asked Questions', offset), '');
		for (let i = 0; i < useCase.faqs.length; i++) {
			const faq = useCase.faqs[i];
			lines.push(heading(3, faq.question, offset), '', faq.answer);
			if (i < useCase.faqs.length - 1) {
				lines.push('');
			}
		}
	}

	return lines.join('\n');
}
